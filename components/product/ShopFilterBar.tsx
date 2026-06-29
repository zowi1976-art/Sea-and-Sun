"use client";

import { useRouter, usePathname } from "next/navigation";
import type { Category } from "@/types";

interface Props {
  categories: Category[];
  currentParams: Record<string, string | undefined>;
}

export function ShopFilterBar({ categories, currentParams }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  function updateParam(key: string, value: string | null) {
    const params = new URLSearchParams(
      Object.entries(currentParams).filter(([, v]) => v) as [string, string][]
    );
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => updateParam("category", null)}
          className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-wide transition-colors ${
            !currentParams.category
              ? "border-ink bg-ink text-surface"
              : "border-line text-ink-muted hover:border-gold"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => updateParam("category", cat.slug)}
            className={`rounded-full border px-4 py-1.5 text-xs uppercase tracking-wide transition-colors ${
              currentParams.category === cat.slug
                ? "border-ink bg-ink text-surface"
                : "border-line text-ink-muted hover:border-gold"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <select
        value={currentParams.sort ?? "newest"}
        onChange={(e) => updateParam("sort", e.target.value)}
        className="rounded-full border border-line bg-surface px-4 py-1.5 text-xs uppercase tracking-wide text-ink outline-none"
      >
        <option value="newest">Newest</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
        <option value="best_selling">Best Selling</option>
      </select>
    </div>
  );
}
