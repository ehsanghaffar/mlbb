import Link from "next/link";

/* Only routes that actually exist. The old grid advertised three tools as
   "coming soon" and pointed at "#". */
const TOOLS = [
  {
    href: "/hero-tier",
    title: "رده‌بندی هیروها",
    description: "همه هیروها با رده و امتیاز، فیلتر بر اساس نقش و لاین.",
  },
  {
    href: "/counter-pick",
    title: "کانتر پیک",
    description:
      "هیروی حریف را انتخاب کن، هیروهایی را ببین که مقابلش جواب می‌دهند.",
  },
  {
    href: "/heroes",
    title: "همه هیروها",
    description: "دسترسی به آمار، مهارت‌ها، بیلد و راهنمای هر هیرو.",
  },
  {
    href: "/emblem",
    title: "امبلم‌ها",
    description: "امبلم‌ها را با ویژگی‌هایشان ببین و برای هیروت انتخاب کن.",
  },
  {
    href: "/blog",
    title: "وبلاگ و راهنما",
    description: "تحلیل متا، راهنمای هیروها و استراتژی رنک.",
  },
  {
    href: "/ai-chat",
    title: "دستیار MLBB",
    description:
      "سوال‌های مربوط به هیرو، کانتر، بیلد و استراتژی را از دستیار بپرس.",
  },
];

export function ToolRail() {
  return (
    <section aria-labelledby="tools-heading" className="dc-section">
      <h2
        id="tools-heading"
        className="text-2xl font-bold text-dc-sand"
      >
        ابزارها
      </h2>

      <ul className="mt-6 border-t border-dc-line">
        {TOOLS.map((tool) => (
          <li key={tool.href} className="border-b border-dc-line">
            <Link
              href={tool.href}
              className="dc-tool focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
            >
              <span className="dc-tool-title text-base font-semibold text-dc-sand">
                {tool.title}
              </span>
              <span className="max-w-[68ch] text-sm leading-7 text-dc-muted">
                {tool.description}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
