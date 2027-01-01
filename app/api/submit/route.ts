import { createHmac, randomUUID } from "node:crypto";
import { z } from "zod";
import { submissionSchema } from "../../../lib/forms";
import { db } from "../../../lib/db";
import { services } from "../../../lib/content";

const envelope = z.object({
  kind: z.enum(["hire", "join", "contact"]),
  source: z.enum(["website", "configurator", "ai_concierge", "contact", "join"]).optional(),
  idempotencyKey: z.string().trim().min(8).max(100).optional(),
  data: z.unknown(),
});

async function submitViaSupabaseRest(params: {
  supabaseUrl: string;
  serviceKey: string;
  kind: "hire" | "join" | "contact";
  source: string;
  idempotencyKey?: string;
  details: Record<string, unknown>;
  opportunity: string | null;
  rateKey: string;
  bucketIso: string;
  reference: string;
}): Promise<{ status: number; reference?: string; error?: string }> {
  const { supabaseUrl, serviceKey, kind, source, idempotencyKey, details, opportunity, rateKey, bucketIso, reference } = params;
  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    "Content-Type": "application/json",
  };

  // 1. Idempotency check
  if (idempotencyKey) {
    const check = await fetch(
      `${supabaseUrl}/rest/v1/submissions?idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&select=reference&limit=1`,
      { headers },
    );
    if (check.ok) {
      const rows = (await check.json()) as { reference: string }[];
      if (rows[0]?.reference) return { status: 200, reference: rows[0].reference };
    }
  }

  // 2. Server-side rate limit check (8 hits per 15-min bucket)
  const rlRes = await fetch(
    `${supabaseUrl}/rest/v1/rate_limits?client_key=eq.${encodeURIComponent(rateKey)}&bucket=eq.${encodeURIComponent(bucketIso)}&select=hits&limit=1`,
    { headers },
  );
  if (rlRes.ok) {
    const rows = (await rlRes.json()) as { hits: number }[];
    if (rows[0]) {
      if (rows[0].hits >= 8) return { status: 429, error: "Too many requests. Please try again in 15 minutes." };
      await fetch(
        `${supabaseUrl}/rest/v1/rate_limits?client_key=eq.${encodeURIComponent(rateKey)}&bucket=eq.${encodeURIComponent(bucketIso)}`,
        { method: "PATCH", headers, body: JSON.stringify({ hits: rows[0].hits + 1 }) },
      );
    } else {
      await fetch(`${supabaseUrl}/rest/v1/rate_limits`, {
        method: "POST",
        headers,
        body: JSON.stringify({ client_key: rateKey, bucket: bucketIso, hits: 1 }),
      });
    }
  }

  // 3. Validate published service on hire
  if (kind === "hire" && details.service && details.service !== "Other") {
    const svcRes = await fetch(
      `${supabaseUrl}/rest/v1/content?kind=eq.services&status=eq.published&select=data`,
      { headers },
    );
    if (svcRes.ok) {
      const active = (await svcRes.json()) as { data?: { title?: string } }[];
      const ok = active.length
        ? active.some((s) => s.data?.title === details.service)
        : services.some((s) => s[0] === details.service);
      if (!ok) return { status: 422, error: "This service is unavailable. Select a different service." };
    }
  }

  // 4. Insert submission
  const insertRes = await fetch(`${supabaseUrl}/rest/v1/submissions`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=representation" },
    body: JSON.stringify({
      kind,
      reference,
      source,
      idempotency_key: idempotencyKey || null,
      data: details,
      opportunity_id: kind === "join" && opportunity ? opportunity : null,
    }),
  });

  if (!insertRes.ok) {
    const body = await insertRes.text().catch(() => "");
    console.error("[submit] Supabase insert error:", insertRes.status, body.slice(0, 200));
    return { status: 503, error: "We could not save your submission. Please try again." };
  }

  const inserted = (await insertRes.json()) as { id?: string }[];
  const subId = inserted[0]?.id;
  if (subId) {
    await fetch(`${supabaseUrl}/rest/v1/inquiry_status_history`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        submission_id: subId,
        previous_status: null,
        new_status: "New",
        note: `Submitted via ${source}`,
        changed_by: "system",
      }),
    }).catch(() => {});
  }

  return { status: 201, reference };
}

export async function POST(req: Request) {
  const error = (message: string, status: number) => Response.json({ error: message }, { status });
  const secret = process.env.RATE_LIMIT_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const serviceKey = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();

  if ((!db && !(supabaseUrl && serviceKey)) || !secret) {
    return error("Online submissions are temporarily unavailable.", 503);
  }

  const origin = req.headers.get("origin");
  if (origin !== (process.env.SITE_URL ? new URL(process.env.SITE_URL).origin : new URL(req.url).origin)) {
    return error("Invalid request origin.", 403);
  }

  try {
    const reader = req.body?.getReader();
    if (!reader) return error("Missing request data.", 400);
    const decoder = new TextDecoder();
    let raw = "", size = 0;
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > 24000) {
        await reader.cancel();
        return error("Request is too large.", 413);
      }
      raw += decoder.decode(part.value, { stream: true });
    }
    raw += decoder.decode();

    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return error("Invalid request data.", 400);
    }

    const input = envelope.safeParse(body);
    if (!input.success) return error("Invalid submission type.", 400);

    const { kind, data, source: rawSource, idempotencyKey } = input.data;
    const source = rawSource || (kind === "contact" ? "contact" : kind === "join" ? "join" : "configurator");
    const result = submissionSchema(kind).safeParse(data);
    if (!result.success) return error("Some fields are invalid. Please review your details.", 400);

    const { website, opportunity, ...details } = result.data;
    void website;

    const bucket = new Date(Math.floor(Date.now() / 900000) * 900000);
    const header = process.env.TRUSTED_CLIENT_IP_HEADER;
    const rateKey = createHmac("sha256", secret)
      .update(header ? req.headers.get(header)?.split(",")[0]?.trim() || "unknown" : details.mobile?.replace(/\D/g, "") || "unknown")
      .digest("hex");
    const reference = "DS-" + randomUUID().toUpperCase();

    // Path A: Direct PostgreSQL via DATABASE_URL when configured
    if (db) {
      const outcome = await db.begin(async (tx) => {
        if (idempotencyKey) {
          const [existing] = await tx`select reference from submissions where idempotency_key = ${idempotencyKey}`;
          if (existing) return { status: 200, reference: String(existing.reference) };
        }
        const [limit] = await tx`insert into rate_limits (client_key,bucket,hits) values (${rateKey},${bucket},1)
            on conflict (client_key,bucket) do update set hits = rate_limits.hits+1 where rate_limits.hits < 8 returning hits`;
        if (!limit) return { status: 429 };
        if (kind === "hire" && details.service !== "Other") {
          const active = await tx`select data->>'title' as title from content where kind='services' and status='published'`;
          if (!(active.length ? active.some((s) => s.title === details.service) : services.some((s) => s[0] === details.service))) {
            return { status: 422 };
          }
        }
        if (kind === "join" && opportunity) {
          const [listing] = await tx`select id from content where id = ${opportunity} and kind = 'opportunities' and status = 'published' and data->>'date' >= to_char(now() at time zone 'Asia/Kolkata','YYYY-MM-DD') for share`;
          if (!listing) return { status: 409 };
        }
        const [inserted] = await tx`insert into submissions (kind,reference,source,idempotency_key,data,opportunity_id) values (${kind},${reference},${source},${idempotencyKey || null},${tx.json(details)},${kind === "join" && opportunity ? opportunity : null}) returning id`;
        if (inserted?.id) {
          await tx`insert into inquiry_status_history (submission_id,previous_status,new_status,note,changed_by) values (${inserted.id},${null},'New',${"Submitted via " + source},'system')`;
        }
        return { status: 201, reference };
      });
      if (outcome.status === 422) return error("This service is unavailable. Select a different service.", 422);
      if (outcome.status === 429) return error("Too many requests. Please try again in 15 minutes.", 429);
      if (outcome.status === 409) return error("This opportunity is no longer accepting applications.", 409);
      return Response.json({ reference: outcome.reference }, { status: outcome.status });
    }

    // Path B: Server-only Supabase HTTPS REST using SUPABASE_SERVICE_ROLE_KEY
    const restOutcome = await submitViaSupabaseRest({
      supabaseUrl: supabaseUrl!,
      serviceKey: serviceKey!,
      kind,
      source,
      idempotencyKey,
      details,
      opportunity: opportunity || null,
      rateKey,
      bucketIso: bucket.toISOString(),
      reference,
    });
    if (restOutcome.error) return error(restOutcome.error, restOutcome.status);
    return Response.json({ reference: restOutcome.reference }, { status: restOutcome.status });
  } catch (err) {
    console.error("[submit] Unexpected error:", err instanceof Error ? err.message : err);
    return error("We could not save your submission. Please try again.", 503);
  }
}
