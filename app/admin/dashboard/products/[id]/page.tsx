import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function EditProductPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();

  const [{ data: product }, { data: categories }, { data: collections }] =
    await Promise.all([
      supabase
        .from("products")
        .select(
          "*, product_categories(categories(*)), product_collections(collections(*))"
        )
        .eq("id", params.id)
        .single(),
      supabase.from("categories").select("*").order("sort_order"),
      supabase.from("collections").select("*").order("sort_order"),
    ]);

  if (!product) notFound();

  const flattened = {
    ...product,
    categories: (product.product_categories ?? []).map((pc: any) => pc.categories),
    collections: (product.product_collections ?? []).map(
      (pc: any) => pc.collections
    ),
  };

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Edit Product</h1>
      <div className="mt-6">
        <ProductForm
          product={flattened}
          categories={categories ?? []}
          collections={collections ?? []}
        />
      </div>
    </div>
  );
}
