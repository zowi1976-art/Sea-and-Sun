import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function AdminProductsPage() {
  const supabase = createClient();
  const { data: products } = await supabase
    .from("products")
    .select("id, name, sku, price, quantity_available, stock_status, is_active, images")
    .order("updated_at", { ascending: false });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl text-ink">Products</h1>
        <Link
          href="/admin/dashboard/products/new"
          className="rounded-full bg-ink px-5 py-2.5 text-sm text-surface"
        >
          + Add Product
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface-raised text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {(products ?? []).map((p) => (
              <tr key={p.id} className="border-t border-line">
                <td className="flex items-center gap-3 px-4 py-3 text-ink">
                  {p.images?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.images[0]}
                      alt=""
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                  )}
                  {p.name}
                </td>
                <td className="px-4 py-3 text-ink-muted">{p.sku ?? "—"}</td>
                <td className="px-4 py-3 text-ink">${p.price}</td>
                <td className="px-4 py-3 text-ink">{p.quantity_available}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      p.stock_status === "sold_out"
                        ? "bg-ink text-surface"
                        : p.stock_status === "low_stock"
                        ? "bg-accent/20 text-accent"
                        : "bg-surface-raised text-ink-muted"
                    }`}
                  >
                    {p.stock_status.replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/dashboard/products/${p.id}`}
                    className="text-xs text-gold hover:underline"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
