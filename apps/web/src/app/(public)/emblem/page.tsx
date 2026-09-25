import type { Metadata } from "next";
import { getEmblems } from "@/lib/server/data";
import type { EmblemDto } from "@mlbb/api-client/contracts";
import { EmblemDirectory } from "@/components/emblem/emblem-directory";

export const metadata: Metadata = {
  title: "امبلم‌های موبایل لجندز | MLBB Hub",
  description:
    "امبلم‌های موبایل لجندز را بررسی کن و قبل از ورود به بازی انتخاب مناسب‌تری داشته باش.",
};

export default async function EmblemPage() {
  let emblems: EmblemDto[] = [];
  let errorMessage: string | null = null;

  try {
    emblems = await getEmblems();
  } catch (error) {
    console.error("Failed to load emblems directory:", error);
    errorMessage =
      "اطلاعات امبلم‌ها در حال حاضر در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.";
  }

  return <EmblemDirectory emblems={emblems} errorMessage={errorMessage} />;
}
