import { heroService } from "./hero.service.js"

export const homeService = {
  async getHomeData() {
    return heroService.getHomeData()
  }
}