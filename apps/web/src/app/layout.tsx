import type React from "react";
import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Reem_Kufi, Vazirmatn } from "next/font/google";
import "@mlbb/ui/globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Analytics } from "@vercel/analytics/next";
import { AppSidebar } from "@/components/app-sidebar";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import { WebsiteSchema } from "@/components/seo/structured-data";
import { SidebarProvider } from "@mlbb/ui/components/sidebar";
import { Toaster } from "sonner";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  variable: "--font-vazir",
  display: "swap",
});

/* Display: Reem Kufi is a geometric Kufi with a poster voice — a deliberate
   step away from the Vazirmatn-everywhere default. Persian headings only. */
const reemKufi = Reem_Kufi({
  subsets: ["arabic", "latin"],
  weight: ["500", "700"],
  variable: "--font-display-face",
  display: "swap",
});

/* Body, UI, and all Latin data. Its Latin is the same technical voice, so a
   hero name and the number under it read as one system. */
const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mlbbhub.ir"),
  title: "MLBB Hub | مرجع فارسی موبایل لجندز",
  description:
    "در MLBB Hub بیلدها، متاها، آمار و استراتژی‌های روز موبایل لجندز را بررسی کنید. بهترین هیرو ها را انتخاب کنید، تیم بسازید و در هر مسابقه ای برنده شوید.",
  keywords: [
    "Mobile Legends",
    "MLBB",
    "هیروهای موبایل لجندز",
    "بیلد هیروها",
    "استراتژی بازی",
    "آمار بازی",
    "راهنمای بازی موبایل لجندز",
    "تیم سازی در MLBB",
    "بازی رقابتی موبایل لجندز",
    "آپدیت های بازی",
    "هوش مصنوعی در بازی",
    "راهنمای هیروها",
    "تکنیک های بازی",
  ],
  authors: [
    {
      name: "Ehsan Ghaffar",
      url: "https://ehsanghaffarii.ir",
    },
  ],
  creator: "Ehsan Ghaffar",
  publisher: "Ehsan Ghaffar",
  alternates: {
    canonical: "https://mlbbhub.ir",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    title: "MLBB Hub | مرجع فارسی موبایل لجندز",
    description:
      "در MLBB Hub بیلدها، متاها، آمار و استراتژی‌های روز موبایل لجندز را بررسی کنید. بهترین هیروهای مناسب برای تیم خود را انتخاب کنید، تیم بسازید و در هر مسابقه ای برنده شوید.",
    url: "https://mlbbhub.ir",
    siteName: "MLBB Hub",
    images: [
      {
        url: "https://mlbbhub.ir/mlbb-og-image.png",
        width: 1200,
        height: 630,
        alt: "مرجع فارسی موبایل لجندز – آمار، بیلد و استراتژی هیرو ها",
      },
      {
        url: "https://mlbbhub.ir/mlbb-og-image.png",
        width: 1200,
        height: 630,
        alt: "مرجع فارسی موبایل لجندز – آمار، بیلد و استراتژی هیرو ها",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MLBB Hub | مرجع فارسی موبایل لجندز",
    description:
      "در MLBB Hub بیلدها، متاها، آمار و استراتژی‌های روز موبایل لجندز را بررسی کنید. بهترین هیروهای مناسب برای تیم خود را انتخاب کنید، تیم بسازید و در هر مسابقه ای برنده شوید.",
    images: ["https://mlbbhub.ir/mlbb-og-image.png"],
    creator: "Ein",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        {/* Structured Data for SEO */}
        <WebsiteSchema />
      </head>
      <body
        className={`${vazirmatn.variable} ${reemKufi.variable} ${plex.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <div className="min-h-screen bg-dc-ink text-dc-sand flex">
          <SidebarProvider>
            <AppSidebar />
            <div className="flex-1 flex flex-col min-w-0">
              <Header />
              {children}
              <Footer />
            </div>
            <MobileBottomNav />
          </SidebarProvider>
        </div>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
