"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Completely opaque fullscreen route loader rendered via React Portal into
 * document.body at z-index 99999. Covers the previous page, header, 3D canvas,
 * photographs, forms, and cursor completely during navigation.
 */
export function RouteTransition() {
  const path = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const previous = useRef(path);
  const navTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const hideLoader = () => {
    if (safetyTimer.current) {
      clearTimeout(safetyTimer.current);
      safetyTimer.current = null;
    }
    if (overlayRef.current) {
      overlayRef.current.dataset.active = "false";
    }
  };

  const showLoader = () => {
    if (settleTimer.current) {
      clearTimeout(settleTimer.current);
      settleTimer.current = null;
    }
    if (overlayRef.current) {
      overlayRef.current.dataset.active = "true";
    }
    if (safetyTimer.current) clearTimeout(safetyTimer.current);
    // Hard safety guard so the opaque loader can never get stuck
    safetyTimer.current = setTimeout(hideLoader, 1400);
  };

  useEffect(() => {
    if (!mounted) return;

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }
      const anchor = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (
        !(anchor instanceof HTMLAnchorElement) ||
        anchor.download ||
        anchor.target ||
        !/^https?:$/.test(anchor.protocol)
      ) {
        return;
      }
      const destination = new URL(anchor.href);
      if (
        destination.origin !== location.origin ||
        destination.pathname === location.pathname ||
        destination.hash ||
        !/^\/(?:about|services|gallery|hire|join|opportunities|locations|contact|privacy|terms)?\/?$/.test(
          destination.pathname,
        )
      ) {
        return;
      }

      event.preventDefault();
      if (navTimer.current) clearTimeout(navTimer.current);
      showLoader();
      // Wait briefly so the solid opaque #050B20 cover is completely painted before route swap
      navTimer.current = setTimeout(() => {
        router.push(destination.pathname + destination.search);
      }, 160);
    };

    const onPopState = () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      showLoader();
    };

    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPopState);
      if (navTimer.current) clearTimeout(navTimer.current);
      if (safetyTimer.current) clearTimeout(safetyTimer.current);
      if (settleTimer.current) clearTimeout(settleTimer.current);
      hideLoader();
    };
  }, [mounted, router]);

  useEffect(() => {
    if (path === previous.current) return;
    previous.current = path;
    if (settleTimer.current) clearTimeout(settleTimer.current);
    document.getElementById("main")?.focus({ preventScroll: true });
    settleTimer.current = setTimeout(hideLoader, 240);
  }, [path]);

  if (!mounted) return null;

  return createPortal(
    <div
      ref={overlayRef}
      className="ds-minimal-loader"
      data-active="false"
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div className="ds-minimal-loader-inner">
        <p className="ds-loading-text">
          Loading
          <span className="ds-loading-dots" aria-hidden="true">
            <span className="dot-1">.</span>
            <span className="dot-2">.</span>
            <span className="dot-3">.</span>
          </span>
        </p>
        <div className="ds-loading-track" aria-hidden="true">
          <span className="ds-loading-bar" />
        </div>
      </div>
    </div>,
    document.body,
  );
}
