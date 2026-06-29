import Image from "next/image";
import Link from "next/link";
import type { Collection } from "@/types";

export function CollectionSpotlight({
  collection,
  reverse = false,
}: {
  collection: Collection;
  reverse?: boolean;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
      <div
        className={`grid items-center gap-8 md:grid-cols-2 md:gap-14 ${
          reverse ? "md:[&>*:first-child]:order-2" : ""
        }`}
      >
        <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-surface-raised">
          {collection.hero_image_url ? (
            <Image
              src={collection.hero_image_url}
              alt={collection.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-display text-ink-muted">
              {collection.name}
            </div>
          )}
        </div>

        <div>
          {collection.is_gothic && (
            <span className="mb-3 inline-block text-xs uppercase tracking-widest2 text-accent">
              Black Pearl Universe
            </span>
          )}
          <h2 className="font-display text-3xl text-ink md:text-4xl">
            {collection.name}
          </h2>
          {collection.description && (
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
              {collection.description}
            </p>
          )}
          <Link
            href={`/collections/${collection.slug}`}
            className="mt-6 inline-block rounded-full border border-gold px-7 py-3 font-display text-sm uppercase tracking-widest text-ink transition-colors hover:bg-gold hover:text-surface"
          >
            Explore the Collection
          </Link>
        </div>
      </div>
    </section>
  );
}
