import { z } from "zod";

export const MAX_USER_MESSAGE_CHARS = 1000;
export const MAX_ASSISTANT_MESSAGE_CHARS = 4000;
export const MAX_CONVERSATION_MESSAGES = 8;

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string(),
});

export const aiChatRequestSchema = z
  .object({
    messages: z.array(chatMessageSchema).min(1).max(MAX_CONVERSATION_MESSAGES),
  })
  .superRefine((value, ctx) => {
    const last = value.messages[value.messages.length - 1];
    if (!last || last.role !== "user") {
      ctx.addIssue({
        code: "custom",
        path: ["messages"],
        message: "The latest message must be from the user",
      });
      return;
    }

    for (let index = 0; index < value.messages.length; index += 1) {
      const message = value.messages[index]!;
      const trimmed = message.content.trim();

      if (message.role === "user" && trimmed.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["messages", index, "content"],
          message: "User messages must not be empty",
        });
      }

      if (message.role === "user" && trimmed.length > MAX_USER_MESSAGE_CHARS) {
        ctx.addIssue({
          code: "custom",
          path: ["messages", index, "content"],
          message: `User messages must be at most ${MAX_USER_MESSAGE_CHARS} characters`,
        });
      }

      // Assistant turns are replayed verbatim to the provider, so they are
      // capped too — otherwise a caller could smuggle megabytes of tokens
      // past the user-message limit and bill the upstream provider for them.
      if (trimmed.length > MAX_ASSISTANT_MESSAGE_CHARS) {
        ctx.addIssue({
          code: "custom",
          path: ["messages", index, "content"],
          message: `${message.role === "user" ? "User" : "Assistant"} messages must be at most ${
            message.role === "user"
              ? MAX_USER_MESSAGE_CHARS
              : MAX_ASSISTANT_MESSAGE_CHARS
          } characters`,
        });
      }
    }
  });

export type ChatMessage = z.output<typeof chatMessageSchema>;
export type AiChatRequest = z.output<typeof aiChatRequestSchema>;

/** Trim whitespace on content. Count and length limits are enforced by the schema. */
export function normalizeChatMessages(messages: ChatMessage[]): ChatMessage[] {
  return messages.map((message) => ({
    role: message.role,
    content: message.content.trim(),
  }));
}
