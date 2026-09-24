import type { ItemDto } from "../../contracts/items.ts";
import type { ItemRecord } from "@mlbb/db/queries/items";
import { toReadJsonValue } from "./json.ts";

export function mapItem(record: ItemRecord): ItemDto {
  return {
    id: record.id,
    name: record.name,
    display_name: record.display_name,
    category: record.category,
    stats: toReadJsonValue(record.stats),
    passive_name: record.passive_name,
    passive_type: record.passive_type,
    passive_desc: record.passive_desc,
    price_total: record.price_total,
    price_sell: record.price_sell,
    sellable: record.sellable,
    tags: toReadJsonValue(record.tags),
    image_path: record.image_path,
  };
}
