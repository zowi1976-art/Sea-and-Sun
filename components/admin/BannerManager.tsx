"use client";

import { useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ImageUploader } from "./ImageUploader";
import type { Banner } from "@/types";

const emptyBanner: Omit<Banner, "id"> = {
  title: "",
  subtitle: "",
  cta_label: "Shop Now",
  cta_href: "/shop",
  media_url: null,
  media_type: "image",
  badge_text: "",
  countdown_to: null,
  sort_order: 0,
  is_active: true,
};

export function BannerManager({ initialBanners }: { initialBanners: Banner[] }) {
  const [banners, setBanners] = useState<Banner[]>(initialBanners);
  const [isSaving, setIsSaving] = useState<string | null>(null);

  function updateLocal(id: string, patch: Partial<Banner>) {
    setBanners((bs) => bs.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  async function save(banner: Banner) {
    setIsSaving(banner.id);
    const supabase = createClient();
    await supabase
      .from("banners")
      .update({
        title: banner.title,
        subtitle: banner.subtitle,
        cta_label: banner.cta_label,
        cta_href: banner.cta_href,
        media_url: banner.media_url,
        badge_text: banner.badge_text,
        countdown_to: banner.countdown_to,
        is_active: banner.is_active,
        sort_order: banner.sort_order,
      })
      .eq("id", banner.id);
    setIsSaving(null);
  }

  async function addBanner() {
    const supabase = createClient();
    const { data } = await supabase
      .from("banners")
      .insert({ ...emptyBanner, sort_order: banners.length })
      .select()
      .single();
    if (data) setBanners((bs) => [...bs, data as Banner]);
  }

  async function removeBanner(id: string) {
    const supabase = createClient();
    await supabase.from("banners").delete().eq("id", id);
    setBanners((bs) => bs.filter((b) => b.id !== id));
  }

  return (
    <div className="space-y-6">
      {banners.map((banner) => (
        <div
          key={banner.id}
          className="rounded-xl border border-line bg-surface-raised p-5"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs uppercase tracking-wide text-ink-muted">
                Title
              </span>
              <input
                value={banner.title}
                onChange={(e) => updateLocal(banner.id, { title: e.target.value })}
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-gold"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs uppercase tracking-wide text-ink-muted">
                Subtitle
              </span>
              <input
                value={banner.subtitle ?? ""}
                onChange={(e) =>
                  updateLocal(banner.id, { subtitle: e.target.value })
                }
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-gold"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs uppercase tracking-wide text-ink-muted">
                CTA Label
              </span>
              <input
                value={banner.cta_label}
                onChange={(e) =>
                  updateLocal(banner.id, { cta_label: e.target.value })
                }
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-gold"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs uppercase tracking-wide text-ink-muted">
                CTA Link
              </span>
              <input
                value={banner.cta_href}
                onChange={(e) =>
                  updateLocal(banner.id, { cta_href: e.target.value })
                }
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-gold"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs uppercase tracking-wide text-ink-muted">
                Badge Text (optional)
              </span>
              <input
                value={banner.badge_text ?? ""}
                onChange={(e) =>
                  updateLocal(banner.id, { badge_text: e.target.value })
                }
                className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-gold"
              />
            </label>
            <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink">
              <input
                type="checkbox"
                checked={banner.is_active}
                onChange={(e) =>
                  updateLocal(banner.id, { is_active: e.target.checked })
                }
                className="h-4 w-4 accent-gold"
              />
              Active
            </label>
          </div>

          <div className="mt-4">
            <span className="mb-1 block text-xs uppercase tracking-wide text-ink-muted">
              Banner Image
            </span>
            <ImageUploader
              images={banner.media_url ? [banner.media_url] : []}
              onChange={(imgs) =>
                updateLocal(banner.id, { media_url: imgs[imgs.length - 1] ?? null })
              }
            />
          </div>

          <div className="mt-4 flex justify-between">
            <button
              onClick={() => removeBanner(banner.id)}
              className="flex items-center gap-1 text-xs text-accent"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
            <button
              onClick={() => save(banner)}
              disabled={isSaving === banner.id}
              className="rounded-full bg-ink px-5 py-2 text-xs uppercase tracking-wide text-surface disabled:opacity-60"
            >
              {isSaving === banner.id ? "Saving…" : "Save"}
            </button>
          </div>
        </div>
      ))}

      <button
        onClick={addBanner}
        className="flex items-center gap-2 rounded-full border border-dashed border-line px-5 py-3 text-sm text-ink-muted hover:border-gold"
      >
        <Plus className="h-4 w-4" />
        Add Slide
      </button>
    </div>
  );
}
