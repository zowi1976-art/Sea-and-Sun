"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppOrderLink } from "@/lib/utils/whatsapp";
import { createClient } from "@/lib/supabase/client";
import type { StockStatus } from "@/types";

interface Props {
  productId: string;
  name: string;
  price: number;
  salePrice?: number | null;
  slug: string;
  stockStatus: StockStatus;
}

export function WhatsAppOrderButton({
  productId,
  name,
  price,
  salePrice,
  slug,
  stockStatus,
}: Props) {
  const isSoldOut = stockStatus === "sold_out";

  async function handleClick() {
    const siteUrl = window.location.origin;
    const link = buildWhatsAppOrderLink(
      { name, price, salePrice, slug },
      siteUrl
    );

    // Fire-and-forget logging — never block or fail the actual
    // checkout intent if analytics writes hiccup.
    try {
      const supabase = createClient();
      await Promise.all([
        supabase
          .from("whatsapp_inquiries")
          .insert({
            product_id: productId,
            product_name_snapshot: name,
            price_snapshot: salePrice ?? price,
          }),
        supabase
          .from("analytics_events")
          .insert({ product_id: productId, event_type: "purchase_click" }),
      ]);
    } catch {
      // Logging failure should never prevent the customer from ordering.
    }

    window.open(link, "_blank", "noopener,noreferrer");
  }

  if (isSoldOut) {
    return (
      <button
        type="button"
        disabled
        className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-line py-4 font-display text-sm uppercase tracking-widest text-ink-muted"
      >
        Sold Out
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-4 font-display text-sm uppercase tracking-widest text-white shadow-lg transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
    >
      <MessageCircle className="h-5 w-5" />
      Order via WhatsApp
    </button>
  );
}
