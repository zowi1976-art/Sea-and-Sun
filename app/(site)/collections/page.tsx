import Link from "next/link";
import Image from "next/image";
import { getCollections } from "@/lib/supabase/queries";

export const metadata = {
  title: "Collections",
  description:
    "Explore every Sea & Sun collection — from sun-drenched summer pieces to the dark luxury of the Black Pearl world.",
};

export default async function CollectionsIndexPage() {
  const collections = await getCollections();

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 md:px-8">
      <h1 className="font-display text-3xl text-ink md:text-4xl">
        Collections
      </h1>
      <p className="mt-3 max-w-md text-sm text-ink-muted">
        Each collection tells a different chapter of the Sea &amp; Sun world —
        from golden Mediterranean summers to the dark luxury of the Black
        Pearl.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {collections.map((collection) => (
          <Link
            key={collection.id}
            href={`/collections/${collection.slug}`}
            className="group relative flex aspect-[4/3] flex-col items-start justify-end overflow-hidden rounded-2xl bg-surface-raised p-6"
          >
            {collection.hero_image_url ? (
              <Image
                src={collection.hero_image_url}
                alt={collection.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div
                className="absolute inset-0"
                style={{
                  background: collection.is_gothic
                    ? "linear-gradient(135deg, rgb(20 43 48), rgb(13 15 18))"
                    : "linear-gradient(135deg, rgb(232 220 200), rgb(200 168 98 / 0.4))",
                }}
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, transparent 40%, rgba(13,15,18,0.65) 100%)",
              }}
            />
            <div className="relative">
              {collection.is_gothic && (
                <span className="mb-2 inline-block text-xs uppercase tracking-widest2 text-accent">
                  Black Pearl Universe
                </span>
              )}
              <h2 className="font-display text-2xl text-white">
                {collection.name}
              </h2>
              {collection.description && (
                <p className="mt-1 max-w-xs text-sm text-white/80">
                  {collection.description}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
