"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const STORAGE_KEY = "seaandsun-wishlist";

function readStorage(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeStorage(ids: string[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  // Notify other hook instances in the same tab (storage event only
  // fires across tabs, not within the same document).
  window.dispatchEvent(new CustomEvent("wishlist-changed"));
}

export function useWishlist() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    setIds(readStorage());
    const handler = () => setIds(readStorage());
    window.addEventListener("wishlist-changed", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("wishlist-changed", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const isSaved = useCallback((id: string) => ids.includes(id), [ids]);

  const toggle = useCallback((id: string) => {
    const current = readStorage();
    const wasSaved = current.includes(id);
    const next = wasSaved ? current.filter((i) => i !== id) : [...current, id];
    writeStorage(next);
    setIds(next);

    // Best-effort analytics — never blocks the UI toggle itself.
    try {
      const supabase = createClient();
      supabase.rpc("increment_product_favorite_count", {
        p_product_id: id,
        p_delta: wasSaved ? -1 : 1,
      });
      if (!wasSaved) {
        supabase
          .from("analytics_events")
          .insert({ product_id: id, event_type: "favorite" });
      }
    } catch {
      // ignore
    }
  }, []);

  return { ids, count: ids.length, isSaved, toggle };
}
