const EPOCH_ISO = "1970-01-01T00:00:00.000Z";

export function toIsoDateString(
  value: Date | string | number | null | undefined,
): string | null {
  if (value === null || value === undefined) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function toRequiredIsoDateString(
  value: Date | string | number | null | undefined,
): string {
  return toIsoDateString(value) ?? EPOCH_ISO;
}
