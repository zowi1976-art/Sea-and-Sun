"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Banner } from "@/types";
import { CountdownBadge } from "./CountdownBadge";

export function HeroSlider({ banners }: { banners: Banner[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollTo = useCallback(
    (index: number) => emblaApi?.scrollTo(index),
    [emblaApi]
  );
  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  // Autoplay every 5s, per spec
  useEffect(() => {
    if (!emblaApi) return;
    const timer = setInterval(() => emblaApi.scrollNext(), 5000);
    return () => clearInterval(timer);
  }, [emblaApi]);

  if (banners.length === 0) return null;

  return (
    <div className="relative overflow-hidden">
      <div ref={emblaRef} className="overflow-hidden">
        <div className="flex">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="relative h-[78vh] min-h-[480px] w-full flex-shrink-0"
            >
              {banner.media_url && (
                <Image
                  src={banner.media_url}
                  alt={banner.title}
                  fill
                  priority
                  className="object-cover"
                />
              )}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(13,15,18,0.15) 0%, rgba(13,15,18,0.55) 100%)",
                }}
              />

              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
                {banner.badge_text && (
                  <span className="mb-4 rounded-full border border-white/40 px-4 py-1 text-xs uppercase tracking-widest2">
                    {banner.badge_text}
                  </span>
                )}
                <h1 className="font-display max-w-2xl text-4xl uppercase tracking-wide md:text-6xl">
                  {banner.title}
                </h1>
                {banner.subtitle && (
                  <p className="mt-4 max-w-md font-body text-sm text-white/85 md:text-base">
                    {banner.subtitle}
                  </p>
                )}
                {banner.countdown_to && (
                  <div className="mt-5">
                    <CountdownBadge targetIso={banner.countdown_to} />
                  </div>
                )}
                <Link
                  href={banner.cta_href}
                  className="mt-7 rounded-full bg-white px-8 py-3 font-display text-sm uppercase tracking-widest text-ink transition-transform hover:scale-105"
                >
                  {banner.cta_label}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Manual arrows */}
      <button
        onClick={scrollPrev}
        aria-label="Previous slide"
        className="absolute left-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/20 p-2 backdrop-blur-sm transition-colors hover:bg-white/35"
      >
        <ChevronLeft className="h-6 w-6 text-white" />
      </button>
      <button
        onClick={scrollNext}
        aria-label="Next slide"
        className="absolute right-4 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/20 p-2 backdrop-blur-sm transition-colors hover:bg-white/35"
      >
        <ChevronRight className="h-6 w-6 text-white" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => scrollTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2 rounded-full transition-all ${
              i === selectedIndex ? "w-6 bg-white" : "w-2 bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
