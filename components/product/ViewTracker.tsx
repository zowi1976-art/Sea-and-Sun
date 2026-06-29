"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRecentlyViewed } from "@/lib/hooks/useRecentlyViewed";

export function ViewTracker({ productId }: { productId: string }) {
  const { recordView } = useRecentlyViewed();

  useEffect(() => {
    recordView(productId);

    const supabase = createClient();
    supabase
      .from("analytics_events")
      .insert({ product_id: productId, event_type: "view" })
      .then(() => {});

    // Increment the denormalized view_count for fast sorting without
    // needing to aggregate analytics_events on every homepage load.
    supabase.rpc("increment_product_view_count", { p_product_id: productId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  return null;
}
