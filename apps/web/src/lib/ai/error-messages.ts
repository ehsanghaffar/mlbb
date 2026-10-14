import type { RouteErrorCode } from "@/lib/api/response";

/**
 * Map API failures to short Persian UI copy.
 *
 * Keys off the stable machine-readable `code` only — never the server's
 * English `error` prose, which is free to change without a contract change.
 */

const copyByCode: Partial<Record<RouteErrorCode, string>> = {
  RATE_LIMITED: "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید.",
  VALIDATION_ERROR:
    "پیام نامعتبر است. متن را کوتاه‌تر یا اصلاح کنید و دوباره بفرستید.",
  AI_NOT_CONFIGURED: "دستیار فعلاً در دسترس نیست. کمی بعد دوباره امتحان کنید.",
  AI_TIMEOUT: "پاسخ بیش از حد طول کشید. لطفاً دوباره تلاش کنید.",
  AI_UNAVAILABLE:
    "سرویس پاسخ‌گویی موقتاً در دسترس نیست. لطفاً دوباره تلاش کنید.",
};

const genericMessage = "پاسخ دریافت نشد. لطفاً دوباره تلاش کنید.";

export function toPersianChatError(status: number, code?: string): string {
  if (code && code in copyByCode) {
    return copyByCode[code as RouteErrorCode]!;
  }

  if (status === 429) return copyByCode.RATE_LIMITED!;
  if (status === 400) return copyByCode.VALIDATION_ERROR!;
  if (status === 504) return copyByCode.AI_TIMEOUT!;
  if (status >= 500) return copyByCode.AI_UNAVAILABLE!;

  return genericMessage;
}
