import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "لیست هیروها – Hero List موبایل لجندز",
  description: "لیست هیروهای موبایل لجندز ",
  keywords: [
    "Mobile Legends",
    "MLBB",
    "بهترین هیروها",
    "استراتژی بازی",
    "آمار بازی",
    "راهنمای بازی موبایل لجندز",
  ],
  authors: [
    {
      name: "Ehsan Ghaffar",
      url: "https://ehsanghaffarii.ir",
    },
  ],
  openGraph: {
    title: "لیست هیروها – Hero List موبایل لجندز",
    description: "آمار و جزئیات هیروها ",
    url: "https://mlbbhub.ir/heroes",
    siteName: "MLBB Hub"
  }
}


export default function HeroesLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <>{children}</>;
}