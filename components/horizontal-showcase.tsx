"use client";

import { useRef, useState, type PointerEvent } from "react";
import { ArrowLeft, ArrowRight, Eye } from "lucide-react";

export type ShowcaseItem = {
  id: string;
  title: string;
  location: string;
  category: string;
  image: string;
  alt: string;
  caption: string;
};

export function HorizontalShowcase({
  items,
  onSelect,
}: {
  items: ShowcaseItem[];
  onSelect: (item: ShowcaseItem) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });
  const [progress, setProgress] = useState(0);

  const updateProgress = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setProgress(Math.min(1, Math.max(0, el.scrollLeft / max)));
  };

  const scrollByCard = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 390, behavior: "smooth" });
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !trackRef.current) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: trackRef.current.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || !trackRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 6) dragRef.current.moved = true;
    trackRef.current.scrollLeft = dragRef.current.scrollLeft - dx * 1.15;
  };

  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="ds-h-showcase">
      <div className="ds-h-controls">
        <div className="ds-h-rail" aria-hidden="true">
          <div className="ds-h-rail-fill" style={{ width: `${Math.max(18, progress * 100)}%` }} />
        </div>
        <div className="ds-h-arrows">
          <button type="button" className="ds-h-arrow" aria-label="Scroll showcases left" onClick={() => scrollByCard(-1)}>
            <ArrowLeft size={18} />
          </button>
          <button type="button" className="ds-h-arrow" aria-label="Scroll showcases right" onClick={() => scrollByCard(1)}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="ds-h-track"
        data-cursor="Drag"
        onScroll={updateProgress}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className="ds-h-card"
            data-cursor="View"
            onClick={() => {
              if (!dragRef.current.moved) onSelect(item);
            }}
          >
            <div className="ds-h-card-media">
              <img src={item.image} alt={item.alt} draggable={false} loading="lazy" />
              <span className="ds-h-index">{String(idx + 1).padStart(2, "0")}</span>
              <span className="ds-h-view-badge"><Eye size={14} /> View</span>
            </div>
            <div className="ds-h-card-meta">
              <span className="ds-campaign-cat">{item.category} · {item.location}</span>
              <h3>{item.title}</h3>
              <p>{item.caption}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
