import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="font-display text-6xl text-gold">404</span>
      <h1 className="font-display mt-4 text-2xl text-ink">
        This piece has drifted out to sea
      </h1>
      <p className="mt-2 text-ink-muted">
        We couldn&apos;t find the page you were looking for.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-ink px-7 py-3 font-display text-sm uppercase tracking-widest text-surface"
      >
        Return Home
      </Link>
    </div>
  );
}
