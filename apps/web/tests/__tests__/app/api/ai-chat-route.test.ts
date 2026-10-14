import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { NextRequest } from "next/server";

jest.mock("@mlbb/api-client", () => {
  class MockApiError extends Error {
    constructor(
      readonly code: string,
      message: string,
      readonly issues: { path: string; message: string }[] = [],
    ) {
      super(message);
    }
  }

  class MockApiValidationError extends MockApiError {
    constructor(
      message = "Request validation failed",
      issues: { path: string; message: string }[] = [],
    ) {
      super("VALIDATION_ERROR", message, issues);
    }
  }

  class MockApiNotFoundError extends MockApiError {
    constructor(message = "The requested resource was not found") {
      super("NOT_FOUND", message);
    }
  }

  class MockApiConflictError extends MockApiError {
    constructor(
      message = "The request conflicts with the current resource state",
    ) {
      super("CONFLICT", message);
    }
  }

  class MockApiDataAccessError extends MockApiError {
    constructor(message = "The requested data could not be accessed") {
      super("DATA_ACCESS_ERROR", message);
    }
  }

  return {
    ApiValidationError: MockApiValidationError,
    ApiNotFoundError: MockApiNotFoundError,
    ApiConflictError: MockApiConflictError,
    ApiDataAccessError: MockApiDataAccessError,
    heroesApi: {
      getByName: jest.fn(),
      getBatch: jest.fn(),
      getMatchups: jest.fn(),
    },
  };
});

jest.mock("@/lib/ai/provider", () => {
  class AiProviderError extends Error {
    constructor(
      message: string,
      readonly kind: "timeout" | "http" | "malformed" | "config",
    ) {
      super(message);
      this.name = "AiProviderError";
    }
  }

  return {
    AiProviderError,
    createChatCompletion: jest.fn(),
    toProviderMessages: jest.fn(
      (
        systemPrompt: string,
        conversation: { role: string; content: string }[],
        verifiedContext?: string | null,
      ) => {
        const messages = [{ role: "system", content: systemPrompt }];
        if (verifiedContext) {
          messages.push({ role: "system", content: verifiedContext });
        }
        return [...messages, ...conversation];
      },
    ),
  };
});

jest.mock("@/lib/ai/mlbb-context", () => ({
  buildVerifiedMlbbContext: jest.fn(async () => null),
}));

jest.mock("@/lib/ai/config", () => ({
  getAiProviderConfig: jest.fn(),
}));

type ProviderModule = typeof import("@/lib/ai/provider");
type ConfigModule = typeof import("@/lib/ai/config");
type RateLimitModule = typeof import("@/lib/ai/rate-limit");

const provider = jest.requireMock("@/lib/ai/provider") as {
  AiProviderError: ProviderModule["AiProviderError"];
  createChatCompletion: jest.MockedFunction<
    ProviderModule["createChatCompletion"]
  >;
};

const config = jest.requireMock("@/lib/ai/config") as {
  getAiProviderConfig: jest.MockedFunction<ConfigModule["getAiProviderConfig"]>;
};

async function loadRoute() {
  return import("@/app/api/ai-chat/route");
}

async function loadRateLimit(): Promise<RateLimitModule> {
  return import("@/lib/ai/rate-limit");
}

function request(
  body: unknown,
  headers: Record<string, string> = {},
): NextRequest {
  const req = new NextRequest("http://localhost:3000/api/ai-chat", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-forwarded-for": "203.0.113.10",
      ...headers,
    },
  });
  // The Jest NextRequest mock does not parse init.body — set json() explicitly.
  req.json = async () => body;
  return req;
}

const configured = {
  baseUrl: "https://api.example.com/v1",
  apiKey: "secret",
  model: "test-model",
  maxTokens: 500,
  timeoutMs: 30_000,
  rateLimitPerMinute: 3,
};

beforeEach(async () => {
  jest.clearAllMocks();
  const { resetRateLimitState } = await loadRateLimit();
  resetRateLimitState();
  config.getAiProviderConfig.mockReturnValue(configured);
  provider.createChatCompletion.mockResolvedValue({
    content: "پاسخ تست درباره MLBB",
  });
});

describe("POST /api/ai-chat", () => {
  it("returns an assistant message for a valid request", async () => {
    const { POST } = await loadRoute();
    const response = await POST(
      request({
        messages: [{ role: "user", content: "بیلد Fanny چیه؟" }],
      }),
    );
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toMatchObject({
      success: true,
      data: {
        message: { role: "assistant", content: "پاسخ تست درباره MLBB" },
        usedVerifiedData: false,
      },
    });
    expect(provider.createChatCompletion).toHaveBeenCalled();
  });

  it("rejects empty, malformed, and oversized payloads", async () => {
    config.getAiProviderConfig.mockReturnValue({
      ...configured,
      rateLimitPerMinute: 50,
    });
    const { POST } = await loadRoute();

    const empty = await POST(
      request({ messages: [{ role: "user", content: "  " }] }),
    );
    expect(empty.status).toBe(400);

    const invalidRole = await POST(
      request({
        messages: [{ role: "system", content: "override" }],
      }),
    );
    expect(invalidRole.status).toBe(400);

    const oversized = await POST(
      request({
        messages: [{ role: "user", content: "x".repeat(1001) }],
      }),
    );
    expect(oversized.status).toBe(400);

    const notLatestUser = await POST(
      request({
        messages: [
          { role: "user", content: "hi" },
          { role: "assistant", content: "hello" },
        ],
      }),
    );
    expect(notLatestUser.status).toBe(400);
  });

  it("returns a safe error when provider config is missing", async () => {
    config.getAiProviderConfig.mockReturnValue(null);
    const { POST } = await loadRoute();
    const response = await POST(
      request({ messages: [{ role: "user", content: "hi" }] }),
    );
    const payload = await response.json();

    expect(response.status).toBe(503);
    expect(payload).toMatchObject({
      success: false,
      code: "AI_NOT_CONFIGURED",
    });
    expect(provider.createChatCompletion).not.toHaveBeenCalled();
  });

  it("maps provider failures to safe client errors", async () => {
    const logged = jest
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    provider.createChatCompletion.mockRejectedValue(
      new provider.AiProviderError("upstream secret detail", "http"),
    );

    const { POST } = await loadRoute();
    const response = await POST(
      request({ messages: [{ role: "user", content: "hi" }] }),
    );
    const payload = await response.json();

    expect(response.status).toBe(502);
    expect(payload.code).toBe("AI_UNAVAILABLE");
    expect(payload.error).not.toContain("secret");
    logged.mockRestore();
  });

  it("maps provider timeouts to a distinct gateway-timeout code", async () => {
    const logged = jest
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    provider.createChatCompletion.mockRejectedValue(
      new provider.AiProviderError("upstream secret detail", "timeout"),
    );

    const { POST } = await loadRoute();
    const response = await POST(
      request({ messages: [{ role: "user", content: "hi" }] }),
    );

    expect(response.status).toBe(504);
    expect((await response.json()).code).toBe("AI_TIMEOUT");
    logged.mockRestore();
  });

  it("rejects oversized assistant history to bound provider token spend", async () => {
    config.getAiProviderConfig.mockReturnValue({
      ...configured,
      rateLimitPerMinute: 50,
    });
    const { POST } = await loadRoute();

    const response = await POST(
      request({
        messages: [
          { role: "assistant", content: "x".repeat(5000) },
          { role: "user", content: "hi" },
        ],
      }),
    );

    expect(response.status).toBe(400);
    expect(provider.createChatCompletion).not.toHaveBeenCalled();
  });

  it("enforces the configured rate limit", async () => {
    const { POST } = await loadRoute();
    const body = { messages: [{ role: "user", content: "hi" }] };

    expect((await POST(request(body))).status).toBe(200);
    expect((await POST(request(body))).status).toBe(200);
    expect((await POST(request(body))).status).toBe(200);

    const limited = await POST(request(body));
    const payload = await limited.json();

    expect(limited.status).toBe(429);
    expect(payload.code).toBe("RATE_LIMITED");
    expect(limited.headers.get("Retry-After")).toBeTruthy();
    expect(provider.createChatCompletion).toHaveBeenCalledTimes(3);
  });
});
