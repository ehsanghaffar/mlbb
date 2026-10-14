import {
  describe,
  expect,
  it,
  jest,
  beforeEach,
  afterEach,
} from "@jest/globals";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { AiChatEntry } from "@/components/home/ai-chat-entry";

function mount() {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  act(() => {
    root.render(<AiChatEntry />);
  });
  const button = (label: string) =>
    [...host.querySelectorAll("button")].find((candidate) =>
      candidate.textContent?.includes(label),
    );

  return {
    host,
    button,
    unmount: () => {
      act(() => root.unmount());
      host.remove();
    },
  };
}

function okReply(content: string) {
  return jest.fn(
    async () =>
      ({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: { message: { role: "assistant", content }, usedVerifiedData: false },
        }),
      }) as Response,
  ) as unknown as typeof fetch;
}

/** Radix restores focus in a `setTimeout(…, 0)` after the scope unmounts. */
async function flushFocusRestore() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

async function openChat(button: (label: string) => HTMLButtonElement | undefined) {
  await act(async () => {
    /* A real click focuses the trigger first, which is what Radix later
       restores focus to on close. */
    button("شروع گفتگو")?.focus();
    button("شروع گفتگو")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true, cancelable: true }),
    );
  });
}

describe("AiChatEntry", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    Element.prototype.scrollIntoView = jest.fn();
    globalThis.fetch = okReply("پاسخ نمونه");
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    document.body.innerHTML = "";
    /* Radix leaves the scroll-lock marker on body after unmount. */
    document.body.removeAttribute("data-scroll-locked");
    jest.restoreAllMocks();
  });

  it("renders a non-intrusive inline entry point without opening on load", () => {
    const { button, unmount } = mount();

    expect(button("شروع گفتگو")).toBeDefined();
    expect(button("شروع گفتگو")?.getAttribute("aria-expanded")).toBe("false");
    /* Nothing opened itself. */
    expect(document.querySelector("[role=dialog]")).toBeNull();
    unmount();
  });

  it("offers the floating launcher with an accessible label", () => {
    const { host, unmount } = mount();
    const launcher = host.querySelector<HTMLButtonElement>(
      'button[aria-label="باز کردن دستیار MLBB"]',
    );
    expect(launcher).not.toBeNull();
    expect(launcher?.getAttribute("aria-haspopup")).toBe("dialog");
    unmount();
  });

  it("opens a labelled dialog that sends a tapped suggestion immediately", async () => {
    const { button, unmount } = mount();
    await openChat(button);

    const dialog = document.querySelector("[role=dialog]");
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).toContain("دستیار MLBB");
    expect(dialog?.textContent).toContain("دربارهٔ هیرو، کانتر، بیلد، امبلم");
    expect(
      dialog?.querySelector('[aria-label="بستن گفتگو"]'),
    ).not.toBeNull();

    const suggestion = [...(dialog?.querySelectorAll("button") ?? [])].find(
      (candidate) => candidate.textContent?.includes("Tigreal"),
    );
    await act(async () => {
      suggestion?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      );
    });

    await flushFocusRestore();

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    expect(dialog?.textContent).toContain("پاسخ نمونه");
    unmount();
  });

  it("keeps the conversation across close and reopen, then restores focus", async () => {
    const { button, unmount } = mount();
    await openChat(button);

    const suggestion = [
      ...(document.querySelector("[role=dialog]")?.querySelectorAll("button") ??
        []),
    ].find((candidate) => candidate.textContent?.includes("Fanny"));
    await act(async () => {
      suggestion?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      );
    });
    await act(async () => {});

    await act(async () => {
      document
        .querySelector('[aria-label="بستن گفتگو"]')
        ?.dispatchEvent(
          new MouseEvent("click", { bubbles: true, cancelable: true }),
        );
    });
    await flushFocusRestore();
    expect(document.querySelector("[role=dialog]")).toBeNull();

    /* Radix hands focus back to whatever had it when the dialog opened, so
       keyboard users land on the trigger rather than at the top of the page. */
    expect(document.activeElement?.tagName).toBe("BUTTON");
    expect(document.activeElement?.textContent).toContain("شروع گفتگو");

    await openChat(button);
    const reopened = document.querySelector("[role=dialog]");
    expect(reopened?.textContent).toContain("پاسخ نمونه");
    /* Reopening is not a fresh conversation, so no second request is made. */
    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    /* The composer takes focus as soon as the chat appears. */
    expect(document.activeElement?.tagName).toBe("TEXTAREA");
    unmount();
  });

  it("locks background scroll while the modal-style chat is open", async () => {
    const { button, unmount } = mount();
    expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);

    await openChat(button);
    expect(document.querySelector("[role=dialog]")).not.toBeNull();
    /* Radix's scroll-lock, so the homepage cannot scroll behind the chat. */
    expect(document.body.hasAttribute("data-scroll-locked")).toBe(true);

    await act(async () => {
      document
        .querySelector('[aria-label="بستن گفتگو"]')
        ?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    });
    expect(document.body.hasAttribute("data-scroll-locked")).toBe(false);
    unmount();
  });

  it("returns focus to the launcher when the launcher opened the chat", async () => {
    const { host, unmount } = mount();
    const launcher = host.querySelector<HTMLButtonElement>(
      'button[aria-label="باز کردن دستیار MLBB"]',
    );

    await act(async () => {
      launcher?.focus();
      launcher?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true }),
      );
    });
    expect(document.activeElement?.tagName).toBe("TEXTAREA");

    await act(async () => {
      document
        .querySelector('[aria-label="بستن گفتگو"]')
        ?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
    });
    await flushFocusRestore();

    /* Both buttons are DialogTriggers over one shared ref, so this asserts the
       entry points remember which one was actually pressed. */
    expect(document.activeElement).toBe(launcher);
    expect(document.querySelector("[role=dialog]")).toBeNull();
    unmount();
  });
});