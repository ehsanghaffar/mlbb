import type React from "react";
import type { Metadata } from "next";
import { Vazirmatn } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Toaster } from "@/components/ui/sonner";

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mlbbhub.ir"),
  title:
    "MLBB Hub | مرجع فارسی موبایل لجندز – آمار، بیلد و استراتژی هیرو ها",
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
    title:
      "MLBB Hub | مرجع فارسی موبایل لجندز – آمار، بیلد و استراتژی هیرو ها",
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
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "MLBB Hub | مرجع فارسی موبایل لجندز – آمار، بیلد و استراتژی هیرو ها",
    description: "در MLBB Hub بیلدها، متاها، آمار و استراتژی‌های روز موبایل لجندز را بررسی کنید. بهترین هیروهای مناسب برای تیم خود را انتخاب کنید، تیم بسازید و در هر مسابقه ای برنده شوید.",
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
    <html lang="fa" dir="rtl">
      <body
        className={`${vazirmatn.className} font-sans antialiased`}
        suppressHydrationWarning
      >
        <div className="min-h-screen bg-rich-black text-pure-white flex">
          <Sidebar />

          <div className="flex-1 flex flex-col min-w-0">
            <Header />
            {children}
            <Footer />
          </div>
        </div>
        <Toaster />
      </body>
    </html>
  );
}
