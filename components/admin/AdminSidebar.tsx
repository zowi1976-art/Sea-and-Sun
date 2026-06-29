"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Sheet,
  Image as ImageIcon,
  Megaphone,
  BarChart3,
  LogOut,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { StaffProfile } from "@/types";

const LINKS = [
  { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/admin/dashboard/products", icon: Package },
  { label: "Excel Import", href: "/admin/dashboard/import", icon: Sheet },
  { label: "Banners", href: "/admin/dashboard/banners", icon: ImageIcon },
  {
    label: "Announcements",
    href: "/admin/dashboard/announcements",
    icon: Megaphone,
  },
  { label: "Analytics", href: "/admin/dashboard/analytics", icon: BarChart3 },
];

export function AdminSidebar({ profile }: { profile: StaffProfile }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="flex w-64 flex-shrink-0 flex-col border-r border-line px-5 py-8">
      <Link href="/admin/dashboard" className="font-display text-lg uppercase tracking-widest2 text-ink">
        Sea &amp; Sun
      </Link>
      <p className="mt-1 text-xs text-ink-muted">{profile.email}</p>

      <nav className="mt-8 flex-1 space-y-1">
        {LINKS.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                isActive
                  ? "bg-surface-raised text-ink"
                  : "text-ink-muted hover:bg-surface-raised hover:text-ink"
              }`}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={handleSignOut}
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </aside>
  );
}
