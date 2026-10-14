"use client";

import { useEffect, useRef, type FormEvent } from "react";
import { Loader2, Send, AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@mlbb/ui/components/button";
import { cn } from "@mlbb/shared/utils";
import { MAX_USER_MESSAGE_CHARS } from "@/lib/ai/schema";
import {
  EXAMPLE_QUESTIONS,
  type ChatConversation,
  type UiMessage,
} from "@/lib/ai/use-chat-conversation";
import { ChatMarkdown } from "@/components/ai-chat/chat-markdown";

export interface ChatSurfaceProps {
  conversation: ChatConversation;
  /**
   * `fill` stages the example in the composer (the dedicated /ai-chat page,
   * where the user is already sitting in the chat). `send` fires it straight
   * away, which is what an in-page launcher should do — a tap on a suggestion
   * has to feel like it started something.
   */
  exampleMode?: "fill" | "send";
  /** Keeps the composer label unique when two surfaces share the page. */
  inputId?: string;
  className?: string;
}

/**
 * Message list + composer for an MLBB conversation. Purely presentational: it
 * owns no chat state and never talks to the API, so the page route and the
 * homepage dialog render byte-identical chat behaviour.
 */
export function ChatSurface({
  conversation,
  exampleMode = "fill",
  inputId = "ai-chat-input",
  className,
}: ChatSurfaceProps) {
  const {
    messages,
    input,
    isLoading,
    error,
    isEmpty,
    canRetry,
    setInput,
    retry,
    submitText,
    handleSubmit,
    handleKeyDown,
    textareaRef,
  } = conversation;

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    /* `scrollIntoView` is optional-chained because jsdom does not implement
       it, and the scroll container — not the window — must move. */
    bottomRef.current?.scrollIntoView?.({ behavior: "smooth", block: "end" });
  }, [messages, isLoading, error]);

  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col border border-dc-line bg-dc-surface",
        className,
      )}
    >
      <div
        className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4 sm:p-5"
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
                    disabled={isLoading}
                    onClick={() => {
                      if (exampleMode === "send") {
                        submitText(question);
                      } else {
                        setInput(question);
                        textareaRef.current?.focus();
                      }
                    }}
                    className="w-full border border-dc-line bg-dc-ink px-3 py-2.5 text-start text-sm text-dc-sand transition-colors hover:border-dc-amber hover:text-dc-amber disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
                  >
                    {question}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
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
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {error}
            </span>
            {canRetry ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isLoading}
                onClick={retry}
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
          handleSubmit();
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          پیام شما
        </label>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <textarea
            id={inputId}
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
  );
}

function MessageBubble({ message }: { message: UiMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex", isUser ? "justify-start" : "justify-stretch")}>
      <div
        className={cn(
          "px-3.5 py-2.5 text-sm leading-7",
          isUser
            ? "max-w-[90%] border border-dc-amber/40 bg-dc-raised text-dc-sand"
            : "w-full max-w-full border border-dc-line bg-dc-ink text-dc-sand",
        )}
      >
        <span className="mb-1.5 flex items-center gap-2 text-[10px] font-medium text-dc-muted">
          {isUser ? "شما" : "دستیار"}
          {message.usedVerifiedData ? (
            <span className="border border-dc-amber/40 px-1.5 py-0.5 text-dc-amber">
              بر اساس داده‌های سایت
            </span>
          ) : null}
        </span>
        {isUser ? (
          <p className="whitespace-pre-wrap" dir="auto">
            {message.content}
          </p>
        ) : (
          <ChatMarkdown content={message.content} />
        )}
      </div>
    </div>
  );
}