import { createClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  const supabase = createClient();
  const [{ data: categories }, { data: collections }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order"),
    supabase.from("collections").select("*").order("sort_order"),
  ]);

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Add Product</h1>
      <div className="mt-6">
        <ProductForm categories={categories ?? []} collections={collections ?? []} />
      </div>
    </div>
  );
}
