import { Request, Response } from "express"
import { emblemService } from "../services/emblem.service.js"
import { asyncHandler } from "../middleware/error-handler.js"

export const emblemController = {
  getAll: asyncHandler(async (_req: Request, res: Response) => {
    const data = await emblemService.getAll()
    res.json(data)
  })
}