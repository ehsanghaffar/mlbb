import { Router } from "express"
import { heroController } from "../controllers/hero.controller.js"

const router: Router = Router()

router.get("/:heroName", heroController.getByName)
router.get("/batch", heroController.getBatch)
router.get("/counter-pick", heroController.getCounterPick)

export const heroRouter: Router = router