import {
  parseRouteInput,
  routeErrorResponse,
  routeProblem,
  routeSuccess,
} from "@/lib/api";
import { getAiProviderConfig } from "@/lib/ai/config";
import { buildVerifiedMlbbContext } from "@/lib/ai/mlbb-context";
import { MLBB_SYSTEM_PROMPT } from "@/lib/ai/prompt";
import {
  AiProviderError,
  createChatCompletion,
  toProviderMessages,
} from "@/lib/ai/provider";
import { checkRateLimit } from "@/lib/ai/rate-limit";
import { aiChatRequestSchema, normalizeChatMessages } from "@/lib/ai/schema";

// Prisma-backed context lookup + outbound fetch: must not run on the Edge runtime.
// The provider call is bounded by AI_TIMEOUT_MS in the provider layer rather than
// `maxDuration`, so raising AI_TIMEOUT_MS cannot silently trip a platform cap.
export const runtime = "nodejs";

/**
 * Best-effort client identity for rate limiting.
 *
 * `x-forwarded-for` / `x-real-ip` are only trustworthy when a proxy you control
 * overwrites them. When exposed directly to the internet a caller can rotate
 * these headers per request and mint unlimited rate-limit buckets. Treat this
 * as abuse friction, not enforcement — see `.env.example`.
 */
function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

export async function POST(request: Request) {
  const config = getAiProviderConfig();
  if (!config) {
    return routeProblem("AI_NOT_CONFIGURED");
  }

  const rate = checkRateLimit(
    `ai-chat:${clientIp(request)}`,
    config.rateLimitPerMinute,
  );

  if (!rate.allowed) {
    return routeProblem("RATE_LIMITED", {
      headers: { "Retry-After": String(rate.retryAfterSeconds) },
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return routeProblem("VALIDATION_ERROR", {
      message: "Request body must be valid JSON",
    });
  }

  let messages;
  try {
    const parsed = parseRouteInput(aiChatRequestSchema, body);
    messages = normalizeChatMessages(parsed.messages);
  } catch (error) {
    return routeErrorResponse(error);
  }

  const latestUser = messages[messages.length - 1];
  if (!latestUser || latestUser.role !== "user") {
    return routeProblem("VALIDATION_ERROR");
  }

  const verifiedContext = await buildVerifiedMlbbContext(latestUser.content);

  try {
    const result = await createChatCompletion(
      config,
      toProviderMessages(MLBB_SYSTEM_PROMPT, messages, verifiedContext),
    );

    return routeSuccess({
      message: {
        role: "assistant" as const,
        content: result.content,
      },
      usedVerifiedData: Boolean(verifiedContext),
    });
  } catch (error) {
    if (error instanceof AiProviderError) {
      console.error("[ai-chat] Provider error", { kind: error.kind });
      return routeProblem(
        error.kind === "timeout" ? "AI_TIMEOUT" : "AI_UNAVAILABLE",
      );
    }

    console.error("[ai-chat] Unexpected error");
    return routeProblem("INTERNAL_ERROR");
  }
}
