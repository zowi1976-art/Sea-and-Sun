"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Announcement } from "@/types";

export function AnnouncementBar({
  announcements,
}: {
  announcements: Announcement[];
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const t = setInterval(() => {
      setIndex((i) => (i + 1) % announcements.length);
    }, 4000);
    return () => clearInterval(t);
  }, [announcements.length]);

  if (announcements.length === 0) return null;

  return (
    <div
      className="relative flex h-9 items-center justify-center overflow-hidden text-xs"
      style={{ backgroundColor: "rgb(var(--c-ink))" }}
    >
      <AnimatePresence mode="wait">
        <motion.p
          key={announcements[index].id}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -12, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute font-body tracking-wide"
          style={{ color: "rgb(var(--c-surface))" }}
        >
          {announcements[index].message}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
