"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Edit3,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const EVENT_TYPES = [
  { id: "Weddings", label: "Weddings", img: "/stage-wedding.webp" },
  { id: "Corporate Events", label: "Corporate Events", img: "/stage-corporate.webp" },
  { id: "Promotional & Brand Activation", label: "Brand Activation", img: "/real-events/kitchen-xpress.jpg" },
  { id: "Cultural Events", label: "Cultural & Spiritual", img: "/stage-festival.webp" },
  { id: "Exhibitions", label: "Exhibitions & Malls", img: "/real-events/eva-mall-christmas-1.jpg" },
  { id: "Private Functions", label: "Private Functions", img: "/stage-team.webp" },
];

const CONFIRMED_CITIES = [
  "Vadodara",
  "Ahmedabad",
  "Surat",
  "Anand",
  "Nadiad",
  "Bharuch",
  "Dwarka",
  "Other (Gujarat / Maharashtra)",
];

const ROLE_CONFIG = [
  { key: "guestMgmt", label: "Guest Management & Hospitality", dept: "Hospitality & RSVP" },
  { key: "male", label: "Male Event Staff", dept: "On-Ground Operations" },
  { key: "female", label: "Female Event Staff", dept: "Hospitality & Assistance" },
  { key: "coordinators", label: "Event Coordinators / Supervisors", dept: "Event Operations" },
  { key: "promotional", label: "Promotional & Sampling Staff", dept: "Brand Activation" },
  { key: "helpers", label: "General Event Helpers", dept: "Logistics & Setup" },
] as const;

type RoleKey = (typeof ROLE_CONFIG)[number]["key"];

const STEP_LABELS = [
  "Event Details",
  "Staffing Needs",
  "Requirements",
  "Contact Details",
  "Review & Submit",
];

// Official primary business inquiry WhatsApp contact: Het Thakkar (+91 94093 60286)
const HET_WHATSAPP = "919409360286";

export function StaffingConfigurator({
  defaultCity = "Vadodara",
  defaultEvent = "Weddings",
  defaultDate = "",
  defaultStaff = 0,
  defaultNotes = "",
}: {
  defaultCity?: string;
  defaultEvent?: string;
  defaultDate?: string;
  defaultStaff?: number;
  defaultNotes?: string;
}) {
  const [step, setStep] = useState(0);
  const [eventType, setEventType] = useState(
    EVENT_TYPES.some((e) => e.id === defaultEvent) ? defaultEvent : EVENT_TYPES[0].id,
  );
  const [eventName, setEventName] = useState("");
  const [city, setCity] = useState(
    CONFIRMED_CITIES.includes(defaultCity) ? defaultCity : "Vadodara",
  );
  const [venue, setVenue] = useState("");
  const [startDate, setStartDate] = useState(defaultDate);
  const [endDate, setEndDate] = useState("");
  const [reportingTime, setReportingTime] = useState("09:00");
  const [guests, setGuests] = useState("");

  const [roles, setRoles] = useState<Record<RoleKey, number>>({
    guestMgmt: 2,
    male: defaultStaff > 0 ? Math.ceil(defaultStaff / 2) : 2,
    female: defaultStaff > 0 ? Math.floor(defaultStaff / 2) : 2,
    coordinators: 1,
    promotional: 0,
    helpers: 0,
  });
  const [otherRoles, setOtherRoles] = useState("");

  const [dressCode, setDressCode] = useState("");
  const [duration, setDuration] = useState("8 hours");
  const [languages, setLanguages] = useState("Gujarati, Hindi, English");
  const [travel, setTravel] = useState("");
  const [details, setDetails] = useState(defaultNotes);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [mobile, setMobile] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState("");
  const [idempotencyKey] = useState(
    () => `cfg-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
  );

  const totalStaff = Object.values(roles).reduce((sum, n) => sum + n, 0);

  const adjustRole = (key: RoleKey, delta: number) => {
    setRoles((prev) => ({ ...prev, [key]: Math.max(0, Math.min(200, prev[key] + delta)) }));
  };

  const buildWhatsAppMessage = () => `https://wa.me/${HET_WHATSAPP}`;

  const validateStep = (targetStep: number) => {
    setError("");
    if (targetStep === 0) {
      if (!eventName.trim()) {
        setError("Please enter an event name.");
        return false;
      }
      if (!venue.trim()) {
        setError("Please enter the event venue or area.");
        return false;
      }
      if (!startDate) {
        setError("Please select a start date.");
        return false;
      }
      if (endDate && endDate < startDate) {
        setError("End date must be on or after the start date.");
        return false;
      }
    }
    if (targetStep === 1 && totalStaff < 1) {
      setError("Please select at least 1 staff member.");
      return false;
    }
    if (targetStep === 3) {
      if (!name.trim()) {
        setError("Please enter your full name.");
        return false;
      }
      if (!/^\+?[0-9][0-9 ()-]{7,17}$/.test(mobile.trim())) {
        setError("Please enter a valid phone number.");
        return false;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setError("Please enter a valid email address.");
        return false;
      }
    }
    return true;
  };

  const goNext = () => {
    if (!validateStep(step)) return;
    setStep((s) => Math.min(4, s + 1));
  };

  const submitInquiry = async () => {
    if (!consent) {
      setError("Please confirm consent to share these details for your staffing enquiry.");
      return;
    }
    if (!validateStep(0) || !validateStep(1) || !validateStep(3)) return;

    setSubmitting(true);
    setError("");
    try {
      const roleSummary = ROLE_CONFIG.filter((r) => roles[r.key] > 0)
        .map((r) => `${r.label}: ${roles[r.key]}`)
        .join(", ");

      const payload = {
        kind: "hire",
        source: defaultNotes ? "ai_concierge" : "configurator",
        idempotencyKey,
        data: {
          name: name.trim(),
          mobile: mobile.trim(),
          whatsapp: whatsapp.trim(),
          email: email.trim(),
          company: company.trim(),
          eventName: eventName.trim(),
          event: eventType === "Promotional & Brand Activation" ? "Product Launches" : eventType,
          city,
          venue: venue.trim(),
          start: startDate,
          end: endDate || startDate,
          time: reportingTime || "09:00",
          duration: duration.trim() || "8 hours",
          male: String(roles.male),
          female: String(roles.female),
          any: String(roles.guestMgmt + roles.coordinators + roles.promotional + roles.helpers),
          service:
            roles.coordinators > 0 && totalStaff === roles.coordinators
              ? "Event Coordinators"
              : eventType === "Weddings"
                ? "Wedding Manpower"
                : eventType === "Corporate Events"
                  ? "Corporate Event Staff"
                  : eventType === "Promotional & Brand Activation"
                    ? "Promotion and Exhibition Staff"
                    : "Guest Management",
          uniform: dressCode.trim(),
          skills: `Languages: ${languages.trim()}${roleSummary ? ` | Breakdown: ${roleSummary}` : ""}`,
          travel: travel.trim(),
          budget: "Customized quotation requested",
          details: [
            guests ? `Estimated guests: ${guests}` : "",
            otherRoles ? `Other roles: ${otherRoles.trim()}` : "",
            details.trim(),
          ]
            .filter(Boolean)
            .join(" | "),
          consent: "yes",
          website: "",
        },
      };

      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          json.error ||
            "Online database submission is currently unavailable. Please send your structured brief directly via WhatsApp to Het Thakkar (+91 94093 60286).",
        );
        return;
      }
      setReference(String(json.reference || ""));
    } catch {
      setError(
        "Could not reach the submission service. Please send your inquiry directly to Het Thakkar on WhatsApp (+91 94093 60286).",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (reference) {
    return (
      <div className="ds-cfg-shell ds-cfg-success" role="status">
        <CheckCircle2 size={44} className="ds-cfg-success-icon" />
        <p className="eyebrow ds-eyebrow-champagne">ENQUIRY SUBMITTED</p>
        <h3>Reference: {reference}</h3>
        <p>
          Thank you, {name}. Our team will review your requirements for{" "}
          <strong>{eventName}</strong> ({totalStaff} staff in {city}) and provide a
          personalized quotation.
        </p>
        <div className="actions">
          <a className="button ds-btn-gold" href={buildWhatsAppMessage()} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={17} /> Send Brief to Het Thakkar on WhatsApp
          </a>
          <button
            type="button"
            className="ds-social-btn"
            onClick={() => {
              setReference("");
              setStep(0);
            }}
          >
            Configure Another Event
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ds-cfg-shell">
      {/* Step Progress Bar */}
      <div className="ds-cfg-steps" role="tablist" aria-label="Staffing configurator steps">
        {STEP_LABELS.map((label, idx) => (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={idx === step}
            className={
              "ds-cfg-step" +
              (idx === step ? " is-active" : "") +
              (idx < step ? " is-done" : "")
            }
            onClick={() => {
              if (idx < step) {
                setError("");
                setStep(idx);
              }
            }}
          >
            <span>{String(idx + 1).padStart(2, "0")}</span>
            <strong>{label}</strong>
          </button>
        ))}
      </div>

      <div className="ds-cfg-body">
        <div className="ds-cfg-main">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="ds-cfg-panel"
            >
              {step === 0 && (
                <>
                  <h3>Step 1 — Event Details</h3>
                  <div className="ds-cfg-event-grid" role="group" aria-label="Select event type">
                    {EVENT_TYPES.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        className={"ds-cfg-event-card" + (eventType === ev.id ? " is-selected" : "")}
                        onClick={() => setEventType(ev.id)}
                      >
                        <img src={ev.img} alt={ev.label} loading="lazy" />
                        <span>{ev.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="ds-cfg-grid">
                    <label>
                      Event Name *
                      <input
                        type="text"
                        placeholder="e.g., Patel Wedding Reception"
                        value={eventName}
                        onChange={(e) => setEventName(e.target.value)}
                      />
                    </label>
                    <label>
                      City *
                      <select value={city} onChange={(e) => setCity(e.target.value)}>
                        {CONFIRMED_CITIES.map((c) => (
                          <option key={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Venue / Area *
                      <input
                        type="text"
                        placeholder="Venue name or locality"
                        value={venue}
                        onChange={(e) => setVenue(e.target.value)}
                      />
                    </label>
                    <label>
                      Estimated Guests
                      <input
                        type="number"
                        min={1}
                        placeholder="e.g., 400"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                      />
                    </label>
                    <label>
                      Start Date *
                      <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                    </label>
                    <label>
                      End Date
                      <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                    </label>
                    <label>
                      Reporting Time
                      <input type="time" value={reportingTime} onChange={(e) => setReportingTime(e.target.value)} />
                    </label>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h3>Step 2 — Staffing Requirements</h3>
                  <p className="ds-cfg-hint">
                    Note: Catering services are not currently offered. Event production services are arranged through our verified partner network, subject to availability.
                  </p>
                  <div className="ds-cfg-roles">
                    {ROLE_CONFIG.map((r) => (
                      <div key={r.key} className="ds-cfg-role-row">
                        <div>
                          <strong>{r.label}</strong>
                          <span>{r.dept}</span>
                        </div>
                        <div className="ds-counter-controls">
                          <button
                            type="button"
                            aria-label={`Decrease ${r.label}`}
                            onClick={() => adjustRole(r.key, -1)}
                          >
                            <Minus size={14} />
                          </button>
                          <strong>{roles[r.key]}</strong>
                          <button
                            type="button"
                            aria-label={`Increase ${r.label}`}
                            onClick={() => adjustRole(r.key, 1)}
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <label className="ds-cfg-full">
                    Other Role Requirements (optional)
                    <input
                      type="text"
                      placeholder="e.g., Registration desk, room allocation, bridal shadow, invigilators"
                      value={otherRoles}
                      onChange={(e) => setOtherRoles(e.target.value)}
                    />
                  </label>
                </>
              )}

              {step === 2 && (
                <>
                  <h3>Step 3 — Additional Requirements</h3>
                  <div className="ds-cfg-grid">
                    <label>
                      Dress Code / Uniform
                      <input
                        type="text"
                        placeholder="e.g., Formal black suit / Traditional attire"
                        value={dressCode}
                        onChange={(e) => setDressCode(e.target.value)}
                      />
                    </label>
                    <label>
                      Working Hours / Shift Duration
                      <input
                        type="text"
                        placeholder="e.g., 8 hours / Full day"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                      />
                    </label>
                    <label>
                      Language Preferences
                      <input
                        type="text"
                        value={languages}
                        onChange={(e) => setLanguages(e.target.value)}
                      />
                    </label>
                    <label>
                      Food, Transport &amp; Stay
                      <input
                        type="text"
                        placeholder="e.g., Meals provided by client"
                        value={travel}
                        onChange={(e) => setTravel(e.target.value)}
                      />
                    </label>
                  </div>
                  <label className="ds-cfg-full">
                    Special Instructions
                    <textarea
                      rows={3}
                      placeholder="Share any schedule details, VIP requirements, or arrival notes..."
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                    />
                  </label>
                </>
              )}

              {step === 3 && (
                <>
                  <h3>Step 4 — Contact Details</h3>
                  <div className="ds-cfg-grid">
                    <label>
                      Full Name *
                      <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
                    </label>
                    <label>
                      Company / Organization
                      <input type="text" value={company} onChange={(e) => setCompany(e.target.value)} />
                    </label>
                    <label>
                      Phone Number *
                      <input type="tel" placeholder="+91 ..." value={mobile} onChange={(e) => setMobile(e.target.value)} />
                    </label>
                    <label>
                      WhatsApp Number
                      <input type="tel" placeholder="Same as phone if blank" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
                    </label>
                    <label className="ds-cfg-span2">
                      Email Address
                      <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </label>
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <h3>Step 5 — Review &amp; Submit</h3>
                  <div className="ds-cfg-review">
                    <div>
                      <h4>Event</h4>
                      <p>{eventType} · {eventName || "—"}</p>
                      <p>{city} · {venue || "—"}</p>
                      <p>{startDate || "—"}{endDate && endDate !== startDate ? ` to ${endDate}` : ""} · Reporting {reportingTime}</p>
                      <button type="button" className="ds-cfg-edit" onClick={() => setStep(0)}><Edit3 size={13} /> Edit</button>
                    </div>
                    <div>
                      <h4>Crew ({totalStaff} Total)</h4>
                      {ROLE_CONFIG.filter((r) => roles[r.key] > 0).map((r) => (
                        <p key={r.key}>{r.label}: <strong>{roles[r.key]}</strong></p>
                      ))}
                      {otherRoles && <p>Other: {otherRoles}</p>}
                      <button type="button" className="ds-cfg-edit" onClick={() => setStep(1)}><Edit3 size={13} /> Edit</button>
                    </div>
                    <div>
                      <h4>Contact</h4>
                      <p>{name}{company ? ` · ${company}` : ""}</p>
                      <p>{mobile}{email ? ` · ${email}` : ""}</p>
                      <button type="button" className="ds-cfg-edit" onClick={() => setStep(3)}><Edit3 size={13} /> Edit</button>
                    </div>
                  </div>
                  <label className="ds-cfg-consent">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    <span>
                      I agree to share these details so Dev Satya Events &amp; Manpower can review my requirements and provide a customized quotation. See <Link href="/privacy">Privacy Policy</Link>.
                    </span>
                  </label>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {error && (
            <p className="ds-cfg-error" role="alert">
              {error}
            </p>
          )}

          <div className="ds-cfg-nav">
            {step > 0 ? (
              <button
                type="button"
                className="ds-social-btn"
                onClick={() => {
                  setError("");
                  setStep((s) => s - 1);
                }}
              >
                <ArrowLeft size={16} /> Back
              </button>
            ) : (
              <span />
            )}
            {step < 4 ? (
              <button type="button" className="button ds-btn-gold" onClick={goNext}>
                Next Step <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="button ds-btn-gold"
                disabled={submitting}
                onClick={submitInquiry}
              >
                {submitting ? "Submitting..." : "Submit Inquiry"} <ArrowUpRight size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Sticky Live Inquiry Summary Sidebar */}
        <aside className="ds-cfg-sidebar">
          <p className="eyebrow ds-eyebrow-champagne">LIVE INQUIRY SUMMARY</p>
          <h3>{totalStaff} Staff Selected</h3>
          <p className="ds-cfg-quote">
            <ShieldCheck size={15} /> Pricing: <strong>Request a customized quotation</strong>
          </p>
          <ul className="ds-cfg-mini-list">
            <li><span>Event</span><strong>{eventType}</strong></li>
            <li><span>City</span><strong>{city}</strong></li>
            {startDate && <li><span>Date</span><strong>{startDate}</strong></li>}
            <li><span>Duration</span><strong>{duration || "TBD"}</strong></li>
          </ul>
          <a
            className="ds-cfg-wa-btn"
            href={buildWhatsAppMessage()}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle size={16} /> Send via WhatsApp (Het Thakkar)
          </a>
          <p className="ds-cfg-note">
            Primary inquiry contact: <strong>Het Thakkar</strong> (Client Relations, Business Development &amp; Event Coordination) · +91 94093 60286
          </p>
        </aside>
      </div>
    </div>
  );
}
