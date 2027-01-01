"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Briefcase, Sparkles, Images, Phone } from "lucide-react";

/**
 * Mobile-exclusive floating bottom navigation bar (hidden on desktop > 850px).
 * Central metallic-gold button opens the existing Dev Satya AI Concierge seamlessly.
 */
export function MobileBottomNav() {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;

  const openConcierge = () => {
    window.dispatchEvent(new CustomEvent("ds:open-concierge"));
  };

  return (
    <nav className="ds-mobile-dock" aria-label="Mobile quick navigation">
      <Link href="/" className={"ds-dock-item" + (path === "/" ? " is-active" : "")} aria-current={path === "/" ? "page" : undefined}>
        <Home size={19} />
        <span>Home</span>
      </Link>

      <Link href="/services" className={"ds-dock-item" + (path === "/services" ? " is-active" : "")} aria-current={path === "/services" ? "page" : undefined}>
        <Briefcase size={19} />
        <span>Services</span>
      </Link>

      <button
        type="button"
        className="ds-dock-ai"
        aria-label="Open Dev Satya AI Concierge"
        onClick={openConcierge}
      >
        <span className="ds-dock-ai-glow" aria-hidden="true" />
        <Sparkles size={21} />
      </button>

      <Link href="/gallery" className={"ds-dock-item" + (path === "/gallery" ? " is-active" : "")} aria-current={path === "/gallery" ? "page" : undefined}>
        <Images size={19} />
        <span>Gallery</span>
      </Link>

      <Link href="/contact" className={"ds-dock-item" + (path === "/contact" ? " is-active" : "")} aria-current={path === "/contact" ? "page" : undefined}>
        <Phone size={19} />
        <span>Contact</span>
      </Link>
    </nav>
  );
}
