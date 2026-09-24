import { describe, expect, it } from "@jest/globals";
import {
  heroBatchInputSchema,
  heroListInputSchema,
  heroMatchupListInputSchema,
  patchChangeListInputSchema,
  patchSnapshotInputSchema,
  type HeroListInput,
} from "../src/contracts/index.ts";

const validSnapshot = {
  label: "Session 42",
  source: "mobilelegends.com",
  replaceChanges: false,
  changes: [
    {
      subjectType: "hero",
      subjectIdentifier: "Miya",
      changeType: "buff",
      summary: "Adjustment",
    },
  ],
};

describe("contract schemas", () => {
  it("applies documented defaults and accepts allowlisted filters", () => {
    const input: HeroListInput = heroListInputSchema.parse({
      roles: ["Mage"],
      lanes: ["Mid Lane"],
      tiers: ["S"],
      limit: 25,
    });

    expect(input).toMatchObject({
      roles: ["Mage"],
      lanes: ["Mid Lane"],
      tiers: ["S"],
      sort: "score_desc",
      limit: 25,
    });
  });

  it("rejects invalid limits, filters, sorts, and relation types", () => {
    expect(heroListInputSchema.safeParse({ limit: 0 }).success).toBe(false);
    expect(heroListInputSchema.safeParse({ roles: ["Unknown"] }).success).toBe(
      false,
    );
    expect(heroListInputSchema.safeParse({ lanes: ["Unknown"] }).success).toBe(
      false,
    );
    expect(heroListInputSchema.safeParse({ tiers: ["S+"] }).success).toBe(
      false,
    );
    expect(heroListInputSchema.safeParse({ sort: "random" }).success).toBe(
      false,
    );
    expect(
      heroMatchupListInputSchema.safeParse({
        heroName: "Miya",
        relationType: "invalid",
      }).success,
    ).toBe(false);
    expect(
      patchChangeListInputSchema.safeParse({ sort: "random" }).success,
    ).toBe(false);
  });

  it("enforces the 50-name hero batch maximum", () => {
    expect(
      heroBatchInputSchema.safeParse({
        names: Array.from({ length: 50 }, (_, index) => `hero-${index}`),
      }).success,
    ).toBe(true);
    expect(
      heroBatchInputSchema.safeParse({
        names: Array.from({ length: 51 }, (_, index) => `hero-${index}`),
      }).success,
    ).toBe(false);
  });

  it("keeps mutation objects strict", () => {
    expect(patchSnapshotInputSchema.safeParse(validSnapshot).success).toBe(
      true,
    );
    expect(
      patchSnapshotInputSchema.safeParse({ ...validSnapshot, unexpected: true })
        .success,
    ).toBe(false);
    expect(
      patchSnapshotInputSchema.safeParse({
        ...validSnapshot,
        changes: [{ ...validSnapshot.changes[0], unexpected: true }],
      }).success,
    ).toBe(false);
  });
});
