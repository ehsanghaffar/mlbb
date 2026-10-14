import { buildChatCompletionsUrl, type AiProviderConfig } from "./config";
import type { ChatMessage } from "./schema";

export class AiProviderError extends Error {
  constructor(
    message: string,
    readonly kind: "timeout" | "http" | "malformed" | "config",
  ) {
    super(message);
    this.name = "AiProviderError";
  }
}

export interface ProviderChatResult {
  content: string;
}

interface ChatCompletionResponse {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
}

export async function createChatCompletion(
  config: AiProviderConfig,
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  fetchImpl: typeof fetch = fetch,
): Promise<ProviderChatResult> {
  const url = buildChatCompletionsUrl(config.baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);

  try {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        messages,
        max_tokens: config.maxTokens,
        temperature: 0.4,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new AiProviderError(`Provider returned HTTP ${response.status}`, "http");
    }

    let payload: ChatCompletionResponse;
    try {
      payload = (await response.json()) as ChatCompletionResponse;
    } catch {
      throw new AiProviderError("Provider returned invalid JSON", "malformed");
    }

    // filter model thinking/reasoning
    const filteredChoices = payload.choices?.filter((choice) => choice.message?.content?.trim());
    if (!filteredChoices || filteredChoices.length === 0) {
      throw new AiProviderError("Provider response missing message content", "malformed");
    }
    const content = filteredChoices[0]?.message?.content?.trim() ?? "";
    return { content };
  } catch (error) {
    if (error instanceof AiProviderError) {
      throw error;
    }

    if (error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError")) {
      throw new AiProviderError("Provider request timed out", "timeout");
    }

    throw new AiProviderError("Provider request failed", "http");
  } finally {
    clearTimeout(timeout);
  }
}

export function toProviderMessages(
  systemPrompt: string,
  conversation: ChatMessage[],
  verifiedContext?: string | null,
): Array<{ role: "system" | "user" | "assistant"; content: string }> {
  const messages: Array<{
    role: "system" | "user" | "assistant";
    content: string;
  }> = [{ role: "system", content: systemPrompt }];

  if (verifiedContext?.trim()) {
    messages.push({
      role: "system",
      content: verifiedContext.trim(),
    });
  }

  for (const message of conversation) {
    messages.push({
      role: message.role,
      content: message.content,
    });
  }

  return messages;
}
