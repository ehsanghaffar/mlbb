import { Request, Response } from "express"
import { tierService } from "../services/tier.service.js"
import { asyncHandler } from "../middleware/error-handler.js"

export const tierController = {
  getTierList: asyncHandler(async (_req: Request, res: Response) => {
    const data = await tierService.getTierList()
    res.json(data)
  })
}