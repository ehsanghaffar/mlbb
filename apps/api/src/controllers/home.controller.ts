import { Request, Response } from "express"
import { homeService } from "../services/home.service.js"
import { asyncHandler } from "../middleware/error-handler.js"

export const homeController = {
  getHomeData: asyncHandler(async (_req: Request, res: Response) => {
    const data = await homeService.getHomeData()
    res.json(data)
  })
}