import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function DashboardOverview() {
  const supabase = createClient();

  const [
    { count: totalProducts },
    { count: soldOut },
    { count: lowStock },
    { count: inquiries },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true)
      .eq("stock_status", "sold_out"),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("is_active", true)
      .eq("stock_status", "low_stock"),
    supabase.from("whatsapp_inquiries").select("*", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Active Products", value: totalProducts ?? 0 },
    { label: "Low Stock", value: lowStock ?? 0 },
    { label: "Sold Out", value: soldOut ?? 0 },
    { label: "WhatsApp Inquiries", value: inquiries ?? 0 },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Overview</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-line bg-surface-raised p-5"
          >
            <p className="font-display text-3xl text-ink">{stat.value}</p>
            <p className="mt-1 text-xs uppercase tracking-wide text-ink-muted">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/admin/dashboard/products/new"
          className="rounded-full bg-ink px-5 py-2.5 text-sm text-surface"
        >
          + Add Product
        </Link>
        <Link
          href="/admin/dashboard/import"
          className="rounded-full border border-line px-5 py-2.5 text-sm text-ink"
        >
          Import from Excel
        </Link>
      </div>
    </div>
  );
}
