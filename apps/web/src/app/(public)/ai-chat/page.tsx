import type { Metadata } from "next";
import { AiChatClient } from "@/components/ai-chat/ai-chat-client";

export const metadata: Metadata = {
  title: "دستیار هوش مصنوعی MLBB | سوال درباره هیرو و متا | MLBB Hub",
  description:
    "از دستیار MLBB Hub درباره هیروها، کانترها، بیلد، امبلم و استراتژی موبایل لجندز بپرس. فقط سوال‌های مرتبط با Mobile Legends پاسخ داده می‌شوند.",
  keywords: [
    "دستیار MLBB",
    "چت موبایل لجندز",
    "سوال درباره هیرو",
    "کانتر پیک AI",
    "راهنمای MLBB",
    "Mobile Legends AI",
    "هوش مصنوعی موبایل لجندز",
    "ای آی چت MLBB",
  ],
  alternates: {
    canonical: "https://mlbbhub.ir/ai-chat",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: "MLBB Hub",
    title: "دستیار هوش مصنوعی MLBB",
    description:
      "سوال‌های مربوط به هیرو، کانتر، بیلد و استراتژی موبایل لجندز را از دستیار بپرس.",
    url: "https://mlbbhub.ir/ai-chat",
    images: [
      {
        url: "https://mlbbhub.ir/Mobile-Legends-AI-Chat-Heroes.png",
        width: 1200,
        height: 630,
        alt: "دستیار هوش مصنوعی MLBB | سوال درباره هیرو و متا | MLBB Hub",
      },
    ],
  },
};

export default function AiChatPage() {
  return (
    <main className="dc-section px-4 py-8 sm:px-6 lg:px-8">
      <AiChatClient />
    </main>
  );
}
