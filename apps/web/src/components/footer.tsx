import { Github, Linkedin, Mail, Heart, Gamepad2 } from "lucide-react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden border-t border-white/10 bg-linear-to-b from-slate-900/50 to-slate-950/80 backdrop-blur-sm">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -start-1/4 bottom-0 h-64 w-64 rounded-full bg-cyan-500/5 blur-[100px]" />
        <div className="absolute -end-1/4 bottom-0 h-64 w-64 rounded-full bg-purple-500/5 blur-[100px]" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* About Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10">
                <Gamepad2 className="h-4 w-4 text-cyan-400" />
              </div>
              <h3 className="font-bold text-white">درباره MLBB Hub</h3>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              MLBB Hub یک منبع جامع برای بازیکنان Mobile Legends: Bang Bang است که اطلاعات، راهنماها و اخبار به‌روز را ارائه می‌دهد.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-bold text-white">لینک‌های سریع</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/hero-tier" className="group flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-cyan-400">
                  <span className="h-1 w-1 rounded-full bg-cyan-500/50 transition-all group-hover:w-2 group-hover:bg-cyan-400" />
                  رده‌بندی هیروها
                </Link>
              </li>
              <li>
                <Link href="/blog" className="group flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-cyan-400">
                  <span className="h-1 w-1 rounded-full bg-cyan-500/50 transition-all group-hover:w-2 group-hover:bg-cyan-400" />
                  وبلاگ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-bold text-white">ارتباط با ما</h3>
            <div className="flex gap-3">
              <a
                href="mailto:ghafarweb@gmail.com"
                className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition-all duration-300 hover:border-cyan-500/30 hover:bg-cyan-500/10 hover:shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                title="ایمیل"
              >
                <Mail className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-cyan-400" />
              </a>
              <a
                href="https://github.com/ehsanghaffar"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition-all duration-300 hover:border-purple-500/30 hover:bg-purple-500/10 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]"
                title="گیت‌هاب"
              >
                <Github className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-purple-400" />
              </a>
              <a
                href="https://www.linkedin.com/in/ehsanghaffar"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 transition-all duration-300 hover:border-blue-500/30 hover:bg-blue-500/10 hover:shadow-[0_0_20px_rgba(59,130,246,0.2)]"
                title="لینکدین"
              >
                <Linkedin className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-blue-400" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 md:flex-row">
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            ساخته شده با
            <Heart className="h-3 w-3 text-red-500" />
            توسط
            <a href="https://eindev.ir" className="text-cyan-400 hover:underline" target="_blank" rel="noopener noreferrer">عین</a>
          </p>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} MLBB Hub - تمام حقوق محفوظ است</p>
        </div>
      </div>
    </footer>
  );
}
