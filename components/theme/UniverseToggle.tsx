"use client";

import { useUniverse } from "@/components/theme/UniverseProvider";

/**
 * The toggle is deliberately small and wordless — a glyph, not a button
 * with a label. It's the one interactive element that visibly performs
 * the brand's central idea (gold tarnishing to pearl) on every interaction,
 * so it earns a literal, slightly theatrical micro-animation that nothing
   else on the site gets.
 */
export function UniverseToggle({ className = "" }: { className?: string }) {
  const { universe, toggleUniverse } = useUniverse();
  const isDark = universe === "black-pearl";

  return (
    <button
      type="button"
      onClick={toggleUniverse}
      aria-pressed={isDark}
      aria-label={
        isDark
          ? "Switch to Sea & Sun"
          : "Switch to Black Pearl"
      }
      title={isDark ? "Return to Sea & Sun" : "Enter the Black Pearl"}
      className={`group relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-line transition-colors duration-500 hover:border-gold ${className}`}
    >
      <span
        className="absolute inset-0 rounded-full opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(circle, rgb(var(--c-gold) / 0.18), transparent 70%)",
        }}
      />
      <span
        className="relative h-4 w-4 rounded-full transition-all duration-700"
        style={{
          background: isDark
            ? "radial-gradient(circle at 35% 30%, rgb(var(--c-gold)), rgb(13 15 18))"
            : "radial-gradient(circle at 35% 30%, #fff8e7, rgb(var(--c-gold)))",
          boxShadow: isDark
            ? "0 0 8px rgb(var(--c-gold) / 0.5)"
            : "0 0 10px rgb(var(--c-gold) / 0.6)",
        }}
      />
    </button>
  );
}
