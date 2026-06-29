"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Universe = "sea-and-sun" | "black-pearl";

interface UniverseContextValue {
  universe: Universe;
  setUniverse: (u: Universe) => void;
  toggleUniverse: () => void;
}

const UniverseContext = createContext<UniverseContextValue | null>(null);

const STORAGE_KEY = "seaandsun-universe";

export function UniverseProvider({ children }: { children: React.ReactNode }) {
  const [universe, setUniverseState] = useState<Universe>("sea-and-sun");

  // Hydrate from localStorage once on mount (not SSR'd — avoids hydration
  // mismatch since the "remembered" universe is a per-visitor preference,
  // not page content).
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Universe | null;
    if (stored === "sea-and-sun" || stored === "black-pearl") {
      setUniverseState(stored);
      document.documentElement.setAttribute("data-universe", stored);
    }
  }, []);

  const setUniverse = useCallback((u: Universe) => {
    setUniverseState(u);
    document.documentElement.setAttribute("data-universe", u);
    window.localStorage.setItem(STORAGE_KEY, u);
  }, []);

  const toggleUniverse = useCallback(() => {
    setUniverse(universe === "sea-and-sun" ? "black-pearl" : "sea-and-sun");
  }, [universe, setUniverse]);

  return (
    <UniverseContext.Provider value={{ universe, setUniverse, toggleUniverse }}>
      {children}
    </UniverseContext.Provider>
  );
}

export function useUniverse() {
  const ctx = useContext(UniverseContext);
  if (!ctx) {
    throw new Error("useUniverse must be used within a UniverseProvider");
  }
  return ctx;
}
