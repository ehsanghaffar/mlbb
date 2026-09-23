import { Router } from "express"
import { patchController } from "../controllers/patch.controller.js"

const router: Router = Router()

router.get("/latest", patchController.getLatest)
router.get("/:label", patchController.getByLabel)
router.get("/hero/:heroName", patchController.getByHero)

export const patchRouter: Router = router