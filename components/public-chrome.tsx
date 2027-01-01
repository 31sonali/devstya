"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Renders public website chrome (3D canvas, custom cursor, public header/AI
 * concierge, route loader, footer, mobile dock) ONLY on non-/admin routes so
 * the /admin workspace stays completely clean, fast, and isolated.
 */
export function PublicChromeOnly({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <>{children}</>;
}
