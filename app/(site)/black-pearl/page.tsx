import { getGothicProducts, getCollections } from "@/lib/supabase/queries";
import { ProductCard } from "@/components/product/ProductCard";
import { BlackPearlEntry } from "@/components/home/BlackPearlEntry";
import { CollectionSpotlight } from "@/components/home/CollectionSpotlight";

export const metadata = {
  title: "Black Pearl Collection",
  description:
    "Dark luxury. Black pearls, silver accents, and Victorian elegance — the gothic world of Sea & Sun.",
};

export default async function BlackPearlPage() {
  const [products, collections] = await Promise.all([
    getGothicProducts(16),
    getCollections(),
  ]);

  const gothicCollections = collections.filter((c) => c.is_gothic);

  return (
    <>
      {/* Client component: switches data-universe to "black-pearl" while
          mounted, and restores the previous universe on unmount/navigation
          away — so entering this page is what triggers the transformation
          described in the spec, without permanently locking other pages
          into the dark theme. */}
      <BlackPearlEntry />

      <div className="px-4 py-16 text-center md:px-8">
        <span className="text-xs uppercase tracking-widest2 text-accent">
          Enter the
        </span>
        <h1 className="font-display mt-2 text-4xl uppercase tracking-wide text-ink md:text-6xl">
          Black Pearl
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm text-ink-muted">
          Dark luxury, Victorian elegance, and gothic glamour — jewelry for
          the night tide.
        </p>
      </div>

      {gothicCollections.map((collection, i) => (
        <CollectionSpotlight
          key={collection.id}
          collection={collection}
          reverse={i % 2 === 1}
        />
      ))}

      <section className="mx-auto max-w-7xl px-4 py-14 md:px-8">
        <h2 className="font-display mb-8 text-2xl text-ink md:text-3xl">
          The Full Collection
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </>
  );
}
