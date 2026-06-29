export const metadata = {
  title: "Shipping & Delivery",
};

export default function ShippingPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 md:px-8">
      <h1 className="font-display text-4xl text-ink">Shipping &amp; Delivery</h1>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-ink-muted">
        <p>
          All delivery arrangements are coordinated directly through
          WhatsApp once your order is confirmed. After you message us
          about a piece, we'll agree on a time and place that works for
          you.
        </p>

        <div>
          <h2 className="font-display mb-2 text-lg text-ink">
            Common Meeting Points
          </h2>
          <p>
            For convenience, many customers choose to meet near a metro
            station. Frequently used lines include:
          </p>
          <ul className="mt-3 list-inside list-disc space-y-1">
            <li>Metro Line 3 (Green)</li>
            <li>Metro Line 2 (Blue)</li>
            <li>Metro Line 12 (Golden)</li>
          </ul>
        </div>

        <p>
          Exact delivery details — timing, location, and method — are
          always agreed individually with each customer to make sure it's
          convenient for you.
        </p>
      </div>
    </div>
  );
}
