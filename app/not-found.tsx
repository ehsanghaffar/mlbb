import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex-1">
      <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12">
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8">
          {/* 404 Visual */}
          <div className="relative">
            <h1 className="text-[120px] md:text-[180px] font-black text-transparent bg-clip-text bg-linear-to-r from-hero-gradient-start via-hero-gradient-mid to-hero-gradient-end opacity-20">
              404
            </h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-6xl">🎮</div>
            </div>
          </div>

          {/* Error Message */}
          <div className="space-y-4 max-w-md">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground">
              صفحه یافت نشد
            </h2>
            <p className="text-base md:text-lg text-muted-foreground">
              متأسفانه صفحه‌ای که به دنبال آن هستید وجود ندارد یا حذف شده است.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/">
                <Home className="ml-2" />
                بازگشت به صفحه اصلی
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href="/hero-tier">
                <Search className="ml-2" />
                مشاهده رده‌بندی هیروها
              </Link>
            </Button>
          </div>

          {/* Quick Links */}
          <div className="pt-8 border-t border-border w-full max-w-md">
            <p className="text-sm text-muted-foreground mb-4">
              یا از این لینک‌ها استفاده کنید:
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link
                href="/hero-tier"
                className="text-sm text-primary hover:text-primary/80 transition-colors"
              >
                رده‌بندی هیروها
              </Link>
              <span className="text-muted-foreground">•</span>
              <Link
                href="/counter-pick"
                className="text-sm text-primary hover:text-primary/80 transition-colors"
              >
                ضدپیک‌ها
              </Link>
              <span className="text-muted-foreground">•</span>
              <Link
                href="/item-build"
                className="text-sm text-primary hover:text-primary/80 transition-colors"
              >
                بیلد آیتم‌ها
              </Link>
              <span className="text-muted-foreground">•</span>
              <Link
                href="/hero-statistics"
                className="text-sm text-primary hover:text-primary/80 transition-colors"
              >
                آمار هیروها
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
