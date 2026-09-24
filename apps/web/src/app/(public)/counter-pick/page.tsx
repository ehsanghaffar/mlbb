import type { Metadata } from "next";
import { heroesApi, counterPickApi } from "@mlbb/api-client/endpoints";
import { CounterPickClient } from "@/components/counter-pick/counter-pick-client";

export const metadata: Metadata = {
  title: "کانتر پیک هیروها | MLBB Hub",
  description: "هیروی حریف را انتخاب کن و بهترین هیروهای کانتر آن را ببین.",
  alternates: { canonical: "https://mlbbhub.ir/counter-pick" },
};

async function loadCounterPickData() {
  try {
    const data = await counterPickApi.getAll();
    return { heroes: data.data, errorMessage: null };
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