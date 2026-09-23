import { Router } from "express"
import { tierController } from "../controllers/tier.controller.js"

const router: Router = Router()

router.get("/", tierController.getTierList)

export const tierRouter: Router = router