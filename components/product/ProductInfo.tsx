"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { WhatsAppOrderButton } from "./WhatsAppOrderButton";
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

export function ProductInfo({ product }: { product: Product }) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(product.id);
  const urgency = urgencyLabel(product);

  return (
    <div className="flex flex-col">
      {product.is_gothic && (
        <span className="mb-2 text-xs uppercase tracking-widest2 text-accent">
          Black Pearl Collection
        </span>
      )}

      <div className="flex items-start justify-between gap-4">
        <h1 className="font-display text-3xl text-ink md:text-4xl">
          {product.name}
        </h1>
        <button
          onClick={() => toggle(product.id)}
          aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
          className="mt-2 flex-shrink-0"
        >
          <Heart
            className={`h-6 w-6 ${
              saved ? "fill-accent text-accent" : "text-ink"
            }`}
          />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <span className="font-display text-2xl text-ink">
          {formatPrice(product.sale_price ?? product.price)}
        </span>
        {product.sale_price && (
          <span className="text-base text-ink-muted line-through">
            {formatPrice(product.price)}
          </span>
        )}
      </div>

      {urgency && (
        <p className="mt-2 text-sm font-medium text-accent">{urgency}</p>
      )}
      {product.stock_status === "sold_out" && (
        <p className="mt-2 text-sm font-medium text-ink-muted">Sold Out</p>
      )}

      {product.description && (
        <p className="mt-6 text-sm leading-relaxed text-ink-muted">
          {product.description}
        </p>
      )}

      <dl className="mt-6 space-y-2 border-t border-line pt-6 text-sm">
        {product.material && (
          <div className="flex justify-between">
            <dt className="text-ink-muted">Material</dt>
            <dd className="text-ink">{product.material}</dd>
          </div>
        )}
        {product.size && (
          <div className="flex justify-between">
            <dt className="text-ink-muted">Size</dt>
            <dd className="text-ink">{product.size}</dd>
          </div>
        )}
        {product.color && (
          <div className="flex justify-between">
            <dt className="text-ink-muted">Color</dt>
            <dd className="text-ink">{product.color}</dd>
          </div>
        )}
        {product.categories && product.categories.length > 0 && (
          <div className="flex justify-between">
            <dt className="text-ink-muted">Category</dt>
            <dd className="text-ink">
              {product.categories.map((c) => c.name).join(", ")}
            </dd>
          </div>
        )}
        {product.collections && product.collections.length > 0 && (
          <div className="flex justify-between">
            <dt className="text-ink-muted">Collection</dt>
            <dd className="text-ink">
              {product.collections.map((c) => c.name).join(", ")}
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-8">
        <WhatsAppOrderButton
          productId={product.id}
          name={product.name}
          price={product.price}
          salePrice={product.sale_price}
          slug={product.slug}
          stockStatus={product.stock_status}
        />
        <p className="mt-3 text-center text-xs text-ink-muted">
          Purchases are completed directly through WhatsApp.{" "}
          <Link href="/shipping" className="underline">
            Shipping details
          </Link>
        </p>
      </div>
    </div>
  );
}
