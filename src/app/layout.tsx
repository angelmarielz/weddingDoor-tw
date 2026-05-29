import type { Metadata, Viewport } from "next";
import { Noto_Sans_TC, Noto_Serif_TC, Fira_Sans, Cormorant_Garamond } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";
import { t } from "@/messages/zh-TW";
import { WeddingBot } from "@/components/site/wedding-bot";
import { InstallPrompt } from "@/components/site/install-prompt";
import { AppleSplashLinks } from "@/components/site/apple-splash-links";
import { NavProgress } from "@/components/site/nav-progress";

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
  manifest: "/manifest.json",
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "zh_TW",
    siteName: t.brand.name,
    title: `${t.brand.name} — ${t.brand.tagline}`,
    description: t.hero.subtitle,
  },
  robots: { index: true, follow: true },
  appleWebApp: {
    capable: true,
    title: t.brand.name,
    statusBarStyle: "default",
    startupImage: ["/apple-touch-icon.png"],
  },
  icons: {
    icon: [
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png",   sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png",   sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#c44569",
  width: "device-width",
  initialScale: 1,
  // Allow zoom for accessibility — but cap at 5x to avoid breakage
  maximumScale: 5,
  userScalable: true,
  // Respect iPhone notch / Dynamic Island
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="zh-Hant-TW"
      className={`${sansTc.variable} ${serifTc.variable} ${fira.variable} ${cormorant.variable} h-full antialiased`}
    >
      <head>
        <AppleSplashLinks />
      </head>
      <body className="min-h-full flex flex-col bg-paper text-ink font-sans">
        <NavProgress />
        {children}
        <WeddingBot />
        <InstallPrompt />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
