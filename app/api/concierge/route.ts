import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { DEV_SATYA_CONTACTS, retrieveKnowledge } from "../../../lib/knowledge-base";

const ALLOWED_ROUTES = ["/hire", "/services", "/gallery", "/join", "/contact", "/opportunities"] as const;

const requestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        text: z.string().trim().min(1).max(1200),
      }),
    )
    .min(1)
    .max(12),
});

const agentActionSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("none") }),
  z.object({
    type: z.literal("contact"),
    person: z.enum(["het", "meet", "vivek"]),
  }),
  z.object({
    type: z.literal("inquiry_summary"),
    eventType: z.string().trim().min(1).max(80),
    city: z.string().trim().min(1).max(80),
    date: z.string().trim().max(40).optional(),
    roles: z.string().trim().max(160).optional(),
    staffCount: z.number().int().min(1).max(500).optional(),
    notes: z.string().trim().max(240).optional(),
  }),
  z.object({ type: z.literal("recruitment") }),
  z.object({
    type: z.literal("navigate"),
    label: z.string().trim().min(1).max(40),
    route: z.enum(ALLOWED_ROUTES),
  }),
]);

const agentOutputSchema = z.object({
  reply: z.string().trim().min(1).max(600),
  action: agentActionSchema.optional().default({ type: "none" }),
});

const BASE_SYSTEM_INSTRUCTION = `You are Dev Satya AI Concierge, a friendly WhatsApp-style business assistant for Dev Satya Events & Manpower (Vadodara, Gujarat).

RESPONSE FORMAT — RETURN STRICT JSON ONLY matching this shape:
{
  "reply": "plain text short reply (1-3 sentences, 15-40 words, NO markdown ** or *, NO greetings after message 1)",
  "action": { "type": "none" }
}

ALLOWED "action" VALUES:
- { "type": "none" } -> normal conversational answer or follow-up question
- { "type": "contact", "person": "het" | "meet" | "vivek" } -> when user asks for a specific person or human help
- { "type": "inquiry_summary", "eventType": "...", "city": "...", "date": "optional", "roles": "optional", "staffCount": 10, "notes": "optional" } -> ONLY once the user has provided at least event type, city, AND staff count (or date + roles) for an event staffing request! Never invent missing details; omit unknown optional fields.
- { "type": "recruitment" } -> when user asks about jobs, applying, joining, or 18+ event work
- { "type": "navigate", "label": "Short Button Label", "route": "/hire" | "/services" | "/gallery" | "/join" | "/contact" | "/opportunities" } -> when pointing to a relevant page

LANGUAGE & STYLE (STRICT):
- Match the user's EXACT language & script: English, Hindi, Gujarati, Roman Gujarati, or Hinglish.
- Plain text inside "reply" only. Short, direct, friendly. Ask at most ONE follow-up question at a time.
- Remember facts already shared in conversation history — do NOT re-ask for info the user already gave.
- NEVER invent prices, discounts, staff availability, bookings, titles, or unconfirmed cities.
- Never claim an inquiry has been submitted or booked.`;

let windowKey = 0;
let windowCount = 0;

function stripMarkdown(raw: string) {
  return raw
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .trim();
}

export async function POST(req: Request) {
  const origin = process.env.SITE_URL
    ? new URL(process.env.SITE_URL).origin
    : new URL(req.url).origin;
  const reqOrigin = req.headers.get("origin");
  if (reqOrigin && reqOrigin !== origin) {
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return Response.json(
      { error: "Sorry, something went wrong. Please try again.", code: "MISSING_KEY" },
      { status: 503 },
    );
  }

  const currentWindow = Math.floor(Date.now() / 60000);
  if (currentWindow !== windowKey) {
    windowKey = currentWindow;
    windowCount = 0;
  }
  if (windowCount >= 20) {
    return Response.json(
      { error: "Too many messages right now. Please wait a minute and try again.", code: "RATE_LIMIT" },
      { status: 429 },
    );
  }
  windowCount += 1;

  let raw = "";
  const reader = req.body?.getReader();
  if (!reader) return Response.json({ error: "Missing request body." }, { status: 400 });
  try {
    const decoder = new TextDecoder();
    let total = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > 16000) {
        await reader.cancel();
        return Response.json({ error: "Message is too long." }, { status: 413 });
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
  } catch {
    return Response.json({ error: "Invalid request stream." }, { status: 400 });
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(parsedBody);
  if (!parsed.success) return Response.json({ error: "Invalid message format." }, { status: 400 });

  const history = parsed.data.messages;
  if (history.at(-1)?.role !== "user") {
    return Response.json({ error: "Last message must be from the user." }, { status: 400 });
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const lastQuery = history.at(-1)?.text || "";
  const relevantFacts = retrieveKnowledge(lastQuery);
  const systemInstruction = `${BASE_SYSTEM_INSTRUCTION}\n\nRELEVANT VERIFIED FACTS:\n${relevantFacts}`;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: history.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text }],
      })),
      config: {
        systemInstruction,
        maxOutputTokens: 380,
        temperature: 0.35,
        responseMimeType: "application/json",
      },
    });

    const rawText = (response.text || "").trim();
    if (!rawText) {
      return Response.json(
        { error: "Sorry, something went wrong. Please try again.", code: "EMPTY" },
        { status: 502 },
      );
    }

    let safeResult: z.infer<typeof agentOutputSchema>;
    try {
      const jsonObj = JSON.parse(rawText);
      const validated = agentOutputSchema.safeParse(jsonObj);
      safeResult = validated.success
        ? validated.data
        : { reply: stripMarkdown(String(jsonObj.reply || rawText)), action: { type: "none" } };
    } catch {
      // Never expose malformed JSON to the user
      safeResult = { reply: stripMarkdown(rawText.replace(/[{}`"]/g, "").slice(0, 400)), action: { type: "none" } };
    }

    const cleanReply = stripMarkdown(safeResult.reply);

    // Enrich contact action strictly from verified server-side knowledge base
    let actionPayload: Record<string, unknown> = safeResult.action;
    if (safeResult.action.type === "contact") {
      const contact = DEV_SATYA_CONTACTS[safeResult.action.person];
      actionPayload = { type: "contact", contact };
    } else if (safeResult.action.type === "recruitment") {
      actionPayload = { type: "recruitment", contact: DEV_SATYA_CONTACTS.vivek };
    }

    return Response.json(
      { reply: cleanReply, action: actionPayload },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  } catch (err) {
    console.error("[concierge] Gemini API error:", err instanceof Error ? err.message : err);
    return Response.json(
      { error: "Sorry, something went wrong. Please try again.", code: "UPSTREAM" },
      { status: 502 },
    );
  }
}
