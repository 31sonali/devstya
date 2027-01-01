"use client";

import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { AnimatePresence, motion } from "motion/react";

export function WorldPreloader({ ready }: { ready: boolean }) {
  const { progress, active } = useProgress();
  const [visible, setVisible] = useState(true);
  const displayProgress = ready && !active ? 100 : Math.min(99, Math.round(progress));

  useEffect(() => {
    if (!ready || active) return;
    const id = window.setTimeout(() => setVisible(false), 380);
    return () => window.clearTimeout(id);
  }, [ready, active]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="world-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }}
          role="status"
          aria-live="polite"
          aria-label="Loading Dev Satya 3D experience"
        >
          <div className="preloader-inner">
            <motion.div
              className="preloader-mark"
              initial={{ scale: 0.88, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src="/monogram.webp" alt="Dev Satya Events" />
            </motion.div>
            <p className="preloader-brand">DEV SATYA</p>
            <p className="preloader-sub">EVENTS &amp; MANPOWER</p>
            <div className="preloader-bar" aria-hidden="true">
              <div className="preloader-fill" style={{ width: `${displayProgress}%` }} />
            </div>
            <p className="preloader-pct">{displayProgress}%</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
