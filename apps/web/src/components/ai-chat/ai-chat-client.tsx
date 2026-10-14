"use client";

import { ChatSurface } from "@/components/ai-chat/chat-surface";
import { useChatConversation } from "@/lib/ai/use-chat-conversation";

/**
 * The dedicated `/ai-chat` route. It renders the same `ChatSurface` the
 * homepage dialog uses, so the chat exists in exactly one implementation.
 */
export function AiChatClient() {
  const conversation = useChatConversation();

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6" dir="rtl">
      <header className="space-y-3">
        <h1 className=" text-2xl font-bold text-dc-sand sm:text-3xl">
          چت با هوش مصنوعی موبایل لجندز
        </h1>
        <p className="dc-prose text-sm leading-7 text-dc-muted">
          فقط دربارهٔ موبایل لجندز بپرس: هیرو، مهارت، کانتر، بیلد، آیتم، امبلم،
          بتل‌اسپل و استراتژی. سوال‌های خارج از این حوزه پاسخ داده نمی‌شوند.
        </p>
      </header>

      <ChatSurface conversation={conversation} exampleMode="fill" />
    </div>
  );
}