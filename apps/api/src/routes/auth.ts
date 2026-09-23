import { Router, type Request, type Response } from "express"
import { handlers } from "../config/auth.js"
import { asyncHandler } from "../middleware/error-handler.js"
import { authLimiter } from "../middleware/rate-limit.js"

const router: Router = Router()

router.use(authLimiter)

router.all("/{*path}", asyncHandler(async (req: Request, res: Response) => {
  const url = new URL(req.originalUrl, `http://${req.headers.host}`)
  const request = new Request(url.toString(), {
    method: req.method,
    headers: req.headers as HeadersInit,
    body: req.method !== "GET" && req.method !== "HEAD" ? JSON.stringify(req.body) : undefined
  })
  const response = await handlers[req.method as keyof typeof handlers]?.(request as any)
  if (response) {
    response.headers.forEach((value, key) => res.setHeader(key, value))
    res.status(response.status)
    const body = await response.text()
    if (body) res.send(body)
  }
}))

export const authRouter: Router = router