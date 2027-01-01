"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Instagram, MessageCircle, Phone, X } from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { MotionReveal } from "../motion-reveal";
import { setStageProcessStep, setStageService } from "../engine/stage-store";
import { HorizontalShowcase } from "../horizontal-showcase";
import { Coverage } from "../coverage";
import { StaffingConfigurator } from "../staffing-configurator";
import { ExecutionJourney } from "../execution-journey";

const INSTAGRAM_URL = "https://www.instagram.com/devsatya_events?jplx=eHBrcWhjZ2w5cnZx";
const WHATSAPP_COMMUNITY_URL = "https://chat.whatsapp.com/BdXUnWdDUI7CGtveapkzkN";

export const REAL_CAMPAIGNS = [
  {
    id: "bride-feedback",
    title: "Wedding Shadow & Hospitality",
    location: "Team Dev Satya · Real Client Message",
    category: "Client Feedback",
    image: "/real-events/bride-feedback.jpg",
    alt: "Bride's heartfelt thank-you message to Anushka and Team Dev Satya for wedding hospitality support",
    caption: "Verified thank-you message from a bride praising attentive, calm wedding-day shadow support.",
  },
  {
    id: "kitchen-xpress",
    title: "Kitchen Xpress Brand Activation",
    location: "Chandkheda, Ahmedabad · 24–26 Dec",
    category: "Brand Activation",
    image: "/real-events/kitchen-xpress.jpg",
    alt: "Kitchen Xpress product promotion and sampling activity staffed by Dev Satya in Chandkheda, Ahmedabad",
    caption: "On-ground product promotion, live sampling, customer interaction, and sales support.",
  },
  {
    id: "sukoon-vadodara",
    title: "Sukoon On-Ground Promotion",
    location: "Vadodara · 25 Dec 2026 · 12 Team Members",
    category: "Promotional Campaign",
    image: "/real-events/sukoon-vadodara.jpg",
    alt: "12-member Dev Satya team for Sukoon pamphlet distribution in Vadodara",
    caption: "Twelve Dev Satya crew members executing organized pamphlet distribution across Vadodara.",
  },
  {
    id: "eva-mall-1",
    title: "EVA Mall Christmas Experience",
    location: "Manjalpur, Vadodara · 25 Dec 2026",
    category: "Mall Event",
    image: "/real-events/eva-mall-christmas-1.jpg",
    alt: "Christmas Santa Claus experience and golden reindeer installation at EVA Mall Manjalpur, Vadodara",
    caption: "Festive character engagement, Santa Claus experience, and crowd flow management.",
  },
  {
    id: "eva-mall-2",
    title: "EVA Mall Festive Parade",
    location: "Manjalpur, Vadodara · 25 Dec 2026",
    category: "Mall Event",
    image: "/real-events/eva-mall-christmas-2.jpg",
    alt: "Festive Santa parade and dhol performance supported by Dev Satya crew at EVA Mall, Vadodara",
    caption: "Coordinated live dhol and Santa parade movement with guest photo support.",
  },
];

const SERVICES = [
  {
    num: "01",
    title: "Wedding Manpower",
    serviceParam: "Wedding Manpower",
    desc: "Guest hospitality, bridal shadow support, welcome desks, and calm event-day coordination across wedding functions.",
    image: "/stage-wedding.webp",
    alt: "Illustrative wedding hospitality venue scene",
  },
  {
    num: "02",
    title: "Corporate Event Staff",
    serviceParam: "Corporate Event Staff",
    desc: "Composed registration teams, ushering, and on-site assistance for conferences, launches, and business gatherings.",
    image: "/stage-corporate.webp",
    alt: "Illustrative corporate reception event scene",
  },
  {
    num: "03",
    title: "Guest Management",
    serviceParam: "Guest Management",
    desc: "Attentive hosts welcoming guests, guiding directions, and keeping entry points flowing effortlessly.",
    image: "/stage-hospitality.webp",
    alt: "Illustrative guest management coordinator portrait",
  },
  {
    num: "04",
    title: "Promotion & Exhibition Staff",
    serviceParam: "Promotion and Exhibition Staff",
    desc: "Trained male and female promoters, sampling crews, and retail activation teams across Gujarat cities.",
    image: "/stage-festival.webp",
    alt: "Illustrative live cultural festival event scene",
  },
  {
    num: "05",
    title: "Event Coordinators & Helpers",
    serviceParam: "Event Coordinators",
    desc: "On-ground supervisors, setup helpers, and reliable shift crews briefed to stay aligned from start to wrap-up.",
    image: "/stage-team.webp",
    alt: "Illustrative hospitality event team setting up table arrangements",
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Consultation",
    detail: "Share your event date, city, venue, and approximate headcount so we understand the scope clearly.",
  },
  {
    num: "02",
    title: "Role Planning",
    detail: "We align specific male, female, or open roles, dress code, reporting time, and shift duration.",
  },
  {
    num: "03",
    title: "Team Selection",
    detail: "Suitable event staff are confirmed based on venue requirements, language needs, and availability.",
  },
  {
    num: "04",
    title: "Pre-Event Briefing",
    detail: "Clear responsibilities ensure every crew member arrives punctual, composed, and ready to help.",
  },
  {
    num: "05",
    title: "On-Ground Execution",
    detail: "Coordinated assistance across guest welcomes, activations, and event-day operations until wrap-up.",
  },
];

function MaskedRevealHeadline({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <span className="mask-line">
      <motion.span
        className="mask-line-inner"
        initial={{ y: "105%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.85, delay, ease: [0.19, 1, 0.22, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function ImmersiveEventWorld() {
  const [activeService, setActiveService] = useState(0);
  const [activeStep, setActiveStep] = useState(0);
  const [lightboxItem, setLightboxItem] = useState<(typeof REAL_CAMPAIGNS)[number] | null>(null);

  const introRef = useRef<HTMLElement>(null);
  const { scrollYProgress: introProgress } = useScroll({
    target: introRef,
    offset: ["start end", "end start"],
  });
  const introImgY = useTransform(introProgress, [0, 1], ["-6%", "6%"]);
  const introImgScale = useTransform(introProgress, [0, 0.5, 1], [1.08, 1.0, 1.05]);

  const currentService = SERVICES[activeService];
  const currentStep = PROCESS_STEPS[activeStep];

  return (
    <div className="ds-home">
      {/* 1. SIGNATURE CINEMATIC HERO — Transparent over live 3D Ribbon Sculpture (NO logo, NO posters behind text) */}
      <section className="ds-sig-hero">
        <div className="wrap ds-sig-hero-grid">
          <div className="ds-sig-copy">
            <motion.p
              className="eyebrow ds-eyebrow-champagne"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.19, 1, 0.22, 1] }}
            >
              DEV SATYA EVENTS &amp; MANPOWER · VADODARA
            </motion.p>
            <h1 className="ds-sig-h1">
              <MaskedRevealHeadline delay={0.1}>Behind Every</MaskedRevealHeadline>
              <MaskedRevealHeadline delay={0.2}>Great Event.</MaskedRevealHeadline>
              <MaskedRevealHeadline delay={0.32}>
                <em>Exceptional People.</em>
              </MaskedRevealHeadline>
            </h1>
            <motion.p
              className="ds-sig-lead"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.44, ease: [0.19, 1, 0.22, 1] }}
            >
              Professional event staffing, manpower and on-ground management for memorable experiences across Gujarat.
            </motion.p>
            <motion.div
              className="actions ds-sig-actions"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.56, ease: [0.19, 1, 0.22, 1] }}
            >
              <Link className="button ds-btn-gold" href="/hire">
                Plan Your Event <ArrowUpRight size={17} />
              </Link>
              <a className="editorial-link ds-link-ivory" href="#campaigns">
                Explore Our Work <ArrowDown size={16} />
              </a>
            </motion.div>
          </div>
          {/* Dedicated empty visual frame letting the right-zone 3D ribbon sculpture shine unobstructed */}
          <div className="ds-sig-sculpture-space" aria-hidden="true" />
        </div>
        <a className="ds-scroll-indicator wrap" href="#introduction">
          <span>Scroll to explore</span>
          <ArrowDown size={14} />
        </a>
      </section>

      {/* 2. COMPANY INTRODUCTION & SCROLL-LINKED EVENT PHOTOGRAPHY */}
      <section id="introduction" ref={introRef} className="ds-section ds-flow-band">
        <div className="wrap ds-intro-grid">
          <MotionReveal className="ds-intro-copy">
            <p className="eyebrow ds-eyebrow-bronze">WHO WE ARE</p>
            <h2 className="ds-display-h2">
              Coordinated teams for <em>seamless events.</em>
            </h2>
            <p className="ds-body-dark">
              Based in Vadodara, Dev Satya Events and Manpower supplies trained male and female staff for weddings, corporate receptions, mall activations, brand sampling, and cultural festivals across Gujarat.
            </p>
            <p className="ds-body-dark">
              Every crew is briefed around your venue schedule, guest flow, and presentation standards so your event runs calmly from first arrival to final wrap-up.
            </p>
            <div className="actions">
              <Link className="button ds-btn-midnight" href="/about">
                Our Story &amp; Approach <ArrowRight size={16} />
              </Link>
              <Link className="editorial-link ds-link-bronze" href="/join">
                Join Our Team (18+) <ArrowUpRight size={16} />
              </Link>
            </div>
          </MotionReveal>

          <div className="ds-intro-media">
            <figure className="ds-parallax-frame">
              <motion.img
                src="/hero.webp"
                alt="Event coordinators prepared for an evening celebration"
                style={{ y: introImgY, scale: introImgScale }}
              />
              <figcaption>Illustrative event coordination scene · Vadodara &amp; Gujarat</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE STAFFING SERVICES */}
      <section id="services" className="ds-section ds-flow-band-deep">
        <div className="wrap">
          <MotionReveal>
            <div className="ds-section-head">
              <div>
                <p className="eyebrow ds-eyebrow-champagne">STAFFING CAPABILITIES</p>
                <h2 className="ds-display-h2 ds-text-ivory">
                  Right roles for <em>every occasion.</em>
                </h2>
              </div>
              <Link className="editorial-link ds-link-ivory" href="/services">
                Explore All Services <ArrowUpRight size={16} />
              </Link>
            </div>
          </MotionReveal>

          <div className="ds-services-interactive">
            <div className="ds-services-tabs" role="tablist" aria-label="Event staffing services">
              {SERVICES.map((svc, idx) => (
                <button
                  key={svc.num}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeService}
                  className={"ds-service-tab" + (idx === activeService ? " is-active" : "")}
                  onClick={() => {
                    setActiveService(idx);
                    setStageService(idx);
                  }}
                >
                  <span className="ds-tab-num">{svc.num}</span>
                  <span className="ds-tab-title">{svc.title}</span>
                  <ArrowRight size={16} className="ds-tab-arrow" />
                </button>
              ))}
            </div>

            <div className="ds-services-stage">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentService.num}
                  className="ds-stage-panel"
                  initial={{ opacity: 0, clipPath: "polygon(0 0, 0 0, 14% 100%, 0 100%)", scale: 1.03 }}
                  animate={{ opacity: 1, clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)", scale: 1 }}
                  exit={{ opacity: 0, clipPath: "polygon(88% 0, 100% 0, 100% 100%, 100% 100%)", scale: 0.98 }}
                  transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="ds-stage-img-wrap">
                    <img src={currentService.image} alt={currentService.alt} />
                    <span className="ds-illustrative-tag">Illustrative visual</span>
                  </div>
                  <div className="ds-stage-caption">
                    <p className="eyebrow ds-eyebrow-champagne">{currentService.num} · VERIFIED SERVICE</p>
                    <h3>{currentService.title}</h3>
                    <p>{currentService.desc}</p>
                    <Link
                      className="editorial-link ds-link-gold"
                      href={"/hire?service=" + encodeURIComponent(currentService.serviceParam)}
                    >
                      Request {currentService.title} <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 4. REAL COMPLETED CAMPAIGNS & VERIFIED CLIENT FEEDBACK */}
      <section id="campaigns" className="ds-section ds-flow-band">
        <div className="wrap">
          <MotionReveal>
            <div className="ds-section-head">
              <div>
                <p className="eyebrow ds-eyebrow-bronze">REAL WORK · GUJARAT</p>
                <h2 className="ds-display-h2">
                  Recent campaigns <em>&amp; feedback.</em>
                </h2>
              </div>
              <Link className="editorial-link ds-link-bronze" href="/gallery">
                Open Full Gallery <ArrowUpRight size={16} />
              </Link>
            </div>
          </MotionReveal>

          <HorizontalShowcase items={REAL_CAMPAIGNS} onSelect={(item) => setLightboxItem(item)} />
        </div>
      </section>

      {/* 5. INTERACTIVE 3D SCROLL-DRIVEN EVENT EXECUTION JOURNEY */}
      <ExecutionJourney />

      {/* 5B. INTERACTIVE GUJARAT SERVICE MAP */}
      <section className="ds-section ds-flow-band">
        <div className="wrap">
          <MotionReveal>
            <p className="eyebrow ds-eyebrow-champagne">SERVICE COVERAGE</p>
            <h2 className="ds-display-h2">
              Based in Vadodara. <em>Across Gujarat.</em>
            </h2>
          </MotionReveal>
          <Coverage />
        </div>
      </section>

      {/* 5C. INTERACTIVE EVENT STAFFING CONFIGURATOR */}
      <section className="ds-section ds-flow-band-deep">
        <div className="wrap">
          <MotionReveal>
            <p className="eyebrow ds-eyebrow-champagne">STAFFING PLANNER</p>
            <h2 className="ds-display-h2 ds-text-ivory">
              Build your <em>crew brief.</em>
            </h2>
          </MotionReveal>
          <StaffingConfigurator />
        </div>
      </section>

      {/* 6. CONTACT & COMMUNITY */}
      <section className="ds-section ds-flow-band ds-closing-band">
        <div className="wrap ds-closing-grid">
          <MotionReveal>
            <p className="eyebrow ds-eyebrow-bronze">CONNECT WITH US</p>
            <h2 className="ds-display-h2">
              Let’s staff your <em>next occasion.</em>
            </h2>
            <p className="ds-body-dark">
              Based in Vadodara and serving venues across Gujarat. Reach our coordinators directly, send an online enquiry, or join our official community group.
            </p>
            <div className="actions">
              <Link className="button ds-btn-midnight" href="/hire">
                Plan Your Event <ArrowUpRight size={17} />
              </Link>
              <Link className="button outline" href="/contact">
                Contact Page <ArrowRight size={16} />
              </Link>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.08} className="ds-contact-column">
            <div className="ds-direct-list">
              <a href="tel:+917043226625" className="ds-direct-row">
                <span>Meet Thakkar</span>
                <strong><Phone size={14} /> 70432 26625</strong>
              </a>
              <a href="tel:+919409360286" className="ds-direct-row">
                <span>Het Thakkar</span>
                <strong><Phone size={14} /> 94093 60286</strong>
              </a>
              <a href="tel:+919408082933" className="ds-direct-row">
                <span>Vivek Patel</span>
                <strong><Phone size={14} /> 94080 82933</strong>
              </a>
            </div>
            <div className="ds-social-row">
              <a className="ds-social-btn" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                <Instagram size={16} /> Instagram @devsatya_events
              </a>
              <a className="ds-social-btn" href={WHATSAPP_COMMUNITY_URL} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={16} /> WhatsApp Community
              </a>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* Lightbox for inspecting verified campaign posters at full resolution */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            className="ds-lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
          >
            <motion.div
              className="ds-lightbox-content"
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="ds-lightbox-close"
                aria-label="Close preview"
                onClick={() => setLightboxItem(null)}
              >
                <X size={20} />
              </button>
              <img src={lightboxItem.image} alt={lightboxItem.alt} />
              <div className="ds-lightbox-meta">
                <span>{lightboxItem.category} · {lightboxItem.location}</span>
                <h3>{lightboxItem.title}</h3>
                <p>{lightboxItem.caption}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
