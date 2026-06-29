import { createClient } from "@/lib/supabase/server";

async function getTopProducts(
  supabase: ReturnType<typeof createClient>,
  column: "view_count" | "favorite_count" | "purchase_click_count"
) {
  const { data } = await supabase
    .from("products")
    .select(`id, name, images, ${column}`)
    .eq("is_active", true)
    .order(column, { ascending: false })
    .limit(5);
  return data ?? [];
}

export default async function AdminAnalyticsPage() {
  const supabase = createClient();

  const [mostViewed, mostFavorited, mostPurchased] = await Promise.all([
    getTopProducts(supabase, "view_count"),
    getTopProducts(supabase, "favorite_count"),
    getTopProducts(supabase, "purchase_click_count"),
  ]);

  const sections = [
    { title: "Most Viewed", data: mostViewed, key: "view_count" as const },
    {
      title: "Most Favorited",
      data: mostFavorited,
      key: "favorite_count" as const,
    },
    {
      title: "Most Purchased (WhatsApp clicks)",
      data: mostPurchased,
      key: "purchase_click_count" as const,
    },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Analytics</h1>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {sections.map((section) => (
          <div
            key={section.title}
            className="rounded-xl border border-line bg-surface-raised p-5"
          >
            <h2 className="font-display text-lg text-ink">{section.title}</h2>
            <ol className="mt-4 space-y-3">
              {section.data.length === 0 && (
                <p className="text-sm text-ink-muted">No data yet.</p>
              )}
              {section.data.map((p: any, i: number) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="text-xs text-ink-muted">{i + 1}.</span>
                  {p.images?.[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.images[0]}
                      alt=""
                      className="h-8 w-8 rounded-md object-cover"
                    />
                  )}
                  <span className="flex-1 text-sm text-ink">{p.name}</span>
                  <span className="text-sm font-medium text-gold">
                    {p[section.key]}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
}
