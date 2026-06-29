import Link from "next/link";
import type { Category } from "@/types";

export function CategoryGrid({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
      <h2 className="font-display mb-8 text-2xl text-ink md:text-3xl">
        Shop by Category
      </h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/shop?category=${category.slug}`}
            className="group relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-surface-raised"
          >
            <div
              className="absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(circle at 50% 30%, rgb(var(--c-gold) / 0.25), transparent 70%)",
              }}
            />
            <span className="font-display relative text-lg uppercase tracking-wide text-ink transition-transform duration-500 group-hover:scale-110">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
