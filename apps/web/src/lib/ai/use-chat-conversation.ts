"use client";

import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { MAX_USER_MESSAGE_CHARS } from "@/lib/ai/schema";
import { toPersianChatError } from "@/lib/ai/error-messages";

export type ChatRole = "user" | "assistant";

export interface UiMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** Assistant turns only: whether site matchup data grounded this reply. */
  usedVerifiedData?: boolean;
}

export interface ApiSuccess {
  success: true;
  data: {
    message: { role: "assistant"; content: string };
    usedVerifiedData: boolean;
  };
}

export interface ApiFailure {
  success: false;
  code: string;
  error: string;
}

/**
 * Tappable starters. Both the dedicated /ai-chat page and the in-page dialog
 * render the same list so the entry point on the homepage promises exactly
 * what the full page delivers.
 */
export const EXAMPLE_QUESTIONS = [
  "کانترهای Tigreal چی هستن؟",
  "بیلد مناسب Fanny برای رنک چیه؟",
  "امبلم Assassin رو کی باید بگیرم؟",
  "در درفت اول هیرو فایتر ببرم یا مگ؟",
] as const;

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export interface ChatConversation {
  messages: UiMessage[];
  input: string;
  isLoading: boolean;
  error: string | null;
  /** False while the very first turn is still in flight. */
  isEmpty: boolean;
  canRetry: boolean;
  setInput: (value: string) => void;
  /** Re-runs the failed turn with the exact payload that failed. */
  retry: () => void;
  /** Sends `text` as a new user turn, then clears the composer. */
  submitText: (text: string) => void;
  handleSubmit: () => void;
  handleKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
}

/**
 * The only place chat state and `/api/ai-chat` traffic live. Every surface —
 * the `/ai-chat` route and the homepage dialog — drives this hook, so loading,
 * error, retry and duplicate-submission handling can never drift apart.
 *
 * `submitText` is synchronous on purpose: the optimistic user message is
 * appended before the request is awaited, which is what keeps the guard
 * against double submits honest even when React batches state updates.
 */
export function useChatConversation(): ChatConversation {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryPayload, setRetryPayload] = useState<UiMessage[] | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  /* `isLoading` alone is stale within a single tick: two clicks in the same
     frame would both read the pre-update value. A ref closes that window. */
  const inFlightRef = useRef(false);

  const sendMessages = useCallback(async (nextMessages: UiMessage[]) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setIsLoading(true);
    setError(null);
    setRetryPayload(null);

    try {
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({
            role,
            content,
          })),
        }),
      });

      const payload = (await response.json()) as ApiSuccess | ApiFailure;

      if (!response.ok || !payload.success) {
        const failure = payload as ApiFailure;
        setError(toPersianChatError(response.status, failure.code));
        setRetryPayload(nextMessages);
        return;
      }

      setMessages([
        ...nextMessages,
        {
          id: createId(),
          role: "assistant",
          content: payload.data.message.content,
          usedVerifiedData: payload.data.usedVerifiedData,
        },
      ]);
    } catch {
      setError("ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.");
      setRetryPayload(nextMessages);
    } finally {
      inFlightRef.current = false;
      setIsLoading(false);
    }
  }, []);

  const submitText = useCallback(
    (text: string) => {
      if (inFlightRef.current) return;

      const content = text.trim();
      if (!content) return;
      if (content.length > MAX_USER_MESSAGE_CHARS) {
        setError(`پیام نباید بیشتر از ${MAX_USER_MESSAGE_CHARS} کاراکتر باشد.`);
        return;
      }

      const userMessage: UiMessage = {
        id: createId(),
        role: "user",
        content,
      };
      const nextMessages = [...messages, userMessage];
      setMessages(nextMessages);
      setInput("");
      textareaRef.current?.focus();
      void sendMessages(nextMessages);
    },
    [messages, sendMessages],
  );

  const handleSubmit = useCallback(() => {
    submitText(input);
  }, [input, submitText]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      /* Enter sends; Shift+Enter keeps the newline. On touch keyboards the
         return key is the primary action, so nothing is intercepted there. */
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit],
  );

  const retry = useCallback(() => {
    if (!retryPayload) return;
    void sendMessages(retryPayload);
  }, [retryPayload, sendMessages]);

  return {
    messages,
    input,
    isLoading,
    error,
    isEmpty: messages.length === 0 && !isLoading,
    canRetry: retryPayload !== null,
    setInput,
    retry,
    submitText,
    handleSubmit,
    handleKeyDown,
    textareaRef,
  };
}