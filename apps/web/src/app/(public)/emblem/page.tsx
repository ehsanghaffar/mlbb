import type { Metadata } from "next";
import { getEmblems } from "@/lib/server/data";
import type { EmblemDto } from "@mlbb/api-client/contracts";
import { EmblemDirectory } from "@/components/emblem/emblem-directory";

export const metadata: Metadata = {
  title: "امبلم‌های موبایل لجندز | راهنمای انتخاب Emblem | MLBB Hub",
  description:
    "راهنمای امبلم‌های Mobile Legends: Bang Bang. خانواده‌های Assassin، Fighter، Mage، Marksman، Support، Tank و Common را مقایسه کن و امبلم مناسب سبک بازی و هیروت را انتخاب کن.",
  keywords: [
    "امبلم موبایل لجندز",
    "امبلم موبایل لجند",
    "امبلم MLBB",
    "Mobile Legends Emblem",
    "MLBB Emblem",
    "راهنمای امبلم",
    "بهترین امبلم موبایل لجندز",
    "Assassin Emblem",
    "Fighter Emblem",
    "Mage Emblem",
    "Marksman Emblem",
    "Support Emblem",
    "Tank Emblem",
    "Common Emblem",
    "Mobile Legends Bang Bang",
  ],

  alternates: {
    canonical: "https://mlbbhub.ir/emblem",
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
    title: "امبلم‌های موبایل لجندز | راهنمای انتخاب Emblem",
    description: "خانواده‌های امبلم موبایل لجندز را مقایسه کن و بر اساس نقش، سبک بازی و هیروت انتخاب بهتری داشته باش.",
    url: "https://mlbbhub.ir/emblem",
    images: [
      {
        url: "https://mlbbhub.ir/emblem-og.png",
        width: 1200,
        height: 630,
        alt: "راهنمای امبلم‌های موبایل لجندز - MLBB Hub",
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "امبلم‌های موبایل لجندز | MLBB Hub",
    description: "راهنمای انتخاب امبلم‌های Mobile Legends بر اساس نقش و سبک بازی.",
    images: [
      {
        url: "https://mlbbhub.ir/emblem-og.png",
        alt: "راهنمای امبلم‌های موبایل لجندز - MLBB Hub",
      },
    ],
  },
};

export default async function EmblemPage() {
  let emblems: EmblemDto[] = [];
  let errorMessage: string | null = null;

  try {
    emblems = await getEmblems();
  } catch (error) {
    console.error("Failed to load emblems directory:", error);
    errorMessage = "اطلاعات امبلم‌ها در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.";
  }

  return <EmblemDirectory emblems={emblems} errorMessage={errorMessage} />;
}
