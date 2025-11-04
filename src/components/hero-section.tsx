export function HeroSection() {
  return (
    <section className="text-center space-y-8 mb-12">
      <div className="space-y-4">
        <h1 className="font-bold bg-linear-to-r from-hero-gradient-start via-hero-gradient-mid to-hero-gradient-end bg-clip-text text-transparent glow-text-primary text-2xl md:text-4xl lg:text-5xl text-center">
          به دنیای موبایل لجندز خوش اومدی!
        </h1>
        <p className="text-base text-foreground/90 lg:text-xl">
        قهرمان‌هات رو هوشمندانه انتخاب کن، بیلد درست بساز و ترکیب تیم برنده‌ت رو پیدا کن.
        </p>
      </div>

      <div className="flex flex-col justify-center gap-4 lg:gap-6 lg:flex-row items-center">
        <a
          href="/counter-picks"
          className="text-foreground/80 hover:text-foreground transition-colors font-medium text-sm"
        >
          ضدپیک‌ها
        </a>
        <a
          href="/hero-tiers"
          className="text-foreground/80 hover:text-foreground transition-colors font-medium text-sm"
        >
          رده‌بندی هیروها
        </a>
        <a
          href="/item-builds"
          className="text-foreground/80 hover:text-foreground transition-colors font-medium lg:text-base text-sm"
        >
          {"بیلد آیتم‌ها"}
        </a>
        <a
          href="/hero-statistics"
          className="text-foreground/80 hover:text-foreground transition-colors font-medium text-sm"
        >
          آمار هیروها
        </a>

      </div>
    </section>
  )
}
