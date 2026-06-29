"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlist } from "@/lib/hooks/useWishlist";
import type { Product } from "@/types";

function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

function urgencyLabel(product: Product): string | null {
  if (product.stock_status === "sold_out") return null;
  if (product.quantity_available === 1) return "Only 1 left";
  if (product.quantity_available === 2) return "Only 2 left";
  if (product.stock_status === "low_stock") return "Limited Stock";
  return null;
}

export function ProductCard({ product }: { product: Product }) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(product.id);
  const urgency = urgencyLabel(product);
  const isSoldOut = product.stock_status === "sold_out";
  const effectivePrice = product.sale_price ?? product.price;

  return (
    <Link href={`/product/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-raised">
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className={`object-cover transition-transform duration-700 group-hover:scale-105 ${
              isSoldOut ? "opacity-50 grayscale" : ""
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-muted">
            <span className="font-display text-sm">SEA &amp; SUN</span>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggle(product.id);
          }}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-surface/80 backdrop-blur-sm transition-transform hover:scale-110"
        >
          <Heart
            className={`h-4 w-4 ${
              saved ? "fill-accent text-accent" : "text-ink"
            }`}
          />
        </button>

        {isSoldOut && (
          <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-[10px] uppercase tracking-wide text-surface">
            Sold Out
          </span>
        )}
        {!isSoldOut && urgency && (
          <span className="absolute left-3 top-3 rounded-full bg-accent px-3 py-1 text-[10px] uppercase tracking-wide text-white">
            {urgency}
          </span>
        )}
      </div>

      <div className="mt-3 space-y-1">
        <h3 className="font-body text-sm text-ink">{product.name}</h3>
        <div className="flex items-center gap-2">
          <span className="font-display text-base text-ink">
            {formatPrice(effectivePrice)}
          </span>
          {product.sale_price && (
            <span className="text-xs text-ink-muted line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
