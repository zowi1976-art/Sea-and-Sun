import { createClient } from "@/lib/supabase/server";
import { AnnouncementManager } from "@/components/admin/AnnouncementManager";

export default async function AdminAnnouncementsPage() {
  const supabase = createClient();
  const { data: announcements } = await supabase
    .from("announcements")
    .select("*")
    .order("sort_order");

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Announcement Bar</h1>
      <p className="mt-2 text-sm text-ink-muted">
        These messages rotate automatically above the navigation menu.
      </p>
      <div className="mt-6">
        <AnnouncementManager initial={announcements ?? []} />
      </div>
    </div>
  );
}
