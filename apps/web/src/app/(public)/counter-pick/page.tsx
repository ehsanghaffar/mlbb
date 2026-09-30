import type { Metadata } from "next";
import { getCounterOptions } from "@/lib/server/data";
import { CounterPickClient } from "@/components/counter-pick/counter-pick-client";

export const metadata: Metadata = {
  title: "کانتر پیک موبایل لجندز | بهترین کانتر هیروها | MLBB Hub",
  description:
    "هیروی حریف را انتخاب کن و کانترهای مناسب همان matchup را ببین. ابزار کانتر پیک MLBB Hub برای پیدا کردن بهترین پاسخ مقابل هیروهای Mobile Legends.",
  keywords: [
    "کانتر پیک موبایل لجندز",
    "کانتر موبایل لجندز",
    "کانتر هیرو",
    "کانتر هیروهای موبایل لجندز",
    "کانتر MLBB",
    "MLBB Counter Pick",
    "Mobile Legends Counter Pick",
    "Mobile Legends Counters",
    "بهترین کانتر هیرو",
    "کانتر پیک هیرو",
    "ضد هیرو موبایل لجندز",
    "Counter Hero",
    "Hero Counter",
    "MLBB Counters",
    "Mobile Legends Bang Bang",
  ],

  alternates: {
    canonical: "https://mlbbhub.ir/counter-pick",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "MLBB Hub",
    title: "کانتر پیک موبایل لجندز | بهترین کانتر هیروها",
    description: "هیروی حریف را انتخاب کن و کانترهای ثبت‌شده برای همان matchup را پیدا کن.",
    url: "https://mlbbhub.ir/counter-pick",
    images: [
      {
        url: "https://mlbbhub.ir/og/counter-og.png",
        width: 1200,
        height: 630,
        alt: "کانتر پیک هیروهای موبایل لجندز - MLBB Hub",
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "کانتر پیک موبایل لجندز | MLBB Hub",
    description: "هیروی حریف را انتخاب کن و بهترین کانترهای آن را در MLBB Hub پیدا کن.",
    images: [
      {
        url: "https://mlbbhub.ir/og/counter-og.png",
        alt: "کانتر پیک هیروهای موبایل لجندز - MLBB Hub",
      },
    ],
  },
};

async function loadCounterPickData() {
  try {
    return { heroes: await getCounterOptions(), errorMessage: null };
  } catch (error) {
    console.error("Failed to load counter pick data:", error);
    return {
      heroes: [],
      errorMessage: "اطلاعات کانتر پیک در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.",
    };
  }
}

export default async function CounterPickPage() {
  const { heroes, errorMessage } = await loadCounterPickData();
  return <CounterPickClient heroes={heroes} errorMessage={errorMessage} />;
}
