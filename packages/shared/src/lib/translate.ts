"use server";

const RAPID_API_KEY = process.env.RAPID_API_KEY;
const TRANSLATE_URL = "https://deep-translate1.p.rapidapi.com/language/translate/v2";
const SOURCE_LANG = "en";
const TARGET_LANG = "fa";

const STATIC_TRANSLATIONS: Record<string, string> = {
  passive: "منفعل",
  active: "فعال",
  ultimate: "جادوی نهایی",
  skill: "مهارت",
};

const inFlight = new Map<string, Promise<string>>();

const normalize = (s: string) => s.trim().toLowerCase();

function assertConfig() {
  if (!RAPID_API_KEY) {
    throw new Error("RAPID_API_KEY is not configured");
  }
}

async function sleep(ms: number) {
  return new Promise(res => setTimeout(res, ms));
}

async function fetchWithRetry(
  body: unknown,
  retries = 3,
  backoffMs = 500
): Promise<string[]> {
  assertConfig();

  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(TRANSLATE_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "X-RapidAPI-Key": RAPID_API_KEY!,
        "X-RapidAPI-Host": "deep-translate1.p.rapidapi.com",
      },
      body: JSON.stringify(body),
    });
    if (res.status === 451) {
      console.log("Translate API failed: 451");
      throw new Error("Translate API failed: 451");
    }

    if (res.status === 429 && attempt < retries) {
      await sleep(backoffMs * (attempt + 1));
      continue;
    }

    if (!res.ok) {
      throw new Error(`Translate API failed: ${res.status}`);
    }

    const json = await res.json();
    const texts = json?.data?.translations?.translatedText;

    if (!Array.isArray(texts)) {
      throw new Error("Unexpected translation response format");
    }

    return texts;
  }

  throw new Error("Translation failed after retries");
}

export async function translateBatch(texts: string[]): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const unique = Array.from(new Set(texts.filter(Boolean)));

  for (const t of unique) {
    const key = normalize(t);
    if (STATIC_TRANSLATIONS[key]) {
      result[t] = STATIC_TRANSLATIONS[key];
    }
  }

  const missing: string[] = [];
  for (const t of unique) {
    if (result[t]) continue;
    missing.push(t);
  }

  if (missing.length === 0) return result;

  const toRequest: string[] = [];
  const pending: Promise<void>[] = [];

  for (const t of missing) {
    if (inFlight.has(t)) {
      pending.push(
        inFlight.get(t)!.then(v => {
          result[t] = v;
        })
      );
    } else {
      toRequest.push(t);
    }
  }

  if (toRequest.length > 0) {
    const requestPromise = (async () => {
      const translations = await fetchWithRetry({
        q: toRequest,
        source: SOURCE_LANG,
        target: TARGET_LANG,
      });

      return toRequest.reduce<Record<string, string>>((acc, t, i) => {
        acc[t] = translations[i] ?? t;
        return acc;
      }, {});
    })();

    for (const t of toRequest) {
      const p = requestPromise.then(map => map[t] ?? t);
      inFlight.set(t, p);

      pending.push(
        p.then(async translated => {
          result[t] = translated;
          inFlight.delete(t);
        }).catch(() => {
          result[t] = t;
          inFlight.delete(t);
        })
      );
    }
  }

  await Promise.all(pending);
  return result;
}

export async function translateToFarsi(text: string): Promise<string> {
  if (!text) return text;
  const map = await translateBatch([text]);
  return map[text] ?? text;
}

export async function translateSkillData(skill: {
  skill_name: string;
  skill_type: string;
  skill_description: string;
}) {
  const texts = [skill.skill_name, skill.skill_type, skill.skill_description];
  const map = await translateBatch(texts);

  return {
    translated_name: map[skill.skill_name] ?? skill.skill_name,
    translated_type: map[skill.skill_type] ?? skill.skill_type,
    translated_description: map[skill.skill_description] ?? skill.skill_description,
  };
}
