"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, ClipboardList, Eye, MapPin, UsersRound, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { MotionReveal } from "./motion-reveal";
import { TiltCard3D } from "./tilt-card-3d";
import { REAL_CAMPAIGNS } from "./world/experience-page";
import { setStageService } from "./engine/stage-store";

/* ---- /about : Scroll-driven Brand Storytelling (no giant white logo box) ---- */
export function AboutExperience() {
  return (
    <div className="ds-sub-flow">
      <div className="ds-about-story">
        <MotionReveal className="ds-about-media-stack">
          <figure className="ds-editorial-photo primary">
            <img src="/stage-team.webp" alt="Event hospitality team preparing table arrangements" />
            <figcaption>Illustrative hospitality crew scene</figcaption>
          </figure>
          <figure className="ds-editorial-photo secondary">
            <img src="/real-events/sukoon-vadodara.jpg" alt="12-member Dev Satya team in Vadodara for Sukoon promotion" />
            <figcaption>Real Dev Satya crew · Vadodara (12 members)</figcaption>
          </figure>
        </MotionReveal>

        <MotionReveal delay={0.1} className="ds-about-prose">
          <p className="eyebrow ds-eyebrow-bronze">OUR STORY</p>
          <h2>Built on people who show up ready.</h2>
          <p>
            Based in Vadodara, Dev Satya Events and Manpower connects event organizers across Gujarat with dependable male and female staff for weddings, corporate receptions, exhibitions, mall activations, and promotional campaigns.
          </p>
          <h3>Our Mission</h3>
          <p>
            Match every venue, schedule, and event format with composed, attentive staffing that lets hosts focus on their guests.
          </p>
          <h3>Our Approach</h3>
          <p>
            We begin by aligning on headcount, roles, dress code, and reporting time — then coordinate clear responsibilities before event day so execution stays smooth and predictable.
          </p>
          <div className="actions">
            <Link className="button ds-btn-midnight" href="/hire">
              Plan Your Event <ArrowUpRight size={16} />
            </Link>
            <Link className="editorial-link ds-link-bronze" href="/join">
              Join Our Team (18+) <ArrowRight size={16} />
            </Link>
          </div>
        </MotionReveal>
      </div>
    </div>
  );
}

/* ---- /services : Interactive Visual Stage that changes per selected service ---- */
const SERVICE_IMAGES: Record<string, string> = {
  wedding: "/stage-wedding.webp",
  corporate: "/stage-corporate.webp",
  festival: "/stage-festival.webp",
  team: "/stage-team.webp",
  hospitality: "/stage-hospitality.webp",
};

export function ServicesExperience({ items }: { items: string[][] }) {
  const [selected, setSelected] = useState(0);
  const current = items[selected] || items[0];
  const imgKey = current?.[2] || "team";
  const imgSrc =
    current?.[0]?.toLowerCase().includes("guest")
      ? SERVICE_IMAGES.hospitality
      : SERVICE_IMAGES[imgKey] || SERVICE_IMAGES.team;

  return (
    <div className="ds-sub-flow">
      <div className="ds-services-interactive ds-on-light">
        <div className="ds-services-tabs" role="tablist" aria-label="Staffing services">
          {items.map(([title], idx) => (
            <button
              key={title}
              type="button"
              role="tab"
              aria-selected={idx === selected}
              className={"ds-service-tab light" + (idx === selected ? " is-active" : "")}
              onClick={() => {
                setSelected(idx);
                setStageService(idx);
              }}
            >
              <span className="ds-tab-num">{String(idx + 1).padStart(2, "0")}</span>
              <span className="ds-tab-title">{title}</span>
              <ArrowRight size={16} className="ds-tab-arrow" />
            </button>
          ))}
        </div>

        <div className="ds-services-stage">
          <AnimatePresence mode="wait">
            <motion.div
              key={current?.[0]}
              className="ds-stage-panel light"
              initial={{ opacity: 0, clipPath: "polygon(0 0, 0 0, 14% 100%, 0 100%)", scale: 1.03 }}
              animate={{ opacity: 1, clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)", scale: 1 }}
              exit={{ opacity: 0, clipPath: "polygon(88% 0, 100% 0, 100% 100%, 100% 100%)", scale: 0.98 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="ds-stage-img-wrap">
                <img src={imgSrc} alt={current?.[0] || "Staffing service"} />
                <span className="ds-illustrative-tag">Illustrative visual</span>
              </div>
              <div className="ds-stage-caption">
                <p className="eyebrow ds-eyebrow-champagne">
                  {String(selected + 1).padStart(2, "0")} · STAFFING SERVICE
                </p>
                <h3>{current?.[0]}</h3>
                <p>{current?.[1]}</p>
                <Link
                  className="button ds-btn-gold"
                  href={"/hire?service=" + encodeURIComponent(current?.[0] || "")}
                >
                  Request Staff <ArrowUpRight size={16} />
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <section className="services-prep" aria-labelledby="service-prep">
        <h2 id="service-prep">What to include in your enquiry</h2>
        <ul>
          <li>
            <MapPin size={20} />
            <div>
              <strong>Venue and dates</strong>
              <p>Share the city, venue and reporting time.</p>
            </div>
          </li>
          <li>
            <UsersRound size={20} />
            <div>
              <strong>Roles and crew size</strong>
              <p>Tell us what the team should handle and how many people you need.</p>
            </div>
          </li>
          <li>
            <ClipboardList size={20} />
            <div>
              <strong>Shift requirements</strong>
              <p>Include the estimated duration, dress code and any experience requirements.</p>
            </div>
          </li>
        </ul>
      </section>
    </div>
  );
}

/* ---- /gallery : Cinematic Interactive Horizontal Event Exhibition ---- */
const CAMPAIGN_SERVICES: Record<string, string> = {
  "bride-feedback": "Bridal Shadow Support, Wedding Hospitality & Guest Care",
  "kitchen-xpress": "Product Promotion, Live Sampling, Customer Interaction & Sales Support",
  "sukoon-vadodara": "On-Ground Pamphlet Distribution & Brand Visibility (12 Team Members)",
  "eva-mall-1": "Santa Claus Experience, Crowd Engagement & Family Photo Zone Support",
  "eva-mall-2": "Festive Parade Coordination & Guest Interaction Support",
};

export function CampaignsExhibition() {
  const [filter, setFilter] = useState("All");
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const categories = ["All", ...new Set(REAL_CAMPAIGNS.map((c) => c.category))];
  const visible = filter === "All" ? REAL_CAMPAIGNS : REAL_CAMPAIGNS.filter((c) => c.category === filter);
  const active = activeIdx !== null ? visible[activeIdx] || null : null;

  useEffect(() => {
    setActiveIdx(null);
    setProgress(0);
    if (trackRef.current) trackRef.current.scrollTo({ left: 0, behavior: "smooth" });
  }, [filter]);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIdx(null);
      if (e.key === "ArrowRight") setActiveIdx((i) => (i === null ? null : (i + 1) % visible.length));
      if (e.key === "ArrowLeft") setActiveIdx((i) => (i === null ? null : (i - 1 + visible.length) % visible.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIdx, visible.length]);

  const updateProgress = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setProgress(Math.min(1, Math.max(0, el.scrollLeft / max)));
  };

  const scrollTrack = (dir: number) => {
    trackRef.current?.scrollBy({ left: dir * 420, behavior: "smooth" });
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !trackRef.current) return;
    dragRef.current = { active: true, startX: e.clientX, scrollLeft: trackRef.current.scrollLeft, moved: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !trackRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 14) {
      dragRef.current.moved = true;
      trackRef.current.scrollLeft = dragRef.current.scrollLeft - dx * 1.15;
    }
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
    window.setTimeout(() => {
      dragRef.current.moved = false;
    }, 50);
  };

  return (
    <section className="ds-sub-campaigns ds-gallery-cinema">
      <div className="ds-gallery-toolbar">
        <div className="ds-filter-row" role="group" aria-label="Filter campaigns">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={"ds-filter-pill" + (filter === cat ? " is-active" : "")}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="ds-h-arrows">
          <button type="button" className="ds-h-arrow" aria-label="Previous events" onClick={() => scrollTrack(-1)}>
            <ArrowLeft size={18} />
          </button>
          <button type="button" className="ds-h-arrow" aria-label="Next events" onClick={() => scrollTrack(1)}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      <div className="ds-h-rail ds-gallery-rail" aria-hidden="true">
        <div className="ds-h-rail-fill" style={{ width: `${Math.max(18, progress * 100)}%` }} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={filter}
          ref={trackRef}
          className="ds-gallery-cinema-track"
          data-cursor="Drag"
          initial={{ opacity: 0, clipPath: "polygon(0 0, 0 0, 10% 100%, 0 100%)" }}
          animate={{ opacity: 1, clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)" }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          onScroll={updateProgress}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerLeave={() => {
            dragRef.current.active = false;
          }}
        >
          {visible.map((item, idx) => (
            <TiltCard3D key={item.id} intensity={7} className="ds-cinema-card-tilt">
              <button
                type="button"
                className="ds-cinema-card"
                data-cursor="View"
                onClick={() => {
                  if (!dragRef.current.moved) setActiveIdx(idx);
                }}
              >
                <div className="ds-cinema-card-media">
                  <img src={item.image} alt={item.alt} draggable={false} loading="lazy" />
                  <span className="ds-h-index">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="ds-h-view-badge"><Eye size={14} /> View</span>
                </div>
                <div className="ds-cinema-card-meta">
                  <span className="ds-campaign-cat">
                    {item.category} · {item.location}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.caption}</p>
                </div>
              </button>
            </TiltCard3D>
          ))}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {active && activeIdx !== null && (
          <motion.div
            className="ds-lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveIdx(null)}
            role="dialog"
            aria-modal="true"
            aria-label={active.title}
          >
            <motion.div
              className="ds-cinema-modal"
              initial={{ scale: 0.94, opacity: 0, y: 14 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="ds-lightbox-close"
                aria-label="Close showcase"
                onClick={() => setActiveIdx(null)}
              >
                <X size={20} />
              </button>

              <div className="ds-cinema-modal-media">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={active.id}
                    src={active.image}
                    alt={active.alt}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  />
                </AnimatePresence>
              </div>

              <div className="ds-cinema-modal-info">
                <span className="ds-campaign-cat">
                  {String(activeIdx + 1).padStart(2, "0")} / {String(visible.length).padStart(2, "0")} · {active.category}
                </span>
                <h3>{active.title}</h3>
                <p className="ds-cinema-loc"><MapPin size={15} /> {active.location}</p>
                <p>{active.caption}</p>
                {CAMPAIGN_SERVICES[active.id] && (
                  <p className="ds-cinema-services">
                    <strong>Verified scope:</strong> {CAMPAIGN_SERVICES[active.id]}
                  </p>
                )}

                <div className="ds-cinema-modal-actions">
                  <Link
                    className="button ds-btn-gold"
                    href={"/hire?event=" + encodeURIComponent(active.category === "Client Feedback" ? "Weddings" : "Corporate Events")}
                  >
                    Enquire Similar Team <ArrowUpRight size={16} />
                  </Link>
                  {visible.length > 1 && (
                    <div className="ds-h-arrows">
                      <button
                        type="button"
                        className="ds-h-arrow"
                        aria-label="Previous project"
                        onClick={() => setActiveIdx((activeIdx - 1 + visible.length) % visible.length)}
                      >
                        <ArrowLeft size={18} />
                      </button>
                      <button
                        type="button"
                        className="ds-h-arrow"
                        aria-label="Next project"
                        onClick={() => setActiveIdx((activeIdx + 1) % visible.length)}
                      >
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
