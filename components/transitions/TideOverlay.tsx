"use client";

import { AnimatePresence, motion } from "framer-motion";

/**
 * A single reusable "tide" overlay: a full-screen panel that rises from
 * the bottom, holds, then retreats. Used identically by the splash screen
 * and by route transitions so the brand's central gesture — the sea
 * covering and uncovering the page — never looks like two different
 * effects stitched together.
 *
 * The wave edge is an SVG path with two stacked, offset crests so the
 * rising motion reads as water rather than a flat panel sliding up.
 */

const waveVariants = {
  hidden: { y: "100%" },
  visible: {
    y: "0%",
    transition: { duration: 0.65, ease: [0.65, 0, 0.35, 1] as const },
  },
  exit: {
    y: "-100%",
    transition: { duration: 0.7, ease: [0.65, 0, 0.35, 1] as const, delay: 0.05 },
  },
};

export function TideOverlay({
  isVisible,
  label,
}: {
  isVisible: boolean;
  label?: string;
}) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="tide-overlay"
          className="fixed inset-0 z-[100] flex items-center justify-center"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={waveVariants}
          style={{ backgroundColor: "rgb(var(--c-tide))" }}
        >
          {/* Crest detail at the top edge of the panel */}
          <svg
            className="absolute -top-[1px] left-0 h-12 w-full"
            preserveAspectRatio="none"
            viewBox="0 0 1200 60"
            aria-hidden="true"
          >
            <path
              d="M0,30 C150,60 350,0 600,30 C850,60 1050,0 1200,30 L1200,0 L0,0 Z"
              fill="rgb(var(--c-tide))"
              opacity="0.55"
            />
            <path
              d="M0,40 C200,10 400,55 600,25 C800,0 1000,50 1200,20 L1200,0 L0,0 Z"
              fill="rgb(var(--c-tide))"
            />
          </svg>

          {label && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="font-display text-sm uppercase tracking-widest2 text-white/90"
            >
              {label}
            </motion.span>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
