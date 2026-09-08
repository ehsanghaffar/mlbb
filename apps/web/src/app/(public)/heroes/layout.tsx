import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "لیست هیروها – راهنما و بیلد همه هیروهای موبایل لجندز | MLBB Hub",
  description:
    "لیست کامل هیروهای موبایل لجندز با راهنما، بیلد، کانتر و آمار. Tank، Fighter، Assassin، Mage، Marksman و Support. بهترین بیلد و استراتژی برای هر هیرو.",
  keywords: [
    "Mobile Legends heroes",
    "MLBB heroes list",
    "هیروهای موبایل لجندز",
    "لیست هیروها",
    "بیلد هیروها",
    "راهنمای هیروها",
    "کانتر هیروها",
    "Mobile Legends characters",
  ],
  alternates: {
    canonical: "https://mlbbhub.ir/heroes",
  },
  openGraph: {
    type: "website",
    title: "لیست هیروها – راهنما و بیلد هیروهای موبایل لجندز | MLBB Hub",
    description:
      "لیست کامل هیروهای موبایل لجندز با راهنما، بیلد، کانتر و آمار بازی.",
    url: "https://mlbbhub.ir/heroes",
    siteName: "MLBB Hub",
    locale: "fa_IR",
    images: [
      {
        url: "https://mlbbhub.ir/hero-tier-og-image.jpeg",
        width: 1200,
        height: 630,
        alt: "لیست هیروهای موبایل لجندز - MLBB Hub",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "لیست هیروها – MLBB Heroes | MLBB Hub",
    description: "راهنما و بیلد همه هیروهای موبایل لجندز",
  },
};

export default function HeroesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}