import { Sidebar } from "@/components/sidebar";
import { Header } from "@/components/header";
import { HeroSection } from "@/components/hero-section";
import { FeatureCards } from "@/components/feature-cards";

export default function Home() {
  return (
    <div className="min-h-screen bg-rich-black text-pure-white flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="flex-1">
          <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 space-y-12">
            {/* Hero section with title and navigation */}
            <HeroSection />

            <FeatureCards />
          </div>
        </main>

        <footer className="border-t border-white/10 py-6">
          <div className="max-w-[1400px] mx-auto px-4 lg:px-8 text-center">
            <p className="text-sm text-silver/60">
              {" "}
              راهنمای جامع موبایل لجند{" "}
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
