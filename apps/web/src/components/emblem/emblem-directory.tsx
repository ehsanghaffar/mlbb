"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Search, Shield, Sparkles } from "lucide-react";
import type { Emblem } from "@mlbb/shared/types/mlbb-data";
import { cn } from "@mlbb/shared/utils";
import { TranslatedBadge } from "../tranlate-badge";

interface EmblemDirectoryProps {
  emblems: Emblem[];
  errorMessage?: string | null;
}

function EmblemMark({
  emblem,
  large = false,
}: {
  emblem: Emblem;
  large?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden border border-cyan-200/20 bg-glass-dark",
        large ? "size-28 sm:size-36" : "size-14",
      )}
    >
      <div className="absolute inset-1 border border-draft-amber/30" />
      {emblem.imgSrc ? (
        <Image
          src={emblem.imgSrc}
          alt=""
          fill
          className="object-contain p-3"
          sizes={large ? "144px" : "56px"}
        />
      ) : (
        <Shield
          className={cn("text-cyan-bright", large ? "size-12" : "size-6")}
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export function EmblemDirectory({
  emblems,
  errorMessage,
}: EmblemDirectoryProps) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(
    emblems[0]?.id ?? null,
  );

  const filteredEmblems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) return emblems;
    return emblems.filter((emblem) =>
      `${emblem.name} ${emblem.attributes.map((attribute) => `${attribute.label} ${attribute.value}`).join(" ")}`
        .toLocaleLowerCase()
        .includes(normalizedQuery),
    );
  }, [emblems, query]);

  const selectedEmblem =
    filteredEmblems.find((emblem) => emblem.id === selectedId) ??
    filteredEmblems[0] ??
    emblems.find((emblem) => emblem.id === selectedId) ??
    null;

  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-white/10 bg-deep-navy">
        <div className="mx-auto max-w-350 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl text-right">
              <div className="mb-4 inline-flex items-center gap-2 border-s-2 border-draft-amber ps-3 text-sm font-semibold text-draft-amber">
                <Sparkles className="size-4" />
                <span>آماده‌سازی قبل از مچ</span>
              </div>
              <h1 className="text-4xl font-black leading-tight text-white sm:text-5xl">
                امبلمت را
                <br />
                <span className="text-cyan-bright">با دلیل انتخاب کن.</span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                خانواده‌های امبلم را مقایسه کن، ویژگی‌هایشان را ببین و انتخابت
                را با سبک بازی‌ات هماهنگ کن.
              </p>
            </div>
            <div className="grid grid-cols-2 border border-white/10 bg-rich-black sm:min-w-72">
              <div className="border-e border-white/10 p-4">
                <p className="text-xs text-slate-400">تعداد امبلم‌ها</p>
                <p className="mt-1 text-2xl font-black text-white">
                  {emblems.length.toLocaleString("fa-IR")}
                </p>
              </div>
              <div className="p-4">
                <p className="text-xs text-slate-400">راهنما</p>
                <p className="mt-1 text-sm font-bold text-draft-amber">
                  انتخاب سریع
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-350 px-4 py-8 pb-28 sm:px-6 lg:px-8">
        {errorMessage && (
          <div className="mb-6 border border-draft-amber/30 bg-draft-amber/10 px-4 py-3 text-sm text-draft-amber">
            {errorMessage}
          </div>
        )}

        <div className="mb-6 flex flex-col gap-3 border border-white/10 bg-deep-navy p-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute inset-s-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="emblem-search" className="sr-only">
              جستجوی امبلم
            </label>
            <input
              id="emblem-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="نام یا ویژگی امبلم را جستجو کن..."
              className="h-11 w-full border border-white/15 bg-rich-black pe-4 ps-10 text-sm text-white placeholder:text-slate-500 focus:border-cyan-bright focus:outline-none"
            />
          </div>
          <p className="shrink-0 px-2 text-xs text-slate-400">
            {filteredEmblems.length.toLocaleString("fa-IR")} نتیجه
          </p>
        </div>

        {filteredEmblems.length > 0 && selectedEmblem ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,0.8fr)]">
            <section
              aria-labelledby="emblem-index"
              className="order-2 lg:order-1"
            >
              <div className="mb-4 flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold text-draft-amber">
                    کتابخانه امبلم
                  </p>
                  <h2
                    id="emblem-index"
                    className="mt-1 text-xl font-bold text-white"
                  >
                    یک انتخاب برای هر سبک
                  </h2>
                </div>
                <span className="text-xs text-slate-500">
                  برای دیدن جزئیات انتخاب کن
                </span>
              </div>
              <div
                role="tablist"
                aria-label="فهرست امبلم‌ها"
                className="grid grid-cols-2 gap-3 sm:grid-cols-3"
              >
                {filteredEmblems.map((emblem) => {
                  const isSelected = emblem.id === selectedEmblem.id;
                  return (
                    <button
                      key={emblem.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setSelectedId(emblem.id)}
                      className={cn(
                        "group flex min-h-24 items-center gap-3 border p-3 text-start transition-colors",
                        isSelected
                          ? "border-cyan-bright/60 bg-cyan-bright/10"
                          : "border-white/10 bg-deep-navy hover:border-white/30",
                      )}
                    >
                      <EmblemMark emblem={emblem} />
                      <span className="min-w-0 text-right">
                        <span
                          className={cn(
                            "block truncate text-sm font-bold",
                            isSelected ? "text-cyan-bright" : "text-white",
                          )}
                        >
                          {emblem.name}
                        </span>
                        <span className="mt-1 block text-[11px] text-slate-500">
                          {emblem.attributes.length.toLocaleString("fa-IR")}{" "}
                          ویژگی
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section
              aria-labelledby="selected-emblem"
              className="order-2 lg:order-2"
            >
              <div className="border border-cyan-bright/25 bg-deep-navy p-5 sm:p-7">
                <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-right">
                  <EmblemMark emblem={selectedEmblem} large />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-draft-amber">
                      امبلم انتخاب‌شده
                    </p>
                    <h2
                      id="selected-emblem"
                      className="mt-2 text-2xl font-black text-white sm:text-3xl"
                    >
                      {selectedEmblem.name}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-slate-300">
                      ویژگی‌های این امبلم را بررسی کن و آن را با نقش، لاین و
                      بیلد هیرو هماهنگ کن.
                    </p>
                  </div>
                </div>

                <div className="mt-7 border-t border-white/10 pt-5">
                  <h3 className="text-sm font-bold text-white">ویژگی‌ها</h3>
                  {selectedEmblem.attributes.length > 0 ? (
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {selectedEmblem.attributes.map((attribute, index) => (
                        <div
                          key={`${attribute.label}-${index}`}
                          className="border border-draft-amber/20 bg-draft-amber/5 px-3 py-3"
                        >
                          <p className="mt-1 text-sm font-bold text-draft-amber">
                            {attribute.value}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-400">
                            ترجمه
                            : <TranslatedBadge value={attribute.value} />
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 text-sm leading-7 text-slate-400">
                      برای این امبلم هنوز ویژگی ساختاریافته‌ای ثبت نشده است.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>
        ) : (
          <div className="border border-white/10 bg-deep-navy px-6 py-16 text-center">
            <Shield className="mx-auto size-8 text-slate-500" />
            <h2 className="mt-4 font-bold text-white">امبلمی پیدا نشد</h2>
            <p className="mt-2 text-sm text-slate-400">
              عبارت جستجو را تغییر بده و دوباره امتحان کن.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
