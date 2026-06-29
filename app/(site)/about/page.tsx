export const metadata = {
  title: "About Us",
  description: "The story behind Sea & Sun — jewelry kissed by the sea.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 md:px-8">
      <span className="text-xs uppercase tracking-widest2 text-gold">
        Our Story
      </span>
      <h1 className="font-display mt-3 text-4xl text-ink md:text-5xl">
        Jewelry Kissed by the Sea
      </h1>

      <div className="mt-8 space-y-6 text-base leading-relaxed text-ink-muted">
        <p>
          Sea &amp; Sun began with a simple feeling: the way golden light
          hits the water at the end of a long summer day, and the way
          pearls seem to hold that light long after the sun has gone down.
          We design jewelry for people who carry that feeling with them
          wherever they go.
        </p>
        <p>
          Every piece in our coastal collections draws from the
          Mediterranean — Capri's cliffs, the glint of gold on a yacht
          deck, the quiet luxury of a resort at golden hour. And for those
          drawn to something darker, our Black Pearl universe offers the
          same craftsmanship in a different key: Victorian elegance,
          gothic glamour, and the deep, still water beneath the surface.
        </p>
        <p>
          We keep our process close and personal. Every order is
          confirmed directly with you, piece by piece, so you always know
          exactly what you're getting and when.
        </p>
      </div>
    </div>
  );
}
