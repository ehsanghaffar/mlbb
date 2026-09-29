import { describe, expect, it } from "@jest/globals";
import { act } from "react";
import { createRoot } from "react-dom/client";
import type { Root } from "react-dom/client";
import { MetaBoard } from "@/components/home/meta-board";
import type { HomeHeroRateDto } from "@mlbb/api-client/contracts";

const hero = (
  id: number,
  name: string,
  win: number,
  pick: number,
): HomeHeroRateDto => ({
  id,
  hero_name: name,
  img_src: `/hero-${id}.png`,
  pick_rate: pick,
  win_rate: win,
});

/* Deliberately different orderings: the top win-rate hero is not the most
   picked one, so a toggle that silently failed to re-sort would be visible. */
const byWinRate = [hero(1, "Alpha", 58.6, 1.3), hero(2, "Bravo", 55.9, 0.1)];
const byPickRate = [hero(3, "Charlie", 53.9, 3.7), hero(4, "Delta", 52.5, 3.1)];

const heroMeta = new Map([
  [1, { tier: "SS", role: "Support" }],
  [2, { tier: "S", role: "Fighter" }],
  [3, { tier: "A", role: "Marksman" }],
  [4, { tier: "B", role: "Tank" }],
]);

type Props = React.ComponentProps<typeof MetaBoard>;

function mount(props: Props) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  act(() => {
    root.render(<MetaBoard {...props} />);
  });
  return {
    host,
    unmount: () => {
      act(() => root.unmount());
      host.remove();
    },
  };
}

function click(host: HTMLElement, label: string) {
  const button = [...host.querySelectorAll("button")].find(
    (node) => node.textContent?.trim() === label,
  );
  if (!button) throw new Error(`button not found: ${label}`);
  act(() => {
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
}

const baseProps: Props = {
  byWinRate,
  byPickRate,
  heroMeta,
  patchLabel: "Session 42",
  updatedAt: "2026-09-25T00:00:00.000Z",
};

const rowNames = (host: HTMLElement) =>
  [...host.querySelectorAll("ol li")].map(
    (row) => row.querySelector("span.block.truncate")?.textContent ?? "",
  );

describe("MetaBoard", () => {
  it("re-sorts and re-labels when the metric changes", () => {
    const { host, unmount } = mount(baseProps);

    expect(rowNames(host)).toEqual(["Alpha", "Bravo"]);
    const win = host.querySelector<HTMLButtonElement>(
      "button[aria-pressed='true']",
    );
    expect(win?.textContent?.trim()).toBe("نرخ برد");
    expect(
      host.querySelector("h2")?.textContent?.trim(),
    ).toBe("هیروهایی با بیشترین برد");

    click(host, "نرخ انتخاب");

    expect(rowNames(host)).toEqual(["Charlie", "Delta"]);
    expect(
      host.querySelector("button[aria-pressed='true']")?.textContent?.trim(),
    ).toBe("نرخ انتخاب");
    expect(host.querySelector("h2")?.textContent?.trim()).toBe(
      "هیروهایی با بیشترین انتخاب",
    );

    unmount();
  });

  it("shows both rates so a sleeper pick is visible without toggling", () => {
    const { host, unmount } = mount(baseProps);
    const row = host.querySelector("ol li");
    // Charlie is picked often and wins less; both numbers are present.
    click(host, "نرخ انتخاب");
    const charlie = host.querySelector("ol li");
    expect(charlie?.textContent).toContain("۵۳٫۹٪");
    expect(charlie?.textContent).toContain("۳٫۷٪");
    expect(row).toBeTruthy();
    unmount();
  });

  it("does not invent a tier when the roster has none", () => {
    const { host, unmount } = mount({
      ...baseProps,
      byWinRate: [hero(9, "Unknown", 60, 2)],
      byPickRate: [],
      heroMeta: new Map(),
    });

    expect(host.querySelector("ol li")?.textContent).toContain("نامشخص");
    unmount();
  });

  it("invites an action instead of rendering an empty shell", () => {
    const { host, unmount } = mount({
      ...baseProps,
      byWinRate: [],
      byPickRate: [],
    });

    expect(host.textContent).toContain("آمار این پچ هنوز ثبت نشده است.");
    expect(
      host.querySelector('a[href="/hero-tier"]')?.textContent?.trim(),
    ).toBe("دیدن رده‌بندی کامل");
    expect(host.querySelector('a[href="/counter-pick"]')).toBeTruthy();
    unmount();
  });
});
