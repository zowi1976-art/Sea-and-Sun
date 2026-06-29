"use client";

import { useState } from "react";
import Image from "next/image";

export function ProductGallery({
  images,
  productName,
}: {
  images: string[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState("50% 50%");

  const gallery = images.length > 0 ? images : [null];

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  }

  return (
    <div>
      <div
        className="relative aspect-square overflow-hidden rounded-2xl bg-surface-raised"
        onMouseEnter={() => setIsZoomed(true)}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseMove={handleMouseMove}
      >
        {gallery[activeIndex] ? (
          <Image
            src={gallery[activeIndex] as string}
            alt={`${productName} — view ${activeIndex + 1}`}
            fill
            priority
            className="object-cover transition-transform duration-300"
            style={{
              transform: isZoomed ? "scale(1.8)" : "scale(1)",
              transformOrigin: zoomOrigin,
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-display text-ink-muted">
            SEA &amp; SUN
          </div>
        )}
      </div>

      {gallery.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto">
          {gallery.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-colors ${
                i === activeIndex ? "border-gold" : "border-transparent"
              }`}
            >
              {img && (
                <Image src={img} alt="" fill className="object-cover" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
