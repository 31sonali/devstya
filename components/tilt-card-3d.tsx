"use client";

import { useRef, type ReactNode, type PointerEvent, type CSSProperties } from "react";

interface TiltCard3DProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  glare?: boolean;
  style?: CSSProperties;
}

export function TiltCard3D({
  children,
  className = "",
  intensity = 10,
  glare = true,
  style,
}: TiltCard3DProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * intensity;
    const ry = (px - 0.5) * intensity;
    ref.current.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    ref.current.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    ref.current.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
    ref.current.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    ref.current.style.setProperty("--glare", "1");
  };

  const handleLeave = () => {
    if (!ref.current) return;
    ref.current.style.setProperty("--rx", "0deg");
    ref.current.style.setProperty("--ry", "0deg");
    ref.current.style.setProperty("--glare", "0");
  };

  return (
    <div
      ref={ref}
      className={`tilt-3d ${className}`}
      style={style}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className="tilt-3d-inner">{children}</div>
      {glare && <div className="tilt-3d-glare" aria-hidden="true" />}
    </div>
  );
}
