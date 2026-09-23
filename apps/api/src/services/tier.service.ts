import { heroService } from "./hero.service.js"

export const tierService = {
  async getTierList() {
    return heroService.getTierList()
  }
}