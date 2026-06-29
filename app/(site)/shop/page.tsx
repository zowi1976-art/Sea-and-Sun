import { getShopProducts, getCategories } from "@/lib/supabase/queries";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopFilterBar } from "@/components/product/ShopFilterBar";
import type { Product } from "@/types";

interface ShopPageProps {
  searchParams: {
    gender?: string;
    category?: string;
    collection?: string;
    filter?: string; // 'new' | 'best-sellers' | 'limited'
    sort?: string;
  };
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const categories = await getCategories();

  let products = await getShopProducts({
    gender: searchParams.gender,
    categorySlug: searchParams.category,
    collectionSlug: searchParams.collection,
    sort: searchParams.sort as
      | "newest"
      | "price_asc"
      | "price_desc"
      | "best_selling"
      | undefined,
  });

  if (searchParams.filter === "new") {
    products = products.filter((p) => p.is_new_arrival);
  } else if (searchParams.filter === "best-sellers") {
    products = products.filter((p) => p.is_best_seller);
  } else if (searchParams.filter === "limited") {
    products = products.filter((p) => p.stock_status === "low_stock");
  }

  const title = searchParams.gender
    ? searchParams.gender === "women"
      ? "Women's Jewelry"
      : "Men's Jewelry"
    : "Shop All";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 md:px-8">
      <h1 className="font-display text-3xl text-ink">{title}</h1>

      <ShopFilterBar categories={categories} currentParams={searchParams} />

      {products.length === 0 ? (
        <p className="mt-16 text-center text-ink-muted">
          No pieces match these filters yet. Try clearing a filter.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          {products.map((product: Product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
