import { api } from "@mlbb/api-client"
import type { MLBBHomeData, HeroTiersResponse, SingleHero, CounterPickHero, Emblem, PatchRelease, PatchChange } from "@mlbb/shared/types/mlbb-data"

export const homeApi = {
  get: () => api.get<MLBBHomeData>("/api/v1/home")
}

export const tierApi = {
  getList: () => api.get<HeroTiersResponse>("/api/v1/tiers")
}

export const heroesApi = {
  getByName: (heroName: string) => api.get<SingleHero>(`/api/v1/heroes/${encodeURIComponent(heroName)}`),
  getBatch: (names: string[]) => api.get<{ success: boolean; data: { heroes: SingleHero[]; count: number } }>("/api/v1/heroes/batch", { ids: names.join(",") }),
  getCounterPick: () => api.get<{ success: boolean; message: string; data: CounterPickHero[] }>("/api/v1/heroes/counter-pick")
}

export const emblemsApi = {
  getAll: () => api.get<{ success: boolean; message: string; data: Emblem[] }>("/api/v1/emblems")
}

export const patchesApi = {
  getLatest: () => api.get<PatchRelease | null>("/api/v1/patches/latest"),
  getByLabel: (label: string) => api.get<PatchRelease | null>(`/api/v1/patches/${encodeURIComponent(label)}`),
  getByHero: (heroName: string) => api.get<PatchChange[]>(`/api/v1/patches/hero/${encodeURIComponent(heroName)}`)
}

export const counterPickApi = {
  getAll: () => api.get<{ success: boolean; message: string; data: CounterPickHero[] }>("/api/v1/counter-pick")
}

export const authApi = {
  getSession: () => api.get<{ user: { id: string; name: string | null; email: string | null; image: string | null } | null; expires: string }>("/api/v1/auth/session"),
  signIn: (email: string, password: string) => api.post<{ user: { id: string; name: string | null; email: string | null; image: string | null } }>("/api/v1/auth/signin", { email, password }),
  signOut: () => api.post("/api/v1/auth/signout", {})
}