"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "seaandsun-recently-viewed";
const MAX_ITEMS = 12;

function readStorage(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function useRecentlyViewed() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    setIds(readStorage());
  }, []);

  const recordView = useCallback((productId: string) => {
    const current = readStorage().filter((id) => id !== productId);
    const next = [productId, ...current].slice(0, MAX_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setIds(next);
  }, []);

  return { ids, recordView };
}
