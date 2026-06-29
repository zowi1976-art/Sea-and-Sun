import { MessageCircle } from "lucide-react";

export const metadata = {
  title: "Contact Us",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center md:px-8">
      <h1 className="font-display text-4xl text-ink">Get in Touch</h1>
      <p className="mt-4 text-ink-muted">
        The fastest way to reach us is WhatsApp — we typically reply within
        the hour.
      </p>

      <a
        href="https://wa.me/525520895575"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-8 py-4 font-display text-sm uppercase tracking-widest text-white transition-transform hover:scale-105"
      >
        <MessageCircle className="h-5 w-5" />
        Message Us on WhatsApp
      </a>

      <p className="mt-10 text-sm text-ink-muted">
        +52 55 2089 5575
      </p>
    </div>
  );
}
