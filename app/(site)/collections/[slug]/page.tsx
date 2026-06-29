import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { getCollectionBySlug, getShopProducts } from "@/lib/supabase/queries";
import { ProductCard } from "@/components/product/ProductCard";
import { BlackPearlEntry } from "@/components/home/BlackPearlEntry";

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const collection = await getCollectionBySlug(params.slug);
  if (!collection) return {};
  return {
    title: collection.name,
    description:
      collection.description ??
      `Shop the ${collection.name} at Sea & Sun.`,
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: { slug: string };
}) {
  const collection = await getCollectionBySlug(params.slug);
  if (!collection) notFound();

  const products = await getShopProducts({ collectionSlug: params.slug });

  return (
    <>
      {/* Entering a gothic collection transforms the whole site into the
          Black Pearl universe for as long as the visitor stays on this
          page, matching the behavior of the dedicated /black-pearl route. */}
      {collection.is_gothic && <BlackPearlEntry />}

      <div className="relative flex h-[50vh] min-h-[340px] items-end overflow-hidden">
        {collection.hero_image_url ? (
          <Image
            src={collection.hero_image_url}
            alt={collection.name}
            fill
            priority
            className="object-cover"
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
              "linear-gradient(180deg, transparent 30%, rgba(13,15,18,0.7) 100%)",
          }}
        />
        <div className="relative px-4 pb-10 md:px-8">
          {collection.is_gothic && (
            <span className="mb-2 inline-block text-xs uppercase tracking-widest2 text-accent">
              Black Pearl Universe
            </span>
          )}
          <h1 className="font-display text-4xl text-white md:text-5xl">
            {collection.name}
          </h1>
          {collection.description && (
            <p className="mt-2 max-w-md text-sm text-white/85">
              {collection.description}
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        {products.length === 0 ? (
          <p className="text-center text-ink-muted">
            New pieces for this collection are on the way. Check back soon.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
