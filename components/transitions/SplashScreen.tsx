"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Shown once per browser session (sessionStorage-gated — returning
 * visitors mid-session skip straight to the page; this is a "you have
 * arrived" moment, not a loading spinner, so it shouldn't repeat on
 * every internal click).
 */
export function SplashScreen({ children }: { children: React.ReactNode }) {
  const [phase, setPhase] = useState<"checking" | "showing" | "done">(
    "checking"
  );

  useEffect(() => {
    const seen = window.sessionStorage.getItem("seaandsun-splash-seen");
    if (seen) {
      setPhase("done");
      return;
    }
    setPhase("showing");
    const t = setTimeout(() => {
      window.sessionStorage.setItem("seaandsun-splash-seen", "1");
      setPhase("done");
    }, 2600);
    return () => clearTimeout(t);
  }, []);

  if (phase === "checking") {
    // Render nothing for a tick to avoid a flash of unstyled content
    return null;
  }

  return (
    <>
      <AnimatePresence>
        {phase === "showing" && (
          <motion.div
            key="splash"
            exit={{ y: "-100%" }}
            transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
            className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden"
            style={{ backgroundColor: "rgb(var(--c-tide))" }}
          >
            {/* Ambient glow */}
            <motion.div
              className="absolute h-[60vh] w-[60vh] rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgb(var(--c-gold) / 0.25), transparent 70%)",
              }}
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Wordmark */}
            <motion.h1
              initial={{ opacity: 0, letterSpacing: "0.5em" }}
              animate={{ opacity: 1, letterSpacing: "0.28em" }}
              transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
              className="font-display relative text-4xl uppercase text-white md:text-6xl"
            >
              Sea <span className="text-shimmer">&amp;</span> Sun
            </motion.h1>

            {/* Reflection */}
            <motion.h1
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.18 }}
              transition={{ duration: 1.4, delay: 0.1 }}
              className="font-display relative -mt-1 text-4xl uppercase text-white md:text-6xl"
              style={{
                transform: "scaleY(-1)",
                maskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0.5), transparent 70%)",
                WebkitMaskImage:
                  "linear-gradient(to bottom, rgba(0,0,0,0.5), transparent 70%)",
                letterSpacing: "0.28em",
              }}
            >
              Sea &amp; Sun
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="font-body mt-6 text-xs uppercase tracking-widest2 text-white/80"
            >
              Jewelry kissed by the sea
            </motion.p>

            {/* Rising wave crest at the very end of the hold, just before exit */}
            <motion.div
              className="absolute bottom-0 left-0 h-24 w-full"
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              transition={{ delay: 1.9, duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
            >
              <svg
                viewBox="0 0 1200 100"
                preserveAspectRatio="none"
                className="h-full w-full"
                aria-hidden="true"
              >
                <path
                  d="M0,50 C150,90 350,10 600,50 C850,90 1050,10 1200,50 L1200,100 L0,100 Z"
                  fill="rgb(var(--c-gold) / 0.35)"
                />
              </svg>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {children}
    </>
  );
}
