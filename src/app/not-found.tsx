import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, Trophy, Gamepad2 } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex-1 relative overflow-hidden">
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-red-500/10 blur-[150px]" />
        <div className="absolute right-1/4 bottom-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-[150px]" />
      </div>

      <div className="relative max-w-350 mx-auto px-4 lg:px-8 py-12">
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
              className="group h-12 gap-2 rounded-xl bg-linear-to-r from-cyan-500 to-cyan-600 px-6 font-medium text-white shadow-lg shadow-cyan-500/25 transition-all duration-300 hover:shadow-cyan-500/40 hover:scale-[1.02]"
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
              className="group h-12 gap-2 rounded-xl border-white/10 bg-white/5 px-6 transition-all duration-300 hover:border-white/20 hover:bg-white/10"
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
                className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/80 transition-all hover:border-cyan-500/30 hover:bg-cyan-500/10 hover:text-cyan-400"
              >
                رده‌بندی هیروها
              </Link>
              <Link
                href="/blog"
                className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-white/80 transition-all hover:border-emerald-500/30 hover:bg-emerald-500/10 hover:text-emerald-400"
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