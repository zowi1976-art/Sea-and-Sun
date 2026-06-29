import { createClient } from "@/lib/supabase/server";
import { BannerManager } from "@/components/admin/BannerManager";

export default async function AdminBannersPage() {
  const supabase = createClient();
  const { data: banners } = await supabase
    .from("banners")
    .select("*")
    .order("sort_order");

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Homepage Banners</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Manage the hero slider shown at the top of your homepage.
      </p>
      <div className="mt-6">
        <BannerManager initialBanners={banners ?? []} />
      </div>
    </div>
  );
}
