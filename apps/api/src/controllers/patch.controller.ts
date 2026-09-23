import { Request, Response } from "express"
import { patchService } from "../services/patch.service.js"
import { asyncHandler } from "../middleware/error-handler.js"

export const patchController = {
  getLatest: asyncHandler(async (_req: Request, res: Response) => {
    const data = await patchService.getLatest()
    if (!data) {
      return res.status(404).json({ error: "No patch release found" })
    }
    res.json(data)
  }),

  getByLabel: asyncHandler(async (req: Request, res: Response) => {
    const { label } = req.params
    if (!label) {
      return res.status(400).json({ error: "Label parameter is required" })
    }
    const data = await patchService.getByLabel(label)
    if (!data) {
      return res.status(404).json({ error: "Patch release not found" })
    }
    res.json(data)
  }),

  getByHero: asyncHandler(async (req: Request, res: Response) => {
    const { heroName } = req.params
    if (!heroName) {
      return res.status(400).json({ error: "Hero name parameter is required" })
    }
    const data = await patchService.getByHero(heroName)
    res.json(data)
  })
}