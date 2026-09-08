import type { Metadata } from "next";
import { TierListSchema, BreadcrumbSchema } from "@/components/seo/structured-data";
import { fetchMLBBHeroTierData } from "@mlbb/db/actions/mlbb-io";
import { HeroTier } from "@mlbb/shared/types/mlbb.io";

export const metadata: Metadata = {
  title: "رده‌بندی هیروها – Tier List موبایل لجندز 2025 | MLBB Hub",
  description:
    "رده‌بندی کامل هیروهای موبایل لجندز 2025 را در MLBB Hub ببینید. بهترین هیروهای متا، Tier SS و S، با آمار نرخ برد و انتخاب. راهنمای انتخاب هیرو برای هر لاین.",
  keywords: [
    "Mobile Legends Tier List",
    "MLBB Tier List 2025",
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
    title: "رده‌بندی هیروها – Tier List موبایل لجندز 2025 | MLBB Hub",
    description:
      "رده‌بندی کامل هیروهای موبایل لجندز 2025. بهترین هیروهای متا، Tier SS و S، با آمار نرخ برد و انتخاب.",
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
    title: "رده‌بندی هیروها – MLBB Tier List 2025",
    description: "بهترین هیروهای موبایل لجندز در متای فعلی",
    images: ["https://mlbbhub.ir/hero-tier-og-image.jpeg"],
  },
};

export default async function HeroTierLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Fetch heroes for structured data
  let heroes: HeroTier[] = []

  try {
    const data = await fetchMLBBHeroTierData();
    heroes = data.data.heroes || []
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