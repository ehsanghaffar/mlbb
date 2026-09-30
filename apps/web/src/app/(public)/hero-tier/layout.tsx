import type { Metadata } from "next";
import {
  TierListSchema,
  BreadcrumbSchema,
} from "@/components/seo/structured-data";
import { getTierPageData } from "@/lib/server/data";
import type { HeroSummaryDto } from "@mlbb/api-client/contracts";

export const metadata: Metadata = {
  title: "رده‌بندی هیروها – Tier List متای موبایل لجندز | MLBB Hub",
  description:
    "رده‌بندی هیروهای موبایل لجندز بر اساس متای فعلی، امتیاز و آمار نرخ برد و انتخاب. هیروها را بر اساس نقش و لاین مقایسه کنید.",
  keywords: [
    "Mobile Legends Tier List",
    "MLBB tier list",
    "رده‌بندی هیروها",
    "بهترین هیروهای موبایل لجندز",
    "MLBB meta heroes",
    "هیرو متا موبایل لجندز",
    "best MLBB heroes",
    "Mobile Legends best heroes",
    "تیر لیست موبایل لجندز",
  ],
  alternates: {
    canonical: "https://mlbbhub.ir/hero-tier",
  },
  openGraph: {
    type: "website",
    title: "رده‌بندی هیروها – Tier List متای موبایل لجندز | MLBB Hub",
    description:
      "رده‌بندی هیروهای موبایل لجندز بر اساس متای فعلی، رده و آمار نرخ برد و انتخاب.",
    url: "https://mlbbhub.ir/hero-tier",
    siteName: "MLBB Hub",
    images: [
      {
        url: "https://mlbbhub.ir/hero-tier-og-image.jpeg",
        width: 1200,
        height: 630,
        alt: "رده‌بندی هیروهای موبایل لجندز - MLBB Tier List",
      },
    ],
    locale: "fa_IR",
  },
  twitter: {
    card: "summary_large_image",
    title: "رده‌بندی هیروها – MLBB Tier List",
    description: "بهترین هیروهای موبایل لجندز در متای فعلی",
    images: ["https://mlbbhub.ir/hero-tier-og-image.jpeg"],
  },
};

export default async function HeroTierLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let heroes: HeroSummaryDto[] = [];

  try {
    const data = await getTierPageData();
    heroes = data.heroes;
  } catch (error) {
    console.error("Failed to fetch heroes for structured data:", error);
  }

  const breadcrumbs = [
    { name: "خانه", url: "https://mlbbhub.ir" },
    { name: "رده‌بندی هیروها", url: "https://mlbbhub.ir/hero-tier" },
  ];

  return (
    <>
      {/* Structured Data for SEO */}
      <TierListSchema heroes={heroes} />
      <BreadcrumbSchema items={breadcrumbs} />
      {children}
    </>
  );
}
