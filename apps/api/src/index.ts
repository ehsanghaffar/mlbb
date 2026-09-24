import express, { Express, Router } from "express"
import helmet from "helmet"
import { apiLimiter } from "./middleware/rate-limit.js"
import { errorHandler } from "./middleware/error-handler.js"
import { authRouter } from "./routes/auth.js"
import { heroRouter } from "./routes/heroes.js"
import { tierRouter } from "./routes/tiers.js"
import { homeRouter } from "./routes/home.js"
import { emblemRouter } from "./routes/emblems.js"
import { patchRouter } from "./routes/patches.js"
import { counterPickRouter } from "./routes/counter-pick.js"

const app: Express = express()
const PORT = process.env.PORT || 3001

app.use(helmet())
// CORS is not needed: the API is served same-origin in production
// (via Vercel routing) and proxied via Next.js rewrites in development.
app.use(express.json())
app.use(apiLimiter)

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() })
})

app.use("/api/v1/auth", authRouter)
app.use("/api/v1/heroes", heroRouter)
app.use("/api/v1/tiers", tierRouter)
app.use("/api/v1/home", homeRouter)
app.use("/api/v1/emblems", emblemRouter)
app.use("/api/v1/patches", patchRouter)
app.use("/api/v1/counter-pick", counterPickRouter)

app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`API server running on http://localhost:${PORT}`)
})

export default app