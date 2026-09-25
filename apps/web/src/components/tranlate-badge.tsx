// a component that displays a badge indicating the translation status of a hero
"use client";

import { translateBatch } from "@mlbb/shared/translate";
import { useEffect, useState } from "react";

//
export function TranslatedBadge({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const [translation, setTranslation] = useState<{
    source: string;
    value: string;
  } | null>(null);
  const isLoading = Boolean(value) && translation?.source !== value;

  useEffect(() => {
    if (!value) return;

    let cancelled = false;

    translateBatch([value])
      .then((map) => {
        if (!cancelled) {
          setTranslation({ source: value, value: map[value] ?? value });
        }
      })
      .catch(() => {
        if (!cancelled) setTranslation({ source: value, value });
      });

    return () => {
      cancelled = true;
    };
  }, [value]);

  return (
    <span className={className} aria-busy={isLoading}>
      {!value ? value : isLoading ? "درحال بارگذاری..." : translation?.value}
    </span>
  );
}
