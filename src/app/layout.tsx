import type { Metadata } from "next";
import { Noto_Sans_TC, Noto_Serif_TC, Fira_Sans, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { t } from "@/messages/zh-TW";
import { WeddingBot } from "@/components/site/wedding-bot";

const sansTc = Noto_Sans_TC({
  variable: "--font-sans-tc",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  display: "swap",
});

const serifTc = Noto_Serif_TC({
  variable: "--font-serif-tc",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

const fira = Fira_Sans({
  variable: "--font-fira",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${t.brand.name} — ${t.brand.tagline}`,
    template: `%s · ${t.brand.name}`,
  },
  description: t.hero.subtitle,
  applicationName: t.brand.name,
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName: t.brand.name,
    title: `${t.brand.name} — ${t.brand.tagline}`,
    description: t.hero.subtitle,
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="zh-Hant-TW"
      className={`${sansTc.variable} ${serifTc.variable} ${fira.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink font-sans">
        {children}
        <WeddingBot />
      </body>
    </html>
  );
}
