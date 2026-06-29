import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { UniverseProvider } from "@/components/theme/UniverseProvider";
import { SplashScreen } from "@/components/transitions/SplashScreen";
import { PageTransitions } from "@/components/transitions/PageTransitions";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  axes: ["opsz", "SOFT", "WONK"],
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://example.com"
  ),
  title: {
    default: "SEA & SUN — Jewelry Kissed by the Sea",
    template: "%s · SEA & SUN",
  },
  description:
    "Luxury jewelry inspired by the Mediterranean coast — pearls, gold, and the Black Pearl gothic collection. Shop rings, necklaces, bracelets, and earrings.",
  openGraph: {
    title: "SEA & SUN",
    description: "Jewelry kissed by the sea.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-universe="sea-and-sun">
      <body className={`${fraunces.variable} ${inter.variable} font-body`}>
        <UniverseProvider>
          <SplashScreen>
            <PageTransitions>{children}</PageTransitions>
          </SplashScreen>
        </UniverseProvider>
      </body>
    </html>
  );
}
