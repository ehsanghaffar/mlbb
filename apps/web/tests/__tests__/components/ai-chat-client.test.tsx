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
import { AiChatClient } from "@/components/ai-chat/ai-chat-client";

function mount() {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  act(() => {
    root.render(<AiChatClient />);
  });
  return {
    host,
    unmount: () => {
      act(() => root.unmount());
      host.remove();
    },
  };
}

describe("AiChatClient", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    (
      globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
    ).IS_REACT_ACT_ENVIRONMENT = true;
    Element.prototype.scrollIntoView = jest.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it("shows an empty state with example questions", () => {
    const { host, unmount } = mount();
    expect(host.textContent).toContain("هنوز پیامی نیست");
    expect(host.textContent).toContain("کانترهای Tigreal چی هستن؟");
    unmount();
  });

  it("submits a message, shows loading, then renders the assistant reply", async () => {
    let resolveFetch:
      | ((value: {
          ok: boolean;
          status: number;
          json: () => Promise<unknown>;
        }) => void)
      | undefined;
    globalThis.fetch = jest.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    ) as typeof fetch;

    const { host, unmount } = mount();
    const textarea = host.querySelector("textarea");
    const form = host.querySelector("form");
    if (!textarea || !form) throw new Error("form controls missing");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      )?.set;
      setter?.call(textarea, "بیلد Fanny؟");
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });

    await act(async () => {
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });

    expect(host.textContent).toContain("در حال نوشتن پاسخ");
    expect(host.textContent).toContain("بیلد Fanny؟");

    await act(async () => {
      resolveFetch?.({
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: {
            message: { role: "assistant", content: "پاسخ نمونه" },
            usedVerifiedData: false,
          },
        }),
      });
    });

    expect(host.textContent).toContain("پاسخ نمونه");
    expect(host.textContent).not.toContain("در حال نوشتن پاسخ");
    unmount();
  });

  it("badges replies that were grounded in verified site data", async () => {
    globalThis.fetch = jest.fn(
      async () =>
        ({
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            data: {
              message: { role: "assistant", content: "پاسخ داده‌محور" },
              usedVerifiedData: true,
            },
          }),
        }) as Response,
    ) as typeof fetch;

    const { host, unmount } = mount();
    const textarea = host.querySelector("textarea");
    const form = host.querySelector("form");
    if (!textarea || !form) throw new Error("form controls missing");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      )?.set;
      setter?.call(textarea, "کانترهای Tigreal");
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });

    await act(async () => {
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });

    expect(host.textContent).toContain("بر اساس داده‌های سایت");
    unmount();
  });

  it("shows an error with retry when the API fails", async () => {
    globalThis.fetch = jest.fn(
      async () =>
        ({
          ok: false,
          status: 502,
          json: async () => ({
            success: false,
            code: "AI_UNAVAILABLE",
            error: "AI service is temporarily unavailable",
          }),
        }) as Response,
    ) as typeof fetch;

    const { host, unmount } = mount();
    const textarea = host.querySelector("textarea");
    const form = host.querySelector("form");
    if (!textarea || !form) throw new Error("form controls missing");

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      )?.set;
      setter?.call(textarea, "سوال تست");
      textarea.dispatchEvent(new Event("input", { bubbles: true }));
    });

    await act(async () => {
      form.dispatchEvent(
        new Event("submit", { bubbles: true, cancelable: true }),
      );
    });

    expect(host.textContent).toContain("سرویس پاسخ‌گویی موقتاً در دسترس نیست");
    expect(
      [...host.querySelectorAll("button")].some((button) =>
        button.textContent?.includes("تلاش مجدد"),
      ),
    ).toBe(true);
    unmount();
  });
});
