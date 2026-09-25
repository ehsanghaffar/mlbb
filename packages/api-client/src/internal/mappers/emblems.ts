import type { EmblemAttributeDto, EmblemDto } from "../../contracts/emblems.ts";
import type { EmblemRecord } from "@mlbb/db/queries/emblems";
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

  if (Array.isArray(normalized)) {
    normalized.forEach((entry, index) =>
      append(`Attribute ${index + 1}`, entry),
    );
  } else if (normalized && typeof normalized === "object") {
    Object.entries(normalized).forEach(([key, item]) => append(key, item));
  }

  return attributes.slice(0, 12);
}

export function mapEmblem(record: EmblemRecord): EmblemDto {
  return {
    id: record.id,
    name: record.name,
    imgSrc: record.img_src,
    attributes: mapEmblemAttributes(record.attributes),
  };
}

function formatAttributeLabel(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\s+/g, " ")
    .trim();
}
