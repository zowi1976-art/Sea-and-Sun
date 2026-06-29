"use client";

import { useState } from "react";
import { Trash2, Plus, GripVertical } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Announcement } from "@/types";

export function AnnouncementManager({ initial }: { initial: Announcement[] }) {
  const [items, setItems] = useState<Announcement[]>(initial);

  async function updateMessage(id: string, message: string) {
    setItems((it) => it.map((a) => (a.id === id ? { ...a, message } : a)));
  }

  async function saveMessage(id: string, message: string) {
    const supabase = createClient();
    await supabase.from("announcements").update({ message }).eq("id", id);
  }

  async function toggleActive(id: string, is_active: boolean) {
    setItems((it) => it.map((a) => (a.id === id ? { ...a, is_active } : a)));
    const supabase = createClient();
    await supabase.from("announcements").update({ is_active }).eq("id", id);
  }

  async function addAnnouncement() {
    const supabase = createClient();
    const { data } = await supabase
      .from("announcements")
      .insert({ message: "New announcement", sort_order: items.length })
      .select()
      .single();
    if (data) setItems((it) => [...it, data as Announcement]);
  }

  async function removeAnnouncement(id: string) {
    const supabase = createClient();
    await supabase.from("announcements").delete().eq("id", id);
    setItems((it) => it.filter((a) => a.id !== id));
  }

  return (
    <div className="max-w-xl space-y-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 rounded-lg border border-line bg-surface-raised px-3 py-2"
        >
          <GripVertical className="h-4 w-4 flex-shrink-0 text-ink-muted" />
          <input
            value={item.message}
            onChange={(e) => updateMessage(item.id, e.target.value)}
            onBlur={(e) => saveMessage(item.id, e.target.value)}
            className="flex-1 bg-transparent text-sm text-ink outline-none"
          />
          <input
            type="checkbox"
            checked={item.is_active}
            onChange={(e) => toggleActive(item.id, e.target.checked)}
            className="h-4 w-4 accent-gold"
            title="Active"
          />
          <button onClick={() => removeAnnouncement(item.id)}>
            <Trash2 className="h-4 w-4 text-accent" />
          </button>
        </div>
      ))}

      <button
        onClick={addAnnouncement}
        className="flex items-center gap-2 rounded-full border border-dashed border-line px-5 py-2.5 text-sm text-ink-muted hover:border-gold"
      >
        <Plus className="h-4 w-4" />
        Add Message
      </button>
    </div>
  );
}
