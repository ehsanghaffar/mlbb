import Link from "next/link";
import { Button } from "@mlbb/ui/components/button";
import { Home, Trophy, Gamepad2 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex-1 overflow-hidden">
      <div className="relative mx-auto max-w-350 px-4 py-12 lg:px-8">
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8">
          {/* 404 Visual */}
          <div className="relative">
            <h1 className="text-[120px] md:text-[180px] font-black bg-linear-to-b from-white/20 to-white/5 bg-clip-text text-transparent">
              404
            </h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-red-500/20 blur-xl animate-pulse" />
                <div className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/10 bg-linear-to-br from-red-500/20 to-red-600/10 backdrop-blur-sm">
                  <Gamepad2 className="h-10 w-10 text-red-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Error Message */}
          <div className="space-y-4 max-w-md">
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              صفحه یافت نشد
            </h2>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
              متأسفانه صفحه‌ای که به دنبال آن هستید وجود ندارد یا حذف شده است.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <Button
              asChild
              size="lg"
              className="h-12 gap-2 rounded-md bg-cyan-primary px-6 font-medium text-[#07111b] transition-colors hover:bg-cyan-bright"
            >
              <Link href="/">
                <Home className="h-5 w-5" />
                بازگشت به صفحه اصلی
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 gap-2 rounded-md border-white/10 bg-white/5 px-6 transition-colors hover:border-white/20 hover:bg-white/10"
            >
              <Link href="/hero-tier">
                <Trophy className="h-5 w-5 text-amber-400" />
                مشاهده رده‌بندی هیروها
              </Link>
            </Button>
          </div>

          {/* Quick Links */}
          <div className="pt-8 border-t border-white/10 w-full max-w-md">
            <p className="text-sm text-muted-foreground mb-4">
              یا از این لینک‌ها استفاده کنید:
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link
                href="/hero-tier"
                className="rounded-md border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition-colors hover:border-cyan-500/30 hover:bg-cyan-500/10 hover:text-cyan-300"
              >
                رده‌بندی هیروها
              </Link>
              <Link
                href="/blog"
                className="rounded-md border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 transition-colors hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-300"
              >
                وبلاگ
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}