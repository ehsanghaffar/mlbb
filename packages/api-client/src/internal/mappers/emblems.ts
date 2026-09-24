import type { EmblemAttributeDto } from "../../contracts/emblems.ts";
import { toReadJsonValue } from "./json.ts";

export function mapEmblemAttributes(value: unknown): EmblemAttributeDto[] {
  let candidate = value;

  if (typeof value === "string") {
    try {
      candidate = JSON.parse(value);
    } catch {
      return [];
    }
  }

  const normalized = toReadJsonValue(candidate);
  if (
    !normalized ||
    typeof normalized !== "object" ||
    Array.isArray(normalized)
  ) {
    return [];
  }

  const attributes: EmblemAttributeDto[] = [];
  const append = (label: string, item: unknown) => {
    if (item === null || item === undefined) return;
    if (
      typeof item === "string" ||
      typeof item === "number" ||
      typeof item === "boolean"
    ) {
      attributes.push({
        label: formatAttributeLabel(label),
        value: String(item),
      });
      return;
    }
    if (Array.isArray(item)) {
      item.forEach((entry, index) => append(`${label} ${index + 1}`, entry));
      return;
    }
    if (typeof item === "object") {
      Object.entries(item).forEach(([key, entry]) =>
        append(label ? `${label}: ${key}` : key, entry),
      );
    }
  };

  Object.entries(normalized).forEach(([key, item]) => append(key, item));
  return attributes.slice(0, 12);
}

function formatAttributeLabel(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}
