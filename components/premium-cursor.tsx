"use client";

import { useEffect, useRef } from "react";

type TrailPoint = { x: number; y: number; life: number; vx: number; vy: number };

const INTERACTIVE_SELECTOR = "a, button, [role='button'], [role='tab'], summary";
const TEXT_INPUT_SELECTOR = "input, textarea, select, [contenteditable='true']";

export function PremiumCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Respect touch devices & reduced motion preferences
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!finePointer.matches || reduced.matches) return;

    const root = document.documentElement;
    root.classList.add("has-premium-cursor");

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const resize = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    let mx = -100;
    let my = -100;
    let rx = -100;
    let ry = -100;
    let vx = 0;
    let vy = 0;
    let visible = false;
    let textMode = false;
    let hovering = false;
    let currentLabel = "";
    let activeMagnet: HTMLElement | null = null;
    const trail: TrailPoint[] = [];

    const clearMagnet = () => {
      if (activeMagnet) {
        activeMagnet.style.transform = "";
        activeMagnet = null;
      }
    };

    const detectContext = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        textMode = false;
        hovering = false;
        currentLabel = "";
        clearMagnet();
        return;
      }
      if (target.closest(TEXT_INPUT_SELECTOR)) {
        textMode = true;
        hovering = false;
        currentLabel = "";
        clearMagnet();
        return;
      }
      textMode = false;

      const explicit = target.closest<HTMLElement>("[data-cursor]");
      if (explicit) {
        currentLabel = explicit.dataset.cursor || "";
        hovering = true;
      } else if (target.closest(".ds-campaign-item, .gallery-picture, .ds-editorial-photo")) {
        currentLabel = "View";
        hovering = true;
      } else if (target.closest(".ds-service-tab, .ds-exec-step")) {
        currentLabel = "Explore";
        hovering = true;
      } else if (target.closest("video")) {
        currentLabel = "Play";
        hovering = true;
      } else if (target.closest(INTERACTIVE_SELECTOR)) {
        currentLabel = "";
        hovering = true;
      } else {
        currentLabel = "";
        hovering = false;
      }

      // Bounded magnetic pull on primary buttons, nav links, and gallery controls
      const magnet = target.closest<HTMLElement>(
        ".button, .nav-links a, .ds-social-btn, .arrows button, .ds-h-arrow",
      );
      if (magnet !== activeMagnet) {
        clearMagnet();
        activeMagnet = magnet;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const dx = e.clientX - mx;
      const dy = e.clientY - my;
      mx = e.clientX;
      my = e.clientY;
      vx = visible ? dx : 0;
      vy = visible ? dy : 0;
      visible = true;

      detectContext(e.target);

      const speed = Math.hypot(vx, vy);
      if (speed > 2.2 && !textMode) {
        trail.push({ x: mx, y: my, life: 1, vx, vy });
        if (trail.length > 22) trail.shift();
      }

      if (activeMagnet) {
        const rect = activeMagnet.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        const pullX = Math.max(-7, Math.min(7, relX * 6));
        const pullY = Math.max(-5, Math.min(5, relY * 4.5));
        activeMagnet.style.transform = `translate3d(${pullX.toFixed(2)}px, ${pullY.toFixed(2)}px, 0)`;
      }
    };

    const onLeave = () => {
      visible = false;
      clearMagnet();
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      if (ringRef.current) ringRef.current.dataset.pressed = "true";
      if (e.target instanceof Element && e.target.closest(INTERACTIVE_SELECTOR)) {
        const ripple = document.createElement("span");
        ripple.className = "cursor-click-ripple";
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);
        window.setTimeout(() => ripple.remove(), 520);
      }
    };

    const onUp = () => {
      if (ringRef.current) ringRef.current.dataset.pressed = "false";
    };

    let rafId = 0;
    const render = () => {
      // Smooth damped follow for the outer metallic ring
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;

      const ddx = mx - rx;
      const ddy = my - ry;
      const dist = Math.hypot(ddx, ddy);
      const angle = Math.atan2(ddy, ddx);
      const stretch = currentLabel ? 0 : Math.min(0.28, dist * 0.008);
      const scaleX = 1 + stretch;
      const scaleY = 1 - stretch * 0.55;

      const dot = dotRef.current;
      const ring = ringRef.current;
      const label = labelRef.current;

      if (dot) {
        dot.style.opacity = visible && !textMode && !currentLabel ? "1" : "0";
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
      if (ring) {
        const sizeScale = currentLabel ? 1.95 : hovering ? 1.4 : 1;
        ring.style.opacity = visible && !textMode ? "1" : "0";
        ring.dataset.hover = hovering ? "true" : "false";
        ring.dataset.labeled = currentLabel ? "true" : "false";
        ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%) rotate(${angle}rad) scale(${(scaleX * sizeScale).toFixed(3)}, ${(scaleY * sizeScale).toFixed(3)})`;
      }
      if (label) {
        label.textContent = currentLabel;
        label.style.opacity = visible && !textMode && currentLabel ? "1" : "0";
        label.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }

      // Draw short, elegant royal-blue / neon-blue / gold ribbon trail
      if (ctx && canvas) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= 0.055;
          if (trail[i].life <= 0) trail.splice(i, 1);
        }
        if (trail.length > 1) {
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const frac = i / trail.length;
            const alpha = p1.life * frac * 0.48;
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.lineWidth = Math.max(0.8, frac * 3.2);
            ctx.lineCap = "round";
            ctx.strokeStyle =
              i % 3 === 0
                ? `rgba(212, 175, 55, ${alpha})`
                : i % 2 === 0
                  ? `rgba(0, 191, 255, ${alpha})`
                  : `rgba(65, 105, 225, ${alpha})`;
            ctx.stroke();
          }
        }
      }

      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    return () => {
      root.classList.remove("has-premium-cursor");
      clearMagnet();
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div className="premium-cursor-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="cursor-trail-canvas" />
      <div ref={ringRef} className="cursor-ring" data-hover="false" data-labeled="false" data-pressed="false" />
      <div ref={dotRef} className="cursor-dot" />
      <span ref={labelRef} className="cursor-label" />
    </div>
  );
}
