import { Router } from "express"
import { emblemController } from "../controllers/emblem.controller.js"

const router: Router = Router()

router.get("/", emblemController.getAll)

export const emblemRouter: Router = router