import type { Metadata } from "next";
import { Averia_Serif_Libre, Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

// Inter → all UI (body, labels, buttons). Averia Serif Libre → display/headings.
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const averia = Averia_Serif_Libre({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-averia",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Portfolio CMS",
    template: "%s · Portfolio CMS",
  },
  description: "A fast, SEO-first portfolio backed by a purpose-built, block-based CMS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${averia.variable}`} suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
