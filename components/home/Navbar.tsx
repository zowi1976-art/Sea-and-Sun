"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Menu, X } from "lucide-react";
import { UniverseToggle } from "@/components/theme/UniverseToggle";
import { useWishlist } from "@/lib/hooks/useWishlist";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Women", href: "/shop?gender=women" },
  { label: "Men", href: "/shop?gender=men" },
  { label: "Collections", href: "/collections" },
  { label: "New Arrivals", href: "/shop?filter=new" },
  { label: "Best Sellers", href: "/shop?filter=best-sellers" },
  { label: "Black Pearl", href: "/black-pearl" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { count } = useWishlist();

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-surface/90 backdrop-blur-md transition-colors duration-700">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-8">
        <button
          className="md:hidden"
          onClick={() => setIsOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="h-6 w-6 text-ink" />
        </button>

        <Link
          href="/"
          className="font-display text-xl uppercase tracking-widest2 text-ink md:text-2xl"
        >
          Sea &amp; Sun
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-body text-[13px] uppercase tracking-wide text-ink-muted transition-colors hover:text-gold"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <Link href="/wishlist" className="relative" aria-label="Wishlist">
            <Heart className="h-5 w-5 text-ink transition-colors hover:text-accent" />
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] text-white">
                {count}
              </span>
            )}
          </Link>
          <UniverseToggle />
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-surface md:hidden">
          <div className="flex items-center justify-between px-4 py-4">
            <span className="font-display text-xl uppercase tracking-widest2 text-ink">
              Sea &amp; Sun
            </span>
            <button onClick={() => setIsOpen(false)} aria-label="Close menu">
              <X className="h-6 w-6 text-ink" />
            </button>
          </div>
          <nav className="flex flex-col gap-1 px-4 py-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="border-b border-line py-4 font-display text-lg uppercase tracking-wide text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
