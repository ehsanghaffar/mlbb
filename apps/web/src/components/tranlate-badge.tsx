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
  const [translatedValue, setTranslatedValue] = useState(value);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!value) {
      setTranslatedValue(value);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    translateBatch([value])
      .then((map) => {
        if (!cancelled) setTranslatedValue(map[value] ?? value);
      })
      .catch(() => {
        if (!cancelled) setTranslatedValue(value);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [value]);

  return (
    <span className={className} aria-busy={isLoading}>
      {isLoading ? "درحال بارگذاری..." : translatedValue}
    </span>
  );
}
