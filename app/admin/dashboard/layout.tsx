import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: profile } = await supabase
    .from("staff_profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    // Authenticated with Supabase Auth but not registered as staff —
    // an owner must add them to staff_profiles first.
    redirect("/admin/login?error=not_staff");
  }

  return (
    <div className="flex min-h-screen bg-surface">
      <AdminSidebar profile={profile} />
      <main className="flex-1 px-6 py-10 md:px-10">{children}</main>
    </div>
  );
}
