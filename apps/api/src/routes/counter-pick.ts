import { Router } from "express"
import { counterPickController } from "../controllers/counter-pick.controller.js"

const router: Router = Router()

router.get("/", counterPickController.getAll)

export const counterPickRouter: Router = router