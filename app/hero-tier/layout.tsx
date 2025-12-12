import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "رده‌بندی هیروها – Tier List موبایل لجندز",
  description:
    "رده‌بندی هیروهای موبایل لجندز را در MLBB Hub بررسی کنید. بهترین هیروها را بر اساس عملکرد، محبوبیت و تاثیر در بازی بیابید و تیم خود را بهبود بخشید.",
  keywords: [
    "Mobile Legends",
    "MLBB",
    "رده‌بندی هیروها",
    "Tier List",
    "بهترین هیروها",
    "استراتژی بازی",
    "آمار بازی",
    "راهنمای بازی موبایل لجندز",
    "تیم سازی در MLBB",
    "بازی رقابتی موبایل لجندز",
  ],
  authors: [
    {
      name: "Ehsan Ghaffar",
      url: "https://ehsanghaffarii.ir",
    },
  ],
  openGraph: {
    title: "رده‌بندی هیروها – Tier List موبایل لجندز",
    description:
      "رده‌بندی هیروهای موبایل لجندز را در MLBB Hub بررسی کنید. بهترین هیروها را بر اساس عملکرد، محبوبیت و تاثیر در بازی بیابید و تیم خود را بهبود بخشید.",
    url: "https://mlbbhub.ir/hero-tier",
    siteName: "MLBB Hub"
  }
}


export default function HeroTierLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}
