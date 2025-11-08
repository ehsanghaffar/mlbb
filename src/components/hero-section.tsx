import { Button } from "./ui/button";

export function HeroSection() {
  return (
    <section className="text-center space-y-8 mb-12">
      <div className="space-y-4">
        <h1 className="font-bold bg-linear-to-r from-hero-gradient-start via-hero-gradient-mid to-hero-gradient-end bg-clip-text text-transparent glow-text-primary text-2xl md:text-4xl lg:text-5xl text-center">
          به دنیای موبایل لجندز خوش اومدی!
        </h1>
        <p className="text-base text-foreground/90 lg:text-xl">
        هیروهای مناسب برای تیم خود را انتخاب کن، بیلدهای مناسب بساز و ترکیب تیم برنده را پیدا کن.
        </p>
      </div>

      <div className="flex flex-col justify-center gap-4 lg:gap-2 lg:flex-row items-center">
        <Button
          variant="secondary"
          className="w-full lg:w-auto"
        >
کانتر هیروها
        </Button>
        <Button
          variant="secondary"
          className="w-full lg:w-auto"
        >
          رده بندی هیروها
        </Button>
        <Button
          variant="secondary"
          className="w-full lg:w-auto"
        >
          بیلدهای آیتم‌ها
        </Button>
        <Button
          variant="secondary"
          className="w-full lg:w-auto"
        >
          آمار هیروها
        </Button>
      </div>
    </section>
  )
}
