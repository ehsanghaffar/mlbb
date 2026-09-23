import { Request, Response, NextFunction } from "express"
import { ZodError } from "zod"

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly message: string,
    public readonly details?: unknown
  ) {
    super(message)
    Object.setPrototypeOf(this, AppError.prototype)
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error("[ERROR]", err)

  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      details: err.flatten()
    })
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      details: err.details
    })
  }

  return res.status(500).json({
    error: "Internal server error"
  })
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<Response | void>
) {
  return (_req: Request, _res: Response, next: NextFunction) => {
    Promise.resolve(fn(_req, _res, next)).catch(next)
  }
}