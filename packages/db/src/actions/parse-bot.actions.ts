"use server";

const PARSE_MLBB_API_BASE_URL =
  process.env.PARSE_MLBB_API_BASE_URL ||
  "https://api.parse.bot/scraper/574cbcf8-811b-4ed8-8128-c5e9a39efcc8";

export async function parseBotPost<T>(endpoint: string, body: unknown = {}) {
  const PARSE_API_KEY = process.env.PARSE_API_KEY;

  if (!PARSE_API_KEY) {
    throw new Error("Parse bot API key is not configured");
  }

  const headers = {
    "Content-Type": "application/json",
    "X-API-Key": PARSE_API_KEY,
  };

  const response = await fetch(`${PARSE_MLBB_API_BASE_URL}/${endpoint}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!response.ok) {
    const responseText = await response.text();
    throw new Error(
      `Parse bot request failed (${endpoint}): ${response.status} ${response.statusText} - ${responseText}`
    );
  }

  return response.json() as Promise<T>;
}
