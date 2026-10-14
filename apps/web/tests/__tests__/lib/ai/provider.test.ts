import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { buildChatCompletionsUrl, getAiProviderConfig } from "@/lib/ai/config";
import {
  AiProviderError,
  createChatCompletion,
  toProviderMessages,
} from "@/lib/ai/provider";

const baseConfig = {
  baseUrl: "https://api.example.com/v1",
  apiKey: "test-key",
  model: "test-model",
  maxTokens: 500,
  timeoutMs: 5_000,
  rateLimitPerMinute: 10,
};

describe("buildChatCompletionsUrl", () => {
  it("handles trailing slashes and avoids duplicate path segments", () => {
    expect(buildChatCompletionsUrl("https://api.example.com/v1")).toBe(
      "https://api.example.com/v1/chat/completions",
    );
    expect(buildChatCompletionsUrl("https://api.example.com/v1/")).toBe(
      "https://api.example.com/v1/chat/completions",
    );
    expect(
      buildChatCompletionsUrl("https://api.example.com/v1/chat/completions"),
    ).toBe("https://api.example.com/v1/chat/completions");
    expect(buildChatCompletionsUrl("https://api.example.com")).toBe(
      "https://api.example.com/chat/completions",
    );
  });
});

describe("getAiProviderConfig", () => {
  const original = { ...process.env };

  afterEach(() => {
    process.env = { ...original };
  });

  it("returns null when required env vars are missing", () => {
    delete process.env.AI_BASE_URL;
    delete process.env.AI_API_KEY;
    delete process.env.AI_MODEL;
    expect(getAiProviderConfig()).toBeNull();
  });

  it("reads required and optional configuration", () => {
    process.env.AI_BASE_URL = "https://api.example.com/v1";
    process.env.AI_API_KEY = "secret";
    process.env.AI_MODEL = "gpt-test";
    process.env.AI_MAX_TOKENS = "250";
    process.env.AI_TIMEOUT_MS = "12000";
    process.env.AI_RATE_LIMIT_RPM = "5";

    expect(getAiProviderConfig()).toEqual({
      baseUrl: "https://api.example.com/v1",
      apiKey: "secret",
      model: "gpt-test",
      maxTokens: 250,
      timeoutMs: 12_000,
      rateLimitPerMinute: 5,
    });
  });
});

function mockFetchResponse(init: {
  ok: boolean;
  status?: number;
  json?: unknown;
  jsonError?: boolean;
}): Response {
  return {
    ok: init.ok,
    status: init.status ?? (init.ok ? 200 : 500),
    json: init.jsonError
      ? async () => {
          throw new Error("invalid json");
        }
      : async () => init.json,
  } as Response;
}

describe("createChatCompletion", () => {
  it("returns assistant content from a valid provider response", async () => {
    const fetchImpl = jest.fn<typeof fetch>().mockResolvedValue(
      mockFetchResponse({
        ok: true,
        json: { choices: [{ message: { content: "  پاسخ تست  " } }] },
      }),
    );

    const result = await createChatCompletion(
      baseConfig,
      [{ role: "user", content: "سلام" }],
      fetchImpl,
    );

    expect(result.content).toBe("پاسخ تست");
    expect(fetchImpl).toHaveBeenCalledWith(
      "https://api.example.com/v1/chat/completions",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer test-key",
        }),
      }),
    );
  });

  it("maps HTTP errors without exposing upstream bodies", async () => {
    const fetchImpl = jest.fn<typeof fetch>().mockResolvedValue(
      mockFetchResponse({
        ok: false,
        status: 429,
        json: { error: "quota exceeded secret" },
      }),
    );

    await expect(
      createChatCompletion(
        baseConfig,
        [{ role: "user", content: "hi" }],
        fetchImpl,
      ),
    ).rejects.toMatchObject({
      name: "AiProviderError",
      kind: "http",
    });
  });

  it("rejects malformed JSON and missing content", async () => {
    const badJson = jest
      .fn<typeof fetch>()
      .mockResolvedValue(mockFetchResponse({ ok: true, jsonError: true }));
    await expect(
      createChatCompletion(
        baseConfig,
        [{ role: "user", content: "hi" }],
        badJson,
      ),
    ).rejects.toBeInstanceOf(AiProviderError);

    const missing = jest
      .fn<typeof fetch>()
      .mockResolvedValue(
        mockFetchResponse({ ok: true, json: { choices: [] } }),
      );
    await expect(
      createChatCompletion(
        baseConfig,
        [{ role: "user", content: "hi" }],
        missing,
      ),
    ).rejects.toMatchObject({ kind: "malformed" });
  });

  it("maps aborted requests to timeout errors", async () => {
    const fetchImpl = jest.fn<typeof fetch>().mockImplementation(() => {
      const error = new Error("aborted");
      error.name = "AbortError";
      return Promise.reject(error);
    });

    await expect(
      createChatCompletion(
        baseConfig,
        [{ role: "user", content: "hi" }],
        fetchImpl,
      ),
    ).rejects.toMatchObject({ kind: "timeout" });
  });
});

describe("toProviderMessages", () => {
  it("prepends system prompt and optional verified context", () => {
    expect(
      toProviderMessages(
        "system",
        [{ role: "user", content: "q" }],
        "verified block",
      ),
    ).toEqual([
      { role: "system", content: "system" },
      { role: "system", content: "verified block" },
      { role: "user", content: "q" },
    ]);
  });
});
