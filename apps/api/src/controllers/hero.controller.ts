import { Request, Response } from "express"
import { heroService } from "../services/hero.service.js"
import { asyncHandler } from "../middleware/error-handler.js"

export const heroController = {
  getByName: asyncHandler(async (req: Request, res: Response) => {
    const { heroName } = req.params
    if (!heroName) {
      return res.status(400).json({ error: "Hero parameter is required" })
    }
    const data = await heroService.getByName(heroName)
    res.json(data)
  }),

  getBatch: asyncHandler(async (req: Request, res: Response) => {
    const { ids } = req.query
    if (!ids || typeof ids !== "string") {
      return res.status(400).json({ error: "ids query parameter is required (comma-separated)" })
    }
    const names = ids.split(",").map(s => s.trim()).filter(Boolean)
    if (names.length === 0) {
      return res.status(400).json({ error: "At least one hero name is required" })
    }
    const data = await heroService.getBatch(names)
    res.json(data)
  }),

  getCounterPick: asyncHandler(async (_req: Request, res: Response) => {
    const data = await heroService.getCounterPickData()
    res.json({ success: true, message: "Fetched from API", data })
  })
}