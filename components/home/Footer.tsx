import Link from "next/link";

export function Footer() {
  return (
    <footer
      className="border-t border-line px-4 py-14 md:px-8"
      style={{ backgroundColor: "rgb(var(--c-surface))" }}
    >
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-4">
        <div>
          <h3 className="font-display text-xl uppercase tracking-widest2 text-ink">
            Sea &amp; Sun
          </h3>
          <p className="mt-3 text-sm text-ink-muted">
            Jewelry kissed by the sea.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-xs uppercase tracking-wide text-ink-muted">
            Shop
          </h4>
          <ul className="space-y-2 text-sm text-ink">
            <li><Link href="/shop?gender=women">Women</Link></li>
            <li><Link href="/shop?gender=men">Men</Link></li>
            <li><Link href="/shop?filter=new">New Arrivals</Link></li>
            <li><Link href="/black-pearl">Black Pearl</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-xs uppercase tracking-wide text-ink-muted">
            Support
          </h4>
          <ul className="space-y-2 text-sm text-ink">
            <li><Link href="/shipping">Shipping &amp; Delivery</Link></li>
            <li><Link href="/contact">Contact Us</Link></li>
            <li><Link href="/wishlist">My Wishlist</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-xs uppercase tracking-wide text-ink-muted">
            Company
          </h4>
          <ul className="space-y-2 text-sm text-ink">
            <li><Link href="/about">About Us</Link></li>
          </ul>
        </div>
      </div>

      <div className="horizon-rule mx-auto mt-10 max-w-7xl" />
      <p className="mx-auto mt-6 max-w-7xl text-center text-xs text-ink-muted">
        © {new Date().getFullYear()} Sea &amp; Sun. All rights reserved.
      </p>
    </footer>
  );
}
