"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, MapPin } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import boundary from "../lib/gujarat.json";
import type { MapCity } from "./coverage-3d-canvas";

const GujaratMap3D = dynamic(() => import("./coverage-3d-canvas"), { ssr: false });

/**
 * ONLY confirmed Dev Satya service cities supplied by the business owner.
 */
const CONFIRMED_CITIES: (MapCity & {
  label: string;
  services: string;
  photo: string;
  photoAlt: string;
  isReal?: boolean;
})[] = [
  {
    name: "Vadodara",
    label: "Vadodara (Main Base)",
    lon: 73.18,
    lat: 22.31,
    isBase: true,
    services: "Wedding Manpower, Mall Events, On-Ground Promotions, Coordinators & Helpers",
    photo: "/real-events/sukoon-vadodara.jpg",
    photoAlt: "Dev Satya 12-member crew in Vadodara",
    isReal: true,
  },
  {
    name: "Ahmedabad",
    label: "Ahmedabad",
    lon: 72.57,
    lat: 23.02,
    services: "Brand Activations, Product Sampling, Corporate & Exhibition Staffing",
    photo: "/real-events/kitchen-xpress.jpg",
    photoAlt: "Kitchen Xpress product promotion in Chandkheda, Ahmedabad",
    isReal: true,
  },
  {
    name: "Surat",
    label: "Surat",
    lon: 72.83,
    lat: 21.17,
    services: "Wedding Hospitality, Guest Management & Event Staffing",
    photo: "/stage-wedding.webp",
    photoAlt: "Illustrative wedding hospitality scene",
  },
  {
    name: "Anand",
    label: "Anand",
    lon: 72.95,
    lat: 22.56,
    services: "Weddings, Cultural Events, Guest Management & Event Helpers",
    photo: "/stage-team.webp",
    photoAlt: "Illustrative event crew scene",
  },
  {
    name: "Nadiad",
    label: "Nadiad",
    lon: 72.86,
    lat: 22.69,
    services: "Wedding Manpower, Private Functions & On-Ground Support",
    photo: "/stage-hospitality.webp",
    photoAlt: "Illustrative hospitality coordinator portrait",
  },
  {
    name: "Bharuch",
    label: "Bharuch",
    lon: 73.01,
    lat: 21.71,
    services: "Corporate Events, Promotional Crews & Event-Day Staff",
    photo: "/stage-corporate.webp",
    photoAlt: "Illustrative corporate event scene",
  },
  {
    name: "Dwarka",
    label: "Dwarka",
    lon: 68.97,
    lat: 22.24,
    services: "Destination Weddings, Hospitality & Guest Coordination",
    photo: "/stage-festival.webp",
    photoAlt: "Illustrative cultural celebration scene",
  },
];

const project = ([lon, lat]: [number, number]) => [(lon - 68) * 100 + 18, (24.8 - lat) * 110 + 15];

export function Coverage() {
  const [selectedCity, setSelectedCity] = useState("Vadodara");
  const [use3D, setUse3D] = useState(false);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mqDesktop = window.matchMedia("(min-width: 820px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setUse3D(mqDesktop.matches && !mqReduced.matches);
    update();
    mqDesktop.addEventListener("change", update);
    mqReduced.addEventListener("change", update);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setInView(entry.isIntersecting);
      },
      { rootMargin: "120px" },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      mqDesktop.removeEventListener("change", update);
      mqReduced.removeEventListener("change", update);
      observer.disconnect();
    };
  }, []);

  const current = CONFIRMED_CITIES.find((c) => c.name === selectedCity) || CONFIRMED_CITIES[0];
  const base = CONFIRMED_CITIES[0];
  const [cx, cy] = project([base.lon, base.lat]);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(current.name + ", Gujarat, India")}`;

  return (
    <div ref={sectionRef} className="ds-coverage-3d-wrap">
      <div className="ds-map-wrap">
        <div className="ds-map-stage coverage ds-map-dark">
          {use3D && inView ? (
            <GujaratMap3D
              cities={CONFIRMED_CITIES}
              selectedCity={selectedCity}
              onSelect={setSelectedCity}
            />
          ) : (
            <svg viewBox="0 0 730 535" role="group" aria-label="Confirmed Gujarat service coverage map">
              <defs>
                <linearGradient id="dsLand" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#1d3c8e" />
                  <stop offset="1" stopColor="#08143a" />
                </linearGradient>
              </defs>
              <path d={boundary} fill="#03081a" stroke="#00BFFF" strokeOpacity="0.28" transform="translate(0 12)" strokeWidth="3" />
              <path d={boundary} fill="url(#dsLand)" stroke="#D4AF37" strokeWidth="1.6" />
              {CONFIRMED_CITIES.filter((c) => !c.isBase).map((city) => {
                const [x, y] = project([city.lon, city.lat]);
                const active = city.name === selectedCity;
                return (
                  <path
                    key={city.name}
                    className="map-route"
                    d={`M${cx} ${cy} Q${(cx + x) / 2} ${Math.min(cy, y) - 34} ${x} ${y}`}
                    fill="none"
                    stroke={active ? "#00BFFF" : "#E8C98A"}
                    strokeOpacity={active ? 0.95 : 0.5}
                    strokeWidth={active ? 2.4 : 1.3}
                    strokeDasharray="5 5"
                  />
                );
              })}
              {CONFIRMED_CITIES.map((city) => {
                const [x, y] = project([city.lon, city.lat]);
                const active = city.name === selectedCity;
                return (
                  <g
                    key={city.name}
                    tabIndex={0}
                    role="button"
                    aria-label={`Select ${city.name}`}
                    style={{ cursor: "pointer" }}
                    onClick={() => setSelectedCity(city.name)}
                    onMouseEnter={() => setSelectedCity(city.name)}
                    onFocus={() => setSelectedCity(city.name)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedCity(city.name);
                      }
                    }}
                  >
                    <circle cx={x} cy={y} r={active ? 16 : 11} fill={active ? "rgba(0,191,255,0.25)" : "transparent"} />
                    <circle
                      cx={x}
                      cy={y}
                      r={city.isBase || active ? 7.5 : 5}
                      fill={active ? "#00BFFF" : "#FFF8E7"}
                      stroke="#D4AF37"
                      strokeWidth="1.9"
                    />
                    <text
                      x={city.name === "Dwarka" ? x - 6 : x + 13}
                      y={city.name === "Dwarka" ? y - 14 : y + 4}
                      fill="#FFF8E7"
                      fontSize={active || city.isBase ? "16" : "13"}
                      fontWeight={active || city.isBase ? "700" : "500"}
                    >
                      {city.isBase ? "Vadodara · Base" : city.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
          <p className="ds-map-attrib">
            Confirmed coverage · Boundary data from{" "}
            <a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener noreferrer">
              Natural Earth
            </a>
          </p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.name}
            className="ds-map-card"
            aria-live="polite"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={"ds-map-card-img" + (current.isReal ? " is-real" : "")}>
              <img src={current.photo} alt={current.photoAlt} loading="lazy" />
              {!current.isReal && <span className="ds-illustrative-tag">Illustrative visual</span>}
            </div>
            <div className="ds-map-card-body">
              <p className="eyebrow ds-eyebrow-champagne">
                <MapPin size={13} /> {current.name.toUpperCase()}, GUJARAT
              </p>
              <h3>{current.label}</h3>
              <p>{current.services}</p>
              <div className="ds-map-card-actions">
                <Link className="button ds-btn-gold" href={"/hire?city=" + encodeURIComponent(current.name)}>
                  Request Staff in {current.name} <ArrowUpRight size={16} />
                </Link>
                <a className="ds-map-gmaps" href={mapsUrl} target="_blank" rel="noopener noreferrer">
                  Google Maps <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Accessible keyboard & touch city selector pills for all 7 confirmed locations */}
      <div className="ds-city-pills" role="tablist" aria-label="Confirmed Gujarat service cities">
        {CONFIRMED_CITIES.map((city) => (
          <button
            key={city.name}
            type="button"
            role="tab"
            aria-selected={city.name === selectedCity}
            className={"ds-city-pill" + (city.name === selectedCity ? " is-active" : "")}
            onClick={() => setSelectedCity(city.name)}
          >
            {city.isBase ? `${city.name} (HQ)` : city.name}
          </button>
        ))}
      </div>
    </div>
  );
}
