import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface CounterHero {
  id: number
  hero_name: string
  img_src: string
  role: string[]
  lane: string[]
  speciality: string[]
  weighted_score: number
  tier: string
}

interface HeroCounterListProps {
  title: string
  heroes: CounterHero[]
  type: "counter" | "weak"
}

export function HeroCounterList({ title, heroes, type }: HeroCounterListProps) {
  return (
    <Card className="bg-slate-950 border-white/10 shadow-soft h-full">
      <CardHeader>
        <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
          <span className={`w-1 h-6 rounded-full ${type === "counter" ? "bg-green-500" : "bg-red-500"}`} />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {heroes.map((hero) => (
            <div key={hero.id} className="flex items-center gap-3 group">
              <div className="relative">
                <Avatar
                  className={`h-12 w-12 border-2 ${type === "counter" ? "border-green-500/30" : "border-red-500/30"}`}
                >
                  <AvatarImage src={hero.img_src || "/placeholder.svg"} alt={hero.hero_name} />
                  <AvatarFallback className="bg-slate-800 text-xs">{hero.hero_name[0]}</AvatarFallback>
                </Avatar>
                <div
                  className={`absolute -bottom-1 -right-1 text-[10px] px-1 rounded border ${
                    type === "counter"
                      ? "bg-green-950/80 border-green-500/50 text-green-400"
                      : "bg-red-950/80 border-red-500/50 text-red-400"
                  }`}
                >
                  {hero.tier}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-slate-200 truncate group-hover:text-primary transition-colors">
                    {hero.hero_name}
                  </h4>
                  <span className="text-xs font-mono text-slate-500">{hero.weighted_score.toFixed(1)}</span>
                </div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {hero.role.slice(0, 1).map((r) => (
                    <span
                      key={r}
                      className="text-[10px] text-slate-400 bg-slate-900 px-1 rounded border border-slate-800"
                    >
                      {r}
                    </span>
                  ))}
                  {hero.lane.slice(0, 1).map((l) => (
                    <span key={l} className="text-[10px] text-slate-500 px-1">
                      • {l}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
