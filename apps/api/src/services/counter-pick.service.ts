import { heroService } from "./hero.service.js"

export const counterPickService = {
  async getAll() {
    return heroService.getCounterPickData()
  }
}