import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { findEmblemById, listEmblems } from "@mlbb/db/queries/emblems";
import type { EmblemRecord } from "@mlbb/db/queries/emblems";
import { findItemById, listItems } from "@mlbb/db/queries/items";
import type { ItemRecord } from "@mlbb/db/queries/items";
import { ApiValidationError } from "../src/internal/errors.ts";
import { encodeCursor } from "../src/internal/cursor.ts";
import { emblemsApi } from "../src/services/emblems.ts";
import { itemsApi } from "../src/services/items.ts";

jest.mock("@mlbb/db/queries/emblems", () => ({
  findEmblemById: jest.fn(),
  listEmblems: jest.fn(),
}));

jest.mock("@mlbb/db/queries/items", () => ({
  findItemById: jest.fn(),
  listItems: jest.fn(),
}));

const listEmblemsMock = jest.mocked(listEmblems);
const findEmblemMock = jest.mocked(findEmblemById);
const listItemsMock = jest.mocked(listItems);
const findItemMock = jest.mocked(findItemById);

const emblem: EmblemRecord = {
  id: 1,
  name: "Main Emblem",
  img_src: "/emblem.png",
  attributes: ["HP +500", "ATK +20"],
};

const item: ItemRecord = {
  id: 65,
  name: "Antique Cuirass",
  display_name: "Antique Cuirass",
  category: "Defense",
  stats: { hp: 924, invalid: () => null },
  passive_name: "Deter",
  passive_type: "unique",
  passive_desc: "Reduces damage.",
  price_total: 2170,
  price_sell: 1302,
  sellable: 1,
  tags: "defense,health",
  image_path: "/item.png",
};

beforeEach(() => {
  jest.resetAllMocks();
  listEmblemsMock.mockResolvedValue([]);
  findEmblemMock.mockResolvedValue(null);
  listItemsMock.mockResolvedValue([]);
  findItemMock.mockResolvedValue(null);
});

describe("catalog services", () => {
  it("maps a full emblem page and raw id cursor", async () => {
    listEmblemsMock.mockResolvedValue([emblem, { ...emblem, id: 2 }]);

    const result = await emblemsApi.list({
      search: " Main ",
      sort: "name_asc",
      cursor: encodeCursor({ id: 10 }),
      limit: 2,
    });

    expect(listEmblemsMock).toHaveBeenCalledWith({
      search: "Main",
      sort: "name_asc",
      cursor: { id: 10 },
      limit: 2,
    });
    expect(result.items[0]?.attributes).toEqual([
      { label: "Attribute 1", value: "HP +500" },
      { label: "Attribute 2", value: "ATK +20" },
    ]);
    expect(result.nextCursor).toBe(encodeCursor({ id: 2 }));
  });

  it("returns emblem details or null", async () => {
    findEmblemMock.mockResolvedValue(emblem);

    await expect(emblemsApi.getById({ id: 1 })).resolves.toMatchObject({
      name: "Main Emblem",
    });
  });

  it("validates the allowlisted item category", async () => {
    await expect(
      itemsApi.list({ category: "Unknown" as never }),
    ).rejects.toBeInstanceOf(ApiValidationError);
    expect(listItemsMock).not.toHaveBeenCalled();
  });

  it("maps item JSON and a stable id page", async () => {
    listItemsMock.mockResolvedValue([item, { ...item, id: 66 }]);

    const result = await itemsApi.list({
      search: " Antique ",
      category: "Defense",
      sort: "id_asc",
      cursor: encodeCursor({ id: 10 }),
      limit: 2,
    });

    expect(listItemsMock).toHaveBeenCalledWith({
      search: "Antique",
      category: "Defense",
      sort: "id_asc",
      cursor: { id: 10 },
      limit: 2,
    });
    expect(result.items[0]).toMatchObject({
      id: 65,
      stats: { hp: 924, invalid: null },
      tags: "defense,health",
    });
    expect(result.nextCursor).toBe(encodeCursor({ id: 66 }));
  });

  it("preserves nullable item and emblem fields", async () => {
    findItemMock.mockResolvedValue({ ...item, image_path: null });

    await expect(itemsApi.getById({ id: 65 })).resolves.toMatchObject({
      image_path: null,
    });
  });
});
