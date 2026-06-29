"use client";

import { useEffect, useState } from "react";

function getRemaining(targetIso: string) {
  const diff = new Date(targetIso).getTime() - Date.now();
  if (diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function CountdownBadge({ targetIso }: { targetIso: string }) {
  const [remaining, setRemaining] = useState(() => getRemaining(targetIso));

  useEffect(() => {
    const t = setInterval(() => setRemaining(getRemaining(targetIso)), 1000);
    return () => clearInterval(t);
  }, [targetIso]);

  if (!remaining) return null;

  const segments = [
    { label: "d", value: remaining.days },
    { label: "h", value: remaining.hours },
    { label: "m", value: remaining.minutes },
    { label: "s", value: remaining.seconds },
  ];

  return (
    <div className="flex items-center gap-2 rounded-full bg-black/30 px-4 py-2 font-body text-sm tracking-wide text-white backdrop-blur-sm">
      {segments.map((seg) => (
        <span key={seg.label}>
          {String(seg.value).padStart(2, "0")}
          {seg.label}
        </span>
      ))}
    </div>
  );
}
