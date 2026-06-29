"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TideOverlay } from "./TideOverlay";

/**
 * Wraps the app body. On every pathname change, briefly shows the tide
 * overlay so the outgoing page is covered before the incoming page's
 * content is visible underneath. This is a "fake" transition (Next.js
 * has already swapped the route by the time we detect the change) but
 * timed so the cover is up before the swap is visually noticeable —
 * the new page renders behind the wave, not after it.
 */
export function PageTransitions({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isTransitioning, setIsTransitioning] = useState(false);
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      setIsTransitioning(true);
      const timer = setTimeout(() => setIsTransitioning(false), 550);
      return () => clearTimeout(timer);
    }
  }, [pathname]);

  return (
    <>
      <TideOverlay isVisible={isTransitioning} />
      {children}
    </>
  );
}
