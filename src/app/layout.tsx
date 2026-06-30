import type React from "react";
import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@vercel/analytics/next";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import { WebsiteSchema } from "@/components/seo/structured-data";
import { initializeScheduler } from "@/lib/scheduler";

// Initialize cache scheduler on server startup
// This runs once when the server starts and sets up background refresh jobs
if (
  (process.env.NODE_ENV !== "production" || process.env.VERCEL !== "1") &&
  process.env.npm_lifecycle_event !== "build"
) {
  // Only initialize node-cron in development or non-Vercel environments
  // Vercel uses Cron Jobs defined in vercel.json
  // Avoid starting the scheduler during `next build` worker execution.
  try {
    initializeScheduler();
  } catch (error) {
    console.error("[LAYOUT] Failed to initialize scheduler:", error);
  }
}

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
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
        url: "https://mlbbhub.ir/mlbbhub.png",
        width: 1200,
        height: 630,
        alt: "مرجع فارسی موبایل لجندز – آمار، بیلد و استراتژی هیرو ها",
      },
      {
        url: "https://mlbbhub.ir/mlbbhub.png",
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
    images: ["https://mlbbhub.ir/mlbbhub.png"],
    creator: "Ehsan Ghaffar",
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
      <body className={`${vazirmatn.className} font-sans antialiased`} suppressHydrationWarning>
        <div className="min-h-screen bg-rich-black text-pure-white flex">
          <SidebarProvider>
            <AppSidebar />
            <div className="flex-1 flex flex-col min-w-0">
              <Header />
              <SidebarTrigger />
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
