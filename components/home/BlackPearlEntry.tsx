"use client";

import { useEffect, useRef } from "react";
import { useUniverse } from "@/components/theme/UniverseProvider";

/**
 * Mounted only on /black-pearl. Forces the dark universe while the page
 * is active, and restores whatever the visitor had before on unmount —
 * so browsing into the gothic world transforms the whole site (per
 * spec) without permanently overriding a visitor's manual toggle choice
 * elsewhere on the site.
 */
export function BlackPearlEntry() {
  const { universe, setUniverse } = useUniverse();
  const previousUniverse = useRef(universe);

  useEffect(() => {
    previousUniverse.current = universe;
    setUniverse("black-pearl");

    return () => {
      setUniverse(previousUniverse.current);
    };
    // Intentionally run only on mount/unmount — we don't want this
    // effect re-running every time `universe` changes via the toggle
    // while already on this page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
