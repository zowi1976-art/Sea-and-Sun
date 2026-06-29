"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setStatus("loading");

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({ email });
      if (error && error.code !== "23505") throw error; // ignore duplicate email
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section
      className="px-4 py-16 text-center"
      style={{ backgroundColor: "rgb(var(--c-surface-raised))" }}
    >
      <h2 className="font-display text-2xl text-ink md:text-3xl">
        Join the Tide
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm text-ink-muted">
        Be first to hear about new arrivals, restocks, and the Black Pearl
        collection.
      </p>

      {status === "done" ? (
        <p className="mt-6 font-display text-gold">
          You&apos;re on the list. Welcome to the tide.
        </p>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-6 flex max-w-md gap-2"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email"
            className="flex-1 rounded-full border border-line bg-surface px-5 py-3 text-sm text-ink outline-none focus:border-gold"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="rounded-full bg-ink px-6 py-3 font-display text-sm uppercase tracking-wide text-surface transition-opacity disabled:opacity-60"
          >
            {status === "loading" ? "Joining…" : "Join"}
          </button>
        </form>
      )}
      {status === "error" && (
        <p className="mt-3 text-xs text-accent">
          Something went wrong. Please try again.
        </p>
      )}
    </section>
  );
}
