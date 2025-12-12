import { FeatureCards } from "@/components/feature-cards"
import { HeroSection } from "@/components/hero-section"
import { LoadingSkeleton } from "@/components/loading-skeleton"
import { Suspense } from "react"

export default async function Home() {
  try {
    const baseUrl =
      process.env.URL || process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000"

    const response = await fetch(`${baseUrl}/api/heroes/tier`, {
      cache: "no-store",
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch heroes: ${response.status}`)
    }

    const metaHeros = await response.json()

    return (
      <main className="flex-1">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12 space-y-12">
          <HeroSection />
          <Suspense fallback={<LoadingSkeleton variant="card" count={6} />}>
            <FeatureCards metaHeros={metaHeros.data} />
          </Suspense>
        </div>
      </main>
    )
  } catch (error) {
    console.error("[v0] Error loading page:", error)
    return (
      <main className="flex-1">
        <div className="max-w-[1400px] mx-auto px-4 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-destructive">Error Loading Page</h1>
            <p className="text-muted-foreground mt-2">Failed to load hero data. Please try again later.</p>
          </div>
        </div>
      </main>
    )
  }
}
