"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Loader2, Send, AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@mlbb/ui/components/button";
import { cn } from "@mlbb/shared/utils";
import { MAX_USER_MESSAGE_CHARS } from "@/lib/ai/schema";
import { toPersianChatError } from "@/lib/ai/error-messages";
import { ChatMarkdown } from "@/components/ai-chat/chat-markdown";

type ChatRole = "user" | "assistant";

interface UiMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** Assistant turns only: whether site matchup data grounded this reply. */
  usedVerifiedData?: boolean;
}

interface ApiSuccess {
  success: true;
  data: {
    message: { role: "assistant"; content: string };
    usedVerifiedData: boolean;
  };
}

interface ApiFailure {
  success: false;
  code: string;
  error: string;
}

const EXAMPLE_QUESTIONS = [
  "کانترهای Tigreal چی هستن؟",
  "بیلد مناسب Fanny برای رنک چیه؟",
  "امبلم Assassin رو کی باید بگیرم؟",
  "در درفت اول هیرو فایتر ببرم یا مگ؟",
];

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function AiChatClient() {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryPayload, setRetryPayload] = useState<UiMessage[] | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView?.({ behavior: "smooth", block: "end" });
  }, [messages, isLoading, error]);

  async function sendMessages(nextMessages: UiMessage[]) {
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
      setIsLoading(false);
    }
  }

  async function handleSubmit() {
    if (isLoading) return;

    const content = input.trim();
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
    await sendMessages(nextMessages);
  }

  function handleExample(question: string) {
    if (isLoading) return;
    setInput(question);
    textareaRef.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleSubmit();
    }
  }

  const isEmpty = messages.length === 0 && !isLoading;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6" dir="rtl">
      <header className="space-y-3">
        <h1 className="font-display text-2xl font-bold text-dc-sand sm:text-3xl">
          دستیار MLBB
        </h1>
        <p className="dc-prose text-sm leading-7 text-dc-muted">
          فقط دربارهٔ موبایل لجندز بپرس: هیرو، مهارت، کانتر، بیلد، آیتم، امبلم،
          بتل‌اسپل و استراتژی. سوال‌های خارج از این حوزه پاسخ داده نمی‌شوند.
        </p>
      </header>

      <div className="flex min-h-112 flex-col border border-dc-line bg-dc-surface">
        <div
          className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5"
          aria-live="polite"
        >
          {isEmpty ? (
            <div className="space-y-4 py-6">
              <p className="text-sm text-dc-muted">
                هنوز پیامی نیست. یکی از نمونه‌ها را انتخاب کن یا سوالت را بنویس:
              </p>
              <ul className="space-y-2">
                {EXAMPLE_QUESTIONS.map((question) => (
                  <li key={question}>
                    <button
                      type="button"
                      onClick={() => handleExample(question)}
                      className="w-full border border-dc-line bg-dc-ink px-3 py-2.5 text-start text-sm text-dc-sand transition-colors hover:border-dc-amber hover:text-dc-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
                    >
                      {question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex",
                  message.role === "user" ? "justify-start" : "justify-stretch",
                )}
              >
                <div
                  className={cn(
                    "px-3.5 py-2.5 text-sm leading-7",
                    message.role === "user"
                      ? "max-w-[90%] border border-dc-amber/40 bg-dc-raised text-dc-sand"
                      : "w-full max-w-full border border-dc-line bg-dc-ink text-dc-sand",
                  )}
                >
                  <span className="mb-1.5 flex items-center gap-2 text-[10px] font-medium text-dc-muted">
                    {message.role === "user" ? "شما" : "دستیار"}
                    {message.usedVerifiedData ? (
                      <span className="border border-dc-amber/40 px-1.5 py-0.5 text-dc-amber">
                        بر اساس داده‌های سایت
                      </span>
                    ) : null}
                  </span>
                  {message.role === "assistant" ? (
                    <ChatMarkdown content={message.content} />
                  ) : (
                    <p className="whitespace-pre-wrap" dir="auto">
                      {message.content}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}

          {isLoading ? (
            <div className="flex items-center gap-2 text-sm text-dc-muted">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              در حال نوشتن پاسخ…
            </div>
          ) : null}

          {error ? (
            <div
              role="alert"
              className="flex flex-col gap-3 border border-red-500/30 bg-red-950/30 p-3 text-sm text-red-200 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-start gap-2">
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                {error}
              </span>
              {retryPayload ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isLoading}
                  onClick={() => void sendMessages(retryPayload)}
                  className="shrink-0 border-dc-line bg-transparent text-dc-sand hover:border-dc-amber hover:text-dc-amber"
                >
                  <RotateCcw className="size-3.5" aria-hidden="true" />
                  تلاش مجدد
                </Button>
              ) : null}
            </div>
          ) : null}

          <div ref={bottomRef} />
        </div>

        <form
          className="border-t border-dc-line p-3 sm:p-4"
          onSubmit={(event: FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            void handleSubmit();
          }}
        >
          <label htmlFor="ai-chat-input" className="sr-only">
            پیام شما
          </label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <textarea
              id="ai-chat-input"
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              maxLength={MAX_USER_MESSAGE_CHARS}
              disabled={isLoading}
              placeholder="سوال MLBB خود را بنویسید…"
              dir="auto"
              className="min-h-18 flex-1 resize-y border border-dc-line bg-dc-ink px-3 py-2.5 text-sm text-dc-sand placeholder:text-dc-muted focus-visible:border-dc-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber disabled:opacity-60"
            />
            <Button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="h-11 shrink-0 bg-dc-amber text-dc-ink hover:bg-dc-amber-deep"
            >
              {isLoading ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="size-4" aria-hidden="true" />
              )}
              ارسال
            </Button>
          </div>
          <p className="mt-2 text-[11px] text-dc-muted">
            Enter برای ارسال · Shift+Enter برای خط جدید · حداکثر{" "}
            {MAX_USER_MESSAGE_CHARS} کاراکتر
          </p>
        </form>
      </div>
    </div>
  );
}
