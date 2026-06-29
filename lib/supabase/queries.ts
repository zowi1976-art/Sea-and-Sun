import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/types";

const PRODUCT_SELECT = `
  *,
  product_categories ( categories ( id, name, slug, sort_order ) ),
  product_collections ( collections ( id, name, slug, description, is_gothic, hero_image_url, sort_order ) )
`;

// Supabase nests joined rows under the junction-table alias; flatten
// that into the simpler categories[]/collections[] shape components expect.
function flattenProduct(row: any): Product {
  return {
    ...row,
    categories: (row.product_categories ?? []).map((pc: any) => pc.categories),
    collections: (row.product_collections ?? []).map(
      (pc: any) => pc.collections
    ),
  };
}

export async function getBestSellers(limit = 8): Promise<Product[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("is_best_seller", true)
    .order("purchase_click_count", { ascending: false })
    .limit(limit);
  return (data ?? []).map(flattenProduct);
}

export async function getNewArrivals(limit = 8): Promise<Product[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("is_new_arrival", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map(flattenProduct);
}

export async function getFeatured(limit = 8): Promise<Product[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("is_featured", true)
    .limit(limit);
  return (data ?? []).map(flattenProduct);
}

export async function getLowStock(limit = 8): Promise<Product[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("stock_status", "low_stock")
    .limit(limit);
  return (data ?? []).map(flattenProduct);
}

export async function getGothicProducts(limit = 12): Promise<Product[]> {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("is_gothic", true)
    .limit(limit);
  return (data ?? []).map(flattenProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = createClient();
  const { data } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  return data ? flattenProduct(data) : null;
}

export async function getRelatedProducts(
  product: Product,
  limit = 4
): Promise<Product[]> {
  const supabase = createClient();
  const categoryIds = (product.categories ?? []).map((c) => c.id);
  if (categoryIds.length === 0) return [];

  const { data } = await supabase
    .from("products")
    .select(PRODUCT_SELECT + ", product_categories!inner(category_id)")
    .eq("is_active", true)
    .neq("id", product.id)
    .in("product_categories.category_id", categoryIds)
    .limit(limit);

  return (data ?? []).map(flattenProduct);
}

export async function getActiveBanners() {
  const supabase = createClient();
  const { data } = await supabase
    .from("banners")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getActiveAnnouncements() {
  const supabase = createClient();
  const { data } = await supabase
    .from("announcements")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getCategories() {
  const supabase = createClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getCollections() {
  const supabase = createClient();
  const { data } = await supabase
    .from("collections")
    .select("*")
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getCollectionBySlug(slug: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from("collections")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  return data;
}

interface ShopFilters {
  gender?: string;
  categorySlug?: string;
  collectionSlug?: string;
  gothicOnly?: boolean;
  sort?: "newest" | "price_asc" | "price_desc" | "best_selling";
}

export async function getShopProducts(filters: ShopFilters): Promise<Product[]> {
  const supabase = createClient();
  let query = supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true);

  if (filters.gender) query = query.eq("gender", filters.gender);
  if (filters.gothicOnly !== undefined)
    query = query.eq("is_gothic", filters.gothicOnly);

  switch (filters.sort) {
    case "price_asc":
      query = query.order("price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false });
      break;
    case "best_selling":
      query = query.order("purchase_click_count", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  const { data } = await query;
  let products = (data ?? []).map(flattenProduct);

  // Category/collection slug filters applied client-side post-join since
  // they live behind a many-to-many junction — simplest correct approach
  // given expected catalog sizes for a boutique jewelry store.
  if (filters.categorySlug) {
    products = products.filter((p) =>
      p.categories?.some((c) => c.slug === filters.categorySlug)
    );
  }
  if (filters.collectionSlug) {
    products = products.filter((p) =>
      p.collections?.some((c) => c.slug === filters.collectionSlug)
    );
  }

  return products;
}
