import { Github, Linkedin, Mail } from "lucide-react";
import Link from "next/link";
import { getAllPosts } from "@mlbb/shared/blog";

const LINKS = [
  { href: "/hero-tier", label: "رده‌بندی هیروها" },
  { href: "/counter-pick", label: "کانتر پیک" },
  { href: "/heroes", label: "همه هیروها" },
  { href: "/emblem", label: "امبلم‌ها" },
  { href: "/blog", label: "وبلاگ" },
];

export async function Footer() {
  let guideCount: number | null = null;
  try {
    guideCount = (await getAllPosts({ published: true })).length;
  } catch {
    guideCount = null;
  }

  return (
    <footer className="mt-16 border-t border-dc-line bg-dc-surface">
      <div className="relative mx-auto max-w-7xl px-4 py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-dc-sand">
              درباره MLBB Hub
            </h2>
            <p className="max-w-[46ch] text-sm leading-7 text-dc-muted">
              آمار و رده‌بندی هیروهای موبایل لجندز، بر پایه داده‌های هر پچ. برای
              پیدا کردن هیرو، شمردن بیلد و بالا بردن رنک.
            </p>
          </div>

          <nav aria-label="پیوندهای سریع" className="space-y-4">
            <h2 className="text-lg font-bold text-dc-sand">
              پیوندهای سریع
            </h2>
            <ul className="space-y-3">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block text-sm text-dc-muted transition-colors hover:text-dc-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-4">
            <h2 className="text-lg font-bold text-dc-sand">
              ارتباط
            </h2>
            <div className="flex gap-2">
              <a
                href="mailto:ghafarweb@gmail.com"
                className="grid size-10 place-items-center border border-dc-line text-dc-muted transition-colors hover:border-dc-amber hover:text-dc-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
                title="ایمیل"
              >
                <Mail className="size-4" aria-hidden="true" />
                <span className="sr-only">ایمیل</span>
              </a>
              <a
                href="https://github.com/ehsanghaffar"
                target="_blank"
                rel="noopener noreferrer"
                className="grid size-10 place-items-center border border-dc-line text-dc-muted transition-colors hover:border-dc-amber hover:text-dc-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
                title="گیت‌هاب"
              >
                <Github className="size-4" aria-hidden="true" />
                <span className="sr-only">گیت‌هاب</span>
              </a>
              <a
                href="https://www.linkedin.com/in/ehsanghaffar"
                target="_blank"
                rel="noopener noreferrer"
                className="grid size-10 place-items-center border border-dc-line text-dc-muted transition-colors hover:border-dc-amber hover:text-dc-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
                title="لینکدین"
              >
                <Linkedin className="size-4" aria-hidden="true" />
                <span className="sr-only">لینکدین</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-dc-line pt-6 text-xs text-dc-muted md:flex-row">
          <p className="tabular-nums">
            © {new Date().getFullYear()} MLBB Hub
            {guideCount !== null
              ? ` · ${guideCount.toLocaleString("fa-IR")} راهنما`
              : null}
          </p>
          <p>
            ساخته شده توسط{" "}
            <a
              href="https://eindev.ir"
              target="_blank"
              rel="noopener noreferrer"
              className="text-dc-amber hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dc-amber"
            >
              عین
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
