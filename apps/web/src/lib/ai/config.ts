export interface AiProviderConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  maxTokens: number;
  timeoutMs: number;
  rateLimitPerMinute: number;
}

function readPositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getAiProviderConfig(): AiProviderConfig | null {
  const baseUrl = process.env.AI_BASE_URL?.trim();
  const apiKey = process.env.AI_API_KEY?.trim();
  const model = process.env.AI_MODEL?.trim();

  if (!baseUrl || !apiKey || !model) {
    return null;
  }

  return {
    baseUrl,
    apiKey,
    model,
    maxTokens: readPositiveInt(process.env.AI_MAX_TOKENS, 1000),
    timeoutMs: readPositiveInt(process.env.AI_TIMEOUT_MS, 30_000),
    rateLimitPerMinute: readPositiveInt(process.env.AI_RATE_LIMIT_RPM, 10),
  };
}

/** Join base URL with /chat/completions without duplicating path segments. */
export function buildChatCompletionsUrl(baseUrl: string): string {
  const trimmed = baseUrl.replace(/\/+$/, "");
  if (/\/chat\/completions$/i.test(trimmed)) {
    return trimmed;
  }
  return `${trimmed}/chat/completions`;
}
