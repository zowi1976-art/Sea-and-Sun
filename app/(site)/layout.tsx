import { AnnouncementBar } from "@/components/home/AnnouncementBar";
import { Navbar } from "@/components/home/Navbar";
import { Footer } from "@/components/home/Footer";
import { getActiveAnnouncements } from "@/lib/supabase/queries";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const announcements = await getActiveAnnouncements();

  return (
    <>
      <AnnouncementBar announcements={announcements} />
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  );
}
