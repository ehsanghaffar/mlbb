import { Router } from "express"
import { homeController } from "../controllers/home.controller.js"

const router: Router = Router()

router.get("/", homeController.getHomeData)

export const homeRouter: Router = router