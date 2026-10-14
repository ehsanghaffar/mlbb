"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpLeft, MessageSquare } from "lucide-react";
import { Dialog, DialogTrigger } from "@mlbb/ui/components/dialog";
import { cn } from "@mlbb/shared/utils";

/* The panel carries the markdown renderer, the composer and the button
   primitives. None of it is needed to render the homepage, so it is loaded
   only once the launcher has something to open. It stays mounted afterwards,
   which is what preserves the conversation across close/reopen. */
const AiChatDialogPanel = dynamic(
  () => import("@/components/ai-chat/ai-chat-dialog").then((module) => module.AiChatDialogPanel),
  { ssr: false },
);

/* Warms the chunk on hover/focus so the dialog can paint immediately. */
function preloadPanel() {
  void import("@/components/ai-chat/ai-chat-dialog");
}

/**
 * The homepage entry point for the MLBB assistant.
 *
 * Two affordances, one dialog, one conversation:
 *  - an inline card in the content flow, so the assistant is discoverable
 *    without scrolling and without a popup stealing attention on load;
 *  - a floating launcher that appears only once the card has scrolled out of
 *    view, so it helps rather than duplicates.
 *
 * Nothing here opens automatically — the chat always waits for a click. Both
 * buttons are real `DialogTrigger`s inside the dialog root, which is what
 * brings scroll lock, focus trapping, Escape-to-close and `aria-modal` with it.
 */
export function AiChatEntry() {
  const [open, setOpen] = useState(false);
  const [showLauncher, setShowLauncher] = useState(false);
  const cardRef = useRef<HTMLElement | null>(null);
  const cardTriggerRef = useRef<HTMLButtonElement | null>(null);
  const launcherTriggerRef = useRef<HTMLButtonElement | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const handleOpenChange = useCallback((next: boolean) => setOpen(next), []);

  /* Both buttons are `DialogTrigger`s sharing a single `triggerRef`, so Radix
     hands focus back to whichever mounted last. Remember the one actually
     pressed so focus lands where the user left off. */
  const rememberCardTrigger = useCallback(() => {
    lastTriggerRef.current = cardTriggerRef.current;
  }, []);
  const rememberLauncherTrigger = useCallback(() => {
    lastTriggerRef.current = launcherTriggerRef.current;
  }, []);
  const handleCloseAutoFocus = useCallback((event: Event) => {
    event.preventDefault();
    lastTriggerRef.current?.focus();
  }, []);

  useEffect(() => {
    const card = cardRef.current;
    /* Without IntersectionObserver there is no reliable way to tell when the
       card has left the viewport, so the launcher stays visible rather than
       never appearing. jsdom hits this branch in tests. */
    if (!card || typeof IntersectionObserver === "undefined") {
      setShowLauncher(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setShowLauncher(!entry.isIntersecting);
      },
      { rootMargin: "-88px 0px 0px 0px" },
    );
    observer.observe(card);
    return () => observer.disconnect();
  }, []);

  const launcherVisible = showLauncher && !open;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <section ref={cardRef} aria-labelledby="ai-entry-heading" className="dc-section">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[46ch]">
            <h2 id="ai-entry-heading" className="text-2xl font-bold text-dc-sand">
              هوش مصنوعی موبایل لجندز
            </h2>
            <p className="dc-prose mt-3">
              کانتر هیرو، بیلد مناسب رنک، امبلم و ترتیب درفت را بپرس؛ پاسخ‌ها فقط دربارهٔ موبایل لجندز است.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <DialogTrigger asChild>
              <button
                type="button"
                ref={cardTriggerRef}
                onClick={rememberCardTrigger}
                onMouseEnter={preloadPanel}
                onFocus={preloadPanel}
                className="dc-btn dc-btn-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
              >
                <MessageSquare className="size-4" aria-hidden="true" />
                شروع گفتگو
              </button>
            </DialogTrigger>
            <Link
              href="/ai-chat"
              className="dc-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
            >
              <ArrowUpLeft className="size-4" aria-hidden="true" />
              صفحهٔ کامل
            </Link>
          </div>
        </div>
      </section>

      {/* Docked above the mobile bottom nav, and out of the way while open. */}
      <DialogTrigger asChild>
        <button
          type="button"
          ref={launcherTriggerRef}
          onClick={rememberLauncherTrigger}
          onMouseEnter={preloadPanel}
          onFocus={preloadPanel}
          aria-label="باز کردن دستیار MLBB"
          aria-hidden={!launcherVisible}
          tabIndex={launcherVisible ? undefined : -1}
          className={cn(
            "fixed z-40 inline-flex items-center gap-2 border border-dc-amber bg-dc-ink px-4 py-3 text-sm font-semibold text-dc-amber shadow-lg transition-opacity duration-150",
            /* `_` becomes a space: `calc()` requires spaces around `+`. */
            "bottom-[calc(4.5rem+env(safe-area-inset-bottom))] end-4 md:bottom-6",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber",
            launcherVisible ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        >
          <MessageSquare className="size-5" aria-hidden="true" />
          <span className="sm:inline">هوش مصنوعی</span>
        </button>
      </DialogTrigger>

      <AiChatDialogPanel onCloseAutoFocus={handleCloseAutoFocus} />
    </Dialog>
  );
}
