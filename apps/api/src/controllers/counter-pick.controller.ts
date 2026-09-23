import { Request, Response } from "express"
import { counterPickService } from "../services/counter-pick.service.js"
import { asyncHandler } from "../middleware/error-handler.js"

export const counterPickController = {
  getAll: asyncHandler(async (_req: Request, res: Response) => {
    const data = await counterPickService.getAll()
    res.json({ success: true, message: "Fetched from API", data })
  })
}