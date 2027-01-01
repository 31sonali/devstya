"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  ArrowUpRight,
  MessageCircle,
  Minus,
  Phone,
  RotateCcw,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

type ContactInfo = {
  name: string;
  role: string;
  phone: string;
  whatsapp: string;
};

type AgentAction =
  | { type: "none" }
  | { type: "contact"; contact: ContactInfo }
  | {
      type: "inquiry_summary";
      eventType: string;
      city: string;
      date?: string;
      roles?: string;
      staffCount?: number;
      notes?: string;
    }
  | { type: "recruitment"; contact: ContactInfo }
  | { type: "navigate"; label: string; route: string };

type ConciergeMessage = {
  id: string;
  role: "user" | "assistant" | "system";
  text: string;
  action?: AgentAction;
  retryText?: string;
};

const STARTERS = [
  "Plan my event.",
  "Hire event staff.",
  "Explore services.",
  "Join our team.",
  "Talk to a human.",
];

const HET_WHATSAPP = "https://wa.me/919409360286";
const COMMUNITY_URL = "https://chat.whatsapp.com/BdXUnWdDUI7CGtveapkzkN";

function buildConfiguratorUrl(a: Extract<AgentAction, { type: "inquiry_summary" }>) {
  const params = new URLSearchParams();
  params.set("event", a.eventType);
  params.set("city", a.city);
  if (a.date) params.set("date", a.date);
  if (a.staffCount) params.set("staff", String(a.staffCount));
  if (a.roles || a.notes) params.set("notes", [a.roles, a.notes].filter(Boolean).join(" · "));
  return `/hire?${params.toString()}`;
}

function buildWaInquiryUrl(a: Extract<AgentAction, { type: "inquiry_summary" }>) {
  const lines = [
    "Hello Het Thakkar, I have an event staffing enquiry:",
    `Event: ${a.eventType}`,
    `City: ${a.city}`,
    a.date ? `Date: ${a.date}` : "",
    a.staffCount ? `Staff required: ${a.staffCount}` : "",
    a.roles ? `Roles: ${a.roles}` : "",
    a.notes ? `Notes: ${a.notes}` : "",
  ].filter(Boolean);
  return `${HET_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function AssistantChat({
  whatsapp,
  phone,
  aiEnabled,
}: {
  whatsapp?: string;
  phone?: string;
  aiEnabled?: boolean;
}) {
  void aiEnabled;
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState<ConciergeMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => {
    if (open && !minimized) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 180);
      return () => window.clearTimeout(id);
    }
  }, [open, minimized]);

  useEffect(() => {
    const onOpenEvent = () => {
      setOpen(true);
      setMinimized(false);
    };
    window.addEventListener("ds:open-concierge", onOpenEvent);
    return () => window.removeEventListener("ds:open-concierge", onOpenEvent);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setMinimized(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const resetConversation = () => {
    setMessages([]);
    setInput("");
    setTyping(false);
  };

  const sendMessage = async (raw: string, isRetry = false) => {
    const text = raw.trim();
    if (!text || typing) return;

    let baseHistory = messages;
    if (isRetry) {
      baseHistory = messages.filter((m) => !(m.role === "system" && m.retryText));
    } else {
      baseHistory = [...messages, { id: `u-${Date.now()}`, role: "user", text: text.slice(0, 600) }];
      setInput("");
    }

    setMessages(baseHistory);
    setTyping(true);

    try {
      const apiMessages = baseHistory
        .filter((m): m is ConciergeMessage & { role: "user" | "assistant" } =>
          m.role === "user" || m.role === "assistant",
        )
        .slice(-12)
        .map(({ role, text: body }) => ({ role, text: body }));

      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
      });

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          { id: `err-${Date.now()}`, role: "system", text: "Sorry, something went wrong. Please try again.", retryText: text },
        ]);
        return;
      }

      const data = await res.json();
      if (!data?.reply) {
        setMessages((prev) => [
          ...prev,
          { id: `err-${Date.now()}`, role: "system", text: "Sorry, something went wrong. Please try again.", retryText: text },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: String(data.reply),
          action: data.action as AgentAction | undefined,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, role: "system", text: "Sorry, something went wrong. Please try again.", retryText: text },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const closePanel = () => {
    setOpen(false);
    setMinimized(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={"ds-concierge-launcher" + (open && !minimized ? " is-hidden" : "")}
        data-cursor="Explore"
        aria-haspopup="dialog"
        aria-expanded={open && !minimized}
        aria-label="Open Dev Satya AI Concierge"
        onClick={() => {
          setOpen(true);
          setMinimized(false);
        }}
      >
        <span className="ds-concierge-glow" aria-hidden="true" />
        <Sparkles size={14} className="ds-concierge-sparkle" aria-hidden="true" />
        <MessageCircle size={22} />
      </button>

      <AnimatePresence>
        {open && !minimized && (
          <motion.section
            className="ds-concierge-panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby="ds-concierge-title"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <header className="ds-concierge-head">
              <div className="ds-concierge-brand">
                <span className="ds-concierge-avatar" aria-hidden="true">
                  <Sparkles size={16} />
                </span>
                <div>
                  <h2 id="ds-concierge-title">Dev Satya AI Concierge</h2>
                  <p>
                    <span className="ds-status-dot" aria-hidden="true" />
                    Online · English, Hindi &amp; Gujarati
                  </p>
                </div>
              </div>

              <div className="ds-concierge-actions">
                <button type="button" aria-label="Reset conversation" title="Reset conversation" onClick={resetConversation}>
                  <RotateCcw size={16} />
                </button>
                <button type="button" aria-label="Minimize concierge" title="Minimize" onClick={() => setMinimized(true)}>
                  <Minus size={17} />
                </button>
                <button type="button" aria-label="Close concierge" title="Close" onClick={closePanel}>
                  <X size={18} />
                </button>
              </div>
            </header>

            <div className="ds-concierge-log" ref={logRef} role="log" aria-live="polite">
              <div className="ds-msg ds-msg-assistant">
                <p>Hi! How can I help with your event or staffing today?</p>
              </div>

              {!messages.length && (
                <div className="ds-concierge-starters" role="group" aria-label="Conversation starters">
                  {STARTERS.map((starter) => (
                    <button key={starter} type="button" className="ds-starter-chip" onClick={() => void sendMessage(starter)}>
                      {starter}
                    </button>
                  ))}
                </div>
              )}

              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  className={`ds-msg ds-msg-${msg.role}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <p style={{ whiteSpace: "pre-line" }}>{msg.text}</p>

                  {/* Structured Contact Card */}
                  {msg.action?.type === "contact" && (
                    <div className="ds-action-card">
                      <strong>{msg.action.contact.name}</strong>
                      <span>{msg.action.contact.role}</span>
                      <div className="ds-msg-links">
                        <a href={`tel:${msg.action.contact.phone.replace(/\s+/g, "")}`}>
                          <Phone size={12} /> Call
                        </a>
                        <a href={msg.action.contact.whatsapp} target="_blank" rel="noopener noreferrer">
                          <MessageCircle size={12} /> WhatsApp
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Structured Event Inquiry Summary Card */}
                  {msg.action?.type === "inquiry_summary" && (
                    <div className="ds-action-card">
                      <strong>Inquiry Summary</strong>
                      <span>Event: {msg.action.eventType}</span>
                      <span>City: {msg.action.city}</span>
                      {msg.action.date && <span>Date: {msg.action.date}</span>}
                      {msg.action.staffCount && <span>Staff needed: {msg.action.staffCount}</span>}
                      {msg.action.roles && <span>Roles: {msg.action.roles}</span>}
                      {msg.action.notes && <span>Notes: {msg.action.notes}</span>}
                      <span className="ds-action-note">Pricing: Customized quotation required</span>
                      <div className="ds-msg-links">
                        <Link href={buildConfiguratorUrl(msg.action)} onClick={closePanel}>
                          Continue in Configurator <ArrowUpRight size={13} />
                        </Link>
                        <a href={buildWaInquiryUrl(msg.action)} target="_blank" rel="noopener noreferrer">
                          <MessageCircle size={12} /> Send via WhatsApp
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Structured Recruitment Guidance Card */}
                  {msg.action?.type === "recruitment" && (
                    <div className="ds-action-card">
                      <strong><Users size={13} /> Join Dev Satya (18+ Only)</strong>
                      <span>Assignments are subject to availability.</span>
                      <div className="ds-msg-links">
                        <Link href="/join" onClick={closePanel}>
                          Join Our Team <ArrowUpRight size={13} />
                        </Link>
                        <a href={COMMUNITY_URL} target="_blank" rel="noopener noreferrer">
                          Community <ArrowUpRight size={13} />
                        </a>
                        <a href={msg.action.contact.whatsapp} target="_blank" rel="noopener noreferrer">
                          <MessageCircle size={12} /> Vivek Patel
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Allowlisted Navigation Button */}
                  {msg.action?.type === "navigate" && (
                    <div className="ds-msg-links">
                      <Link href={msg.action.route} onClick={closePanel}>
                        {msg.action.label} <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  )}

                  {msg.retryText && (
                    <button type="button" className="ds-retry-btn" onClick={() => void sendMessage(msg.retryText!, true)}>
                      <RotateCcw size={12} /> Retry
                    </button>
                  )}
                </motion.div>
              ))}

              {typing && (
                <div className="ds-msg ds-msg-assistant ds-typing" aria-label="Concierge is typing">
                  <span />
                  <span />
                  <span />
                </div>
              )}
            </div>

            <form
              className="ds-concierge-form"
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
            >
              <label className="sr-only" htmlFor="ds-concierge-input">
                Message Dev Satya AI Concierge
              </label>
              <input
                ref={inputRef}
                id="ds-concierge-input"
                type="text"
                placeholder="Type in English, Hindi or Gujarati..."
                maxLength={600}
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button type="submit" disabled={typing || !input.trim()} aria-label="Send message">
                <ArrowUp size={18} />
              </button>
            </form>

            <footer className="ds-concierge-foot">
              <a href={whatsapp || HET_WHATSAPP} target="_blank" rel="noopener noreferrer">
                WhatsApp Het Thakkar
              </a>
              <a href={`tel:${phone || "+919409360286"}`}>+91 94093 60286</a>
              <Link href="/contact#whatsapp-group" onClick={closePanel}>
                Community QR
              </Link>
            </footer>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
