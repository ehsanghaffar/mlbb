export function HeroSection() {
  return (
    <section className="w-full">
      <div className="mx-auto max-w-3xl text-center space-y-5">
        <h1 className="font-bold bg-linear-to-r from-hero-gradient-start via-hero-gradient-mid to-hero-gradient-end bg-clip-text text-transparent glow-text-primary text-3xl md:text-4xl lg:text-5xl leading-tight">
          به دنیای موبایل لجندز خوش اومدی!
        </h1>
        <p className="text-sm md:text-base lg:text-lg text-muted-foreground">
          هیروهای مناسب برای تیم خود را انتخاب کن، بیلدهای مناسب بساز و ترکیب تیم برنده را پیدا کن.
        </p>
      </div>
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
        <a
          href="/hero-tier"
          className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:bg-primary/90 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          شروع با هیروهای متا
        </a>
        <a
          href="/blog"
          className="inline-flex w-full sm:w-auto items-center justify-center rounded-lg border border-white/15 bg-background/40 px-5 py-2.5 text-sm font-medium text-foreground/90 shadow-soft transition-all hover:border-primary/40 hover:bg-white/5 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          خواندن راهنما و استراتژی
        </a>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs md:text-sm text-muted-foreground/90">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-success" />
          <span>به‌روزرسانی شده برای آخرین پچ</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 rounded-full bg-linear-to-r from-hero-gradient-start to-hero-gradient-end" />
          <span>روی انتخاب هیرو و ترکیب تیم تمرکز دارد</span>
        </div>
      </div>
    </section>
  );
}
