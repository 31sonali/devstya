"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { setStageProcessStep } from "./engine/stage-store";

const STAGES = [
  {
    num: "01",
    title: "Consultation & Requirements",
    desc: "Share your event date, city, venue, schedule, and approximate crew count so we understand every operational need.",
    image: "/stage-corporate.webp",
    alt: "Illustrative corporate event venue briefing scene",
    caption: "Illustrative visual",
    isReal: false,
  },
  {
    num: "02",
    title: "Staff Selection & Assignment",
    desc: "Suitable male and female team members are selected and matched to your venue format, roles, and language needs.",
    image: "/real-events/sukoon-vadodara.jpg",
    alt: "12-member Dev Satya team assigned for on-ground promotion in Vadodara",
    caption: "Real Dev Satya crew · Vadodara",
    isReal: true,
  },
  {
    num: "03",
    title: "Team Briefing & Preparation",
    desc: "Before event day, every team member receives clear responsibilities, dress code guidance, and exact reporting timings.",
    image: "/stage-team.webp",
    alt: "Illustrative hospitality crew preparing event tables",
    caption: "Illustrative visual",
    isReal: false,
  },
  {
    num: "04",
    title: "Event-Day Execution",
    desc: "Composed on-ground hospitality, sampling, crowd engagement, and coordination from guest arrival until wrap-up.",
    image: "/real-events/kitchen-xpress.jpg",
    alt: "Dev Satya team executing Kitchen Xpress brand activation in Ahmedabad",
    caption: "Real campaign · Ahmedabad",
    isReal: true,
  },
  {
    num: "05",
    title: "Completion & Client Feedback",
    desc: "After the event concludes, we stay connected to ensure every commitment was met and value genuine client feedback.",
    image: "/real-events/bride-feedback.jpg",
    alt: "Verified bride feedback message thanking Team Dev Satya",
    caption: "Verified client feedback",
    isReal: true,
  },
];

export function ExecutionJourney() {
  const containerRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 72%", "end 65%"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const idx = Math.min(STAGES.length - 1, Math.max(0, Math.floor(latest * STAGES.length)));
    if (idx !== activeIdx) {
      setActiveIdx(idx);
      setStageProcessStep(idx);
    }
  });

  const scrollToStage = (idx: number) => {
    setActiveIdx(idx);
    setStageProcessStep(idx);
    itemRefs.current[idx]?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section id="process" ref={containerRef} className="ds-section ds-flow-band-deep ds-journey-section">
      <div className="wrap">
        <div className="ds-journey-header">
          <div>
            <p className="eyebrow ds-eyebrow-champagne">EXECUTION JOURNEY</p>
            <h2 className="ds-display-h2 ds-text-ivory">
              From brief to <em>event day.</em>
            </h2>
          </div>

          <div className="ds-journey-nav" role="tablist" aria-label="Execution stages">
            {STAGES.map((stage, idx) => (
              <button
                key={stage.num}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={"ds-journey-pill" + (idx === activeIdx ? " is-active" : "")}
                onClick={() => scrollToStage(idx)}
              >
                {stage.num}
              </button>
            ))}
          </div>
        </div>

        <div className="ds-journey-track">
          {/* Continuous Metallic Golden Ribbon SVG scrubbed by scroll progress */}
          <svg
            className="ds-journey-ribbon"
            viewBox="0 0 120 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="dsGoldRibbon" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#996515" />
                <stop offset="32%" stopColor="#D4AF37" />
                <stop offset="65%" stopColor="#FFF8E7" />
                <stop offset="100%" stopColor="#D4AF37" />
              </linearGradient>
            </defs>
            <path
              d="M 60 0 C 18 110, 102 220, 60 330 C 18 440, 102 560, 60 670 C 18 780, 102 890, 60 1000"
              fill="none"
              stroke="rgba(232,201,138,0.16)"
              strokeWidth="4"
            />
            <motion.path
              d="M 60 0 C 18 110, 102 220, 60 330 C 18 440, 102 560, 60 670 C 18 780, 102 890, 60 1000"
              fill="none"
              stroke="url(#dsGoldRibbon)"
              strokeWidth="4.5"
              strokeLinecap="round"
              style={{ pathLength: smoothProgress }}
            />
          </svg>

          <div className="ds-journey-steps">
            {STAGES.map((stage, idx) => {
              const flip = idx % 2 === 1;
              const isActive = idx === activeIdx;
              return (
                <motion.div
                  key={stage.num}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className={
                    "ds-journey-row" +
                    (flip ? " is-flipped" : "") +
                    (isActive ? " is-active" : "")
                  }
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="ds-journey-node" aria-hidden="true">
                    <span>{stage.num}</span>
                  </div>

                  <div className="ds-journey-copy">
                    <p className="eyebrow ds-eyebrow-champagne">STAGE {stage.num}</p>
                    <h3>{stage.title}</h3>
                    <p>{stage.desc}</p>
                  </div>

                  <div className="ds-journey-media">
                    <figure className={"ds-journey-photo" + (stage.isReal ? " is-real" : "")}>
                      <img src={stage.image} alt={stage.alt} loading="lazy" />
                      <figcaption>{stage.caption}</figcaption>
                    </figure>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="ds-journey-cta">
          <Link className="button ds-btn-gold" href="/hire">
            Plan Your Event <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
