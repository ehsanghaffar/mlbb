import {
  findCounterOptions,
  findHeroByName,
  findHeroMatchups,
  findHeroesByNames,
  listHeroes,
} from "@mlbb/db/queries/heroes";
import type { Page } from "../contracts/common.ts";
import type {
  CounterOptionsInput,
  CounterOptionDto,
  HeroBatchInput,
  HeroBatchResultDto,
  HeroDetailDto,
  HeroDetailInput,
  HeroListInput,
  HeroMatchupListInput,
  HeroPageDataDto,
  HeroRelationDto,
  HeroSummaryDto,
} from "../contracts/heroes.ts";
import {
  counterOptionsInputSchema,
  heroBatchInputSchema,
  heroDetailInputSchema,
  heroListInputSchema,
  heroMatchupListInputSchema,
} from "../contracts/heroes.ts";
import { executeDatabaseOperation } from "../internal/execution.ts";
import {
  mapCounterOption,
  mapHeroBatchResult,
  mapHeroDetail,
  mapHeroSummary,
  mapMatchup,
} from "../internal/mappers/heroes.ts";
import { createPage, decodeNumericCursor } from "../internal/pagination.ts";
import { parseInput } from "../internal/service.ts";
import { patchesApi } from "./patches.ts";

async function list(input: HeroListInput = {}): Promise<Page<HeroSummaryDto>> {
  const parsedInput = parseInput(heroListInputSchema, input);
  const records = await executeDatabaseOperation(() =>
    listHeroes({
      ...parsedInput,
      cursor: decodeNumericCursor(parsedInput.cursor),
    }),
  );

  return createPage(records, parsedInput.limit, records.map(mapHeroSummary));
}

async function getByName(
  input: HeroDetailInput,
): Promise<HeroDetailDto | null> {
  const parsedInput = parseInput(heroDetailInputSchema, input);
  const record = await executeDatabaseOperation(() =>
    findHeroByName(parsedInput.hero),
  );

  return record ? mapHeroDetail(record) : null;
}

async function getBatch(input: HeroBatchInput): Promise<HeroBatchResultDto> {
  const parsedInput = parseInput(heroBatchInputSchema, input);
  const names = [
    ...new Set(parsedInput.names.map((name) => name.trim().toLowerCase())),
  ];
  const result = await executeDatabaseOperation(() => findHeroesByNames(names));

  return mapHeroBatchResult(result);
}

async function getCounterOptions(
  input: CounterOptionsInput = {},
): Promise<CounterOptionDto[]> {
  const parsedInput = parseInput(counterOptionsInputSchema, input);
  const records = await executeDatabaseOperation(() =>
    findCounterOptions(parsedInput.limit),
  );

  return records.map(mapCounterOption);
}

async function getMatchups(
  input: HeroMatchupListInput,
): Promise<Page<HeroRelationDto>> {
  const parsedInput = parseInput(heroMatchupListInputSchema, input);
  const records = await executeDatabaseOperation(() =>
    findHeroMatchups({
      ...parsedInput,
      cursor: decodeNumericCursor(parsedInput.cursor),
    }),
  );

  return createPage(
    records,
    parsedInput.limit,
    records.map((record) => mapMatchup(record, parsedInput.relationType)),
  );
}

async function getPageData(input: HeroDetailInput): Promise<HeroPageDataDto> {
  const parsedInput = parseInput(heroDetailInputSchema, input);
  const record = await executeDatabaseOperation(() =>
    findHeroByName(parsedInput.hero),
  );

  if (!record) {
    return {
      hero: null,
      latestPatch: null,
      patchChanges: [],
    };
  }

  const latestPatch = await patchesApi.getLatest();
  if (!latestPatch) {
    return {
      hero: mapHeroDetail(record),
      latestPatch: null,
      patchChanges: [],
    };
  }

  const patchChanges = await patchesApi.listChanges({
    patchReleaseId: latestPatch.id,
    subjectType: "hero",
    subjectIdentifier: record.hero_name,
  });

  return {
    hero: mapHeroDetail(record),
    latestPatch,
    patchChanges: patchChanges.items,
  };
}

export const heroesApi = {
  list,
  getByName,
  getBatch,
  getCounterOptions,
  getMatchups,
  getPageData,
} as const;
