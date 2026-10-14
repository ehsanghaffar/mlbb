"use client";

import { X } from "lucide-react";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@mlbb/ui/components/dialog";
import { ChatSurface } from "@/components/ai-chat/chat-surface";
import { useChatConversation } from "@/lib/ai/use-chat-conversation";

/**
 * Overrides shadcn's centred-dialog geometry wholesale. Every conflicting
 * utility is restated rather than hoped away, because `cn()` merges the two
 * class strings by Tailwind group and the later value wins.
 *
 * `100dvh` tracks the *dynamic* viewport, so the composer stays above the
 * on-screen keyboard as it opens and closes instead of leaving a dead band.
 * `minmax(0,1fr)` on the row track is what lets the message list actually
 * scroll instead of stretching the dialog past the fold.
 */
const PANEL_CLASSES = [
  /* Geometry: dock to the viewport instead of centring. */
  "inset-x-0 bottom-0 top-auto left-0 right-0 translate-x-0 translate-y-0",
  /* Phone: edge-to-edge and app-like, clearing the notch and the home bar. */
  "h-[100dvh] max-h-[100dvh] w-full max-w-none gap-0 overflow-hidden",
  "grid-rows-[auto_minmax(0,1fr)] rounded-none border-0 p-0 shadow-none",
  "pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
  /* Desktop: a floating window docked to the trailing edge, above the mobile
     bottom nav (hidden from `md` up) and clear of the sidebar. */
  "sm:inset-x-auto sm:bottom-5 sm:end-5 sm:left-auto sm:right-auto sm:top-auto",
  "sm:h-[min(38rem,80dvh)] sm:max-h-[80dvh] sm:w-[24rem] sm:max-w-[24rem]",
  "sm:border sm:border-dc-line sm:bg-dc-surface sm:shadow-2xl",
].join(" ");

export const AI_CHAT_DESCRIPTION =
  "دربارهٔ هیرو، کانتر، بیلد، امبلم و استراتژی موبایل لجندز بپرس.";

/**
 * The chat panel. It must be rendered inside a `Dialog` root — that is what
 * supplies body scroll lock (so the homepage cannot scroll behind a
 * modal-style chat), focus trapping, Escape-to-close, `aria-modal`, and focus
 * restoration onto the trigger that opened it.
 *
 * A single dialog serves both presentations: full-bleed on phones, a floating
 * window from `sm` up.
 *
 * The conversation is owned here, and this component stays mounted while the
 * dialog closes, so closing and reopening within the same page session keeps
 * the transcript. Nothing is persisted anywhere.
 */
export interface AiChatDialogPanelProps {
  /**
   * Overrides where focus lands when the dialog closes. Both entry points are
   * `DialogTrigger`s sharing one `triggerRef`, so Radix would hand focus to
   * whichever mounted last — which is not necessarily the one that was used.
   */
  onCloseAutoFocus?: (event: Event) => void;
}

export function AiChatDialogPanel({ onCloseAutoFocus }: AiChatDialogPanelProps) {
  const conversation = useChatConversation();

  return (
    <DialogContent
      showCloseButton={false}
      className={PANEL_CLASSES}
      onCloseAutoFocus={onCloseAutoFocus}
      onOpenAutoFocus={(event) => {
        /* Radix would focus the first tabbable node — the close button. The
           composer is what the user came here to type into. Focus stays on
           close because `DialogTrigger` handles restoration, not this scope. */
        event.preventDefault();
        conversation.textareaRef.current?.focus();
      }}
    >
      <DialogHeader className="gap-1 border-b border-dc-line p-4 text-start">
        <div className="flex items-start justify-between gap-3">
          <DialogTitle className="text-base font-bold text-dc-sand">
            گفتگوی هوش مصنوعی
          </DialogTitle>
          <DialogClose
            className="-ms-1 -me-1 inline-flex size-9 shrink-0 items-center justify-center border border-dc-line text-dc-muted transition-colors hover:border-dc-amber hover:text-dc-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
            aria-label="بستن گفتگو"
          >
            <X className="size-4" aria-hidden="true" />
          </DialogClose>
        </div>
        <DialogDescription className="text-xs leading-6 text-dc-muted">
          {AI_CHAT_DESCRIPTION}
        </DialogDescription>
      </DialogHeader>

      <ChatSurface
        conversation={conversation}
        exampleMode="send"
        inputId="ai-chat-dialog-input"
        className="border-0"
      />
    </DialogContent>
  );
}