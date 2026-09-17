import type { Metadata } from "next";
import { fetchOwnEmblems } from "@mlbb/db/actions/own-api";
import type { Emblem } from "@mlbb/shared/types/mlbb-data";
import { EmblemDirectory } from "@/components/emblem/emblem-directory";

export const metadata: Metadata = {
  title: "امبلم‌های موبایل لجندز | MLBB Hub",
  description: "امبلم‌های موبایل لجندز را بررسی کن و قبل از ورود به بازی انتخاب مناسب‌تری داشته باش.",
};

export default async function EmblemPage() {
  let emblems: Emblem[] = [];
  let errorMessage: string | null = null;

  try {
    emblems = (await fetchOwnEmblems()).data;
  } catch (error) {
    console.error("Failed to load emblems directory:", error);
    errorMessage = "اطلاعات امبلم‌ها در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.";
  }

  return <EmblemDirectory emblems={emblems} errorMessage={errorMessage} />;
}
