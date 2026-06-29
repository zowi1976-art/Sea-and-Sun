import { HeroSlider } from "@/components/home/HeroSlider";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { ProductSection } from "@/components/home/ProductSection";
import { CollectionSpotlight } from "@/components/home/CollectionSpotlight";
import { Newsletter } from "@/components/home/Newsletter";
import {
  getActiveBanners,
  getBestSellers,
  getNewArrivals,
  getLowStock,
  getCategories,
  getCollections,
} from "@/lib/supabase/queries";

export default async function HomePage() {
  const [banners, bestSellers, newArrivals, lowStock, categories, collections] =
    await Promise.all([
      getActiveBanners(),
      getBestSellers(8),
      getNewArrivals(8),
      getLowStock(8),
      getCategories(),
      getCollections(),
    ]);

  const summerCollection = collections.find((c) => c.slug === "summer-collection");
  const blackPearlCollection = collections.find(
    (c) => c.slug === "black-pearl-collection"
  );

  return (
    <>
      <HeroSlider banners={banners} />

      <CategoryGrid categories={categories} />

      <ProductSection
        title="Best Sellers"
        subtitle="The pieces everyone keeps coming back for"
        products={bestSellers}
        viewAllHref="/shop?filter=best-sellers"
      />

      {summerCollection && (
        <CollectionSpotlight collection={summerCollection} />
      )}

      <ProductSection
        title="New Arrivals"
        subtitle="Fresh from the studio"
        products={newArrivals}
        viewAllHref="/shop?filter=new"
      />

      <ProductSection
        title="Limited Stock"
        subtitle="Once these are gone, they're gone"
        products={lowStock}
        viewAllHref="/shop?filter=limited"
      />

      {blackPearlCollection && (
        <CollectionSpotlight collection={blackPearlCollection} reverse />
      )}

      <Newsletter />
    </>
  );
}
