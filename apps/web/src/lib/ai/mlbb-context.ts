import { heroesApi } from "@mlbb/api-client";
import type { HeroRelationDto } from "@mlbb/api-client/contracts";

const COUNTER_HINT =
  /counter|کانتر|کانترپیک|ضد\s*هیرو|weak\s*against|matchup|مچ\s*آپ|مچاپ/i;

const STOP_WORDS = new Set([
  "the",
  "and",
  "for",
  "with",
  "against",
  "hero",
  "heroes",
  "mlbb",
  "mobile",
  "legends",
  "please",
  "what",
  "who",
  "how",
  "best",
  "good",
  "هیرو",
  "بهترین",
  "چیست",
  "چیه",
  "کدام",
  "مقابل",
  "علیه",
  "لطفا",
]);

function candidateTokens(text: string): string[] {
  const parts = text
    .split(/[\s,،.?!;:()[\]{}"'«»]+/u)
    .map((part) => part.trim())
    .filter((part) => part.length >= 3 && !STOP_WORDS.has(part.toLowerCase()));

  const candidates: string[] = [];
  for (let i = 0; i < parts.length; i += 1) {
    const single = parts[i]!;
    candidates.push(single);
    if (i + 1 < parts.length) {
      candidates.push(`${single} ${parts[i + 1]!}`);
    }
  }

  return [...new Set(candidates)].slice(0, 8);
}

function formatRelations(
  label: string,
  relations: HeroRelationDto[],
): string | null {
  if (relations.length === 0) return null;
  const lines = relations
    .slice(0, 8)
    .map(
      (relation) =>
        `- ${relation.hero_name} (tier ${relation.tier}, score ${relation.weighted_score.toFixed(1)})`,
    )
    .join("\n");
  return `${label}:\n${lines}`;
}

/**
 * Best-effort verified context from site matchup data.
 * Returns null when nothing useful can be resolved — the model then answers
 * from general knowledge and must acknowledge uncertainty.
 */
export async function buildVerifiedMlbbContext(
  latestUserMessage: string,
): Promise<string | null> {
  if (!COUNTER_HINT.test(latestUserMessage)) {
    return null;
  }

  const tokens = candidateTokens(latestUserMessage);
  if (tokens.length === 0) {
    return null;
  }

  try {
    // One batched lookup rather than a sequential getByName per candidate —
    // the earlier approach cost up to 8 serial DB round-trips per request.
    const batch = await heroesApi.getBatch({ names: tokens });

    if (batch.heroes.length === 0) {
      return null;
    }

    // Batch lookup is unordered; keep the original "earliest candidate wins"
    // behaviour so a stray bigram cannot outrank the explicit hero name.
    const heroName = tokens
      .map((token) =>
        batch.heroes.find(
          (hero) => hero.hero_name.toLowerCase() === token.toLowerCase(),
        ),
      )
      .find(Boolean)?.hero_name;

    if (!heroName) {
      return null;
    }

    const [counters, weakAgainst] = await Promise.all([
      heroesApi.getMatchups({
        heroName,
        relationType: "counters",
        limit: 8,
        sort: "score_desc",
      }),
      heroesApi.getMatchups({
        heroName,
        relationType: "weak_against",
        limit: 8,
        sort: "score_desc",
      }),
    ]);

    const sections = [
      formatRelations(
        `Verified site counters for ${heroName} (heroes that counter ${heroName})`,
        counters.items,
      ),
      formatRelations(
        `Verified site weak-against for ${heroName} (heroes ${heroName} struggles into)`,
        weakAgainst.items,
      ),
    ].filter(Boolean);

    if (sections.length === 0) {
      return null;
    }

    return [
      "Verified site data from MLBB Hub (not live patch data).",
      "Use this when answering counter/matchup questions and clearly distinguish it from general knowledge.",
      ...sections,
    ].join("\n\n");
  } catch (error) {
    console.error("[ai-chat] Failed to load verified MLBB context", error);
    return null;
  }
}
