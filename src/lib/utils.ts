import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function absoluteUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_APP_URL}${path}`
}

/**
 * Utilities for RTL (Right-to-Left) support in Persian applications
 */

/**
 * Convert English numbers to Persian numbers
 */
export function toPersianNumber(num: number | string): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"]
  return String(num).replace(/\d/g, (digit) => persianDigits[Number.parseInt(digit)])
}

/**
 * Convert Persian numbers to English numbers
 */
export function toEnglishNumber(num: string): string {
  const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"]
  let result = num
  persianDigits.forEach((persianDigit, index) => {
    result = result.replace(new RegExp(persianDigit, "g"), String(index))
  })
  return result
}

/**
 * Format date to Persian locale
 */
export function formatPersianDate(date: Date): string {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date)
}

/**
 * Format number to Persian locale with thousand separators
 */
export function formatPersianNumber(num: number): string {
  return num.toLocaleString("fa-IR")
}

/**
 * Check if text direction should be RTL based on character content
 */
export function isRTL(text: string): boolean {
  const rtlChars = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/
  return rtlChars.test(text)
}

/**
 * Format relative time in Persian (e.g., "۲ ساعت پیش")
 */
export function formatPersianRelativeTime(date: Date): string {
  const rtf = new Intl.RelativeTimeFormat("fa-IR", { numeric: "auto" })
  const now = new Date()
  const diffInSeconds = Math.floor((date.getTime() - now.getTime()) / 1000)

  const intervals: { unit: Intl.RelativeTimeFormatUnit; seconds: number }[] = [
    { unit: "year", seconds: 31536000 },
    { unit: "month", seconds: 2592000 },
    { unit: "week", seconds: 604800 },
    { unit: "day", seconds: 86400 },
    { unit: "hour", seconds: 3600 },
    { unit: "minute", seconds: 60 },
    { unit: "second", seconds: 1 },
  ]

  for (const interval of intervals) {
    const value = Math.floor(Math.abs(diffInSeconds) / interval.seconds)
    if (value >= 1) {
      return rtf.format(diffInSeconds > 0 ? value : -value, interval.unit)
    }
  }

  return rtf.format(0, "second")
}

/**
 * Cache Logger Utilities
 *
 * Provides structured logging for cache operations (hits, misses, refreshes, errors)
 * Only logs when LOG_CACHE_EVENTS is enabled via environment variables
 */

type LogLevel = "info" | "warn" | "error"
type CacheEventType = "hit" | "miss" | "refresh" | "error" | "stale-fallback"

interface CacheLogContext {
  key: string
  event: CacheEventType
  source?: string
  duration?: number
  age?: number
  metadata?: Record<string, unknown>
}

/**
 * Format cache log message with consistent structure
 * @param context - Cache operation context
 * @param level - Log level (info, warn, error)
 */
function formatCacheLog(context: CacheLogContext, level: LogLevel): string {
  const timestamp = new Date().toISOString()
  const baseMsg = `[${timestamp}] [CACHE] [${context.event.toUpperCase()}] ${context.key}`

  const details: string[] = []
  if (context.source) details.push(`source=${context.source}`)
  if (context.duration !== undefined) details.push(`duration=${context.duration}ms`)
  if (context.age !== undefined) details.push(`age=${Math.floor(context.age / 1000)}s`)
  if (context.metadata) {
    details.push(`meta=${JSON.stringify(context.metadata)}`)
  }

  return details.length > 0 ? `${baseMsg} ${details.join(", ")}` : baseMsg
}

/**
 * Log cache operation event
 * Respects LOG_CACHE_EVENTS configuration
 *
 * @param context - Cache operation context
 * @param level - Log level (info, warn, error)
 */
export function cacheLogger(context: CacheLogContext, level: LogLevel = "info"): void {
  // Check if logging is enabled (dynamically, not at import time)
  try {
    const { LOG_CACHE_EVENTS } = require("./config")
    if (!LOG_CACHE_EVENTS) return
  } catch {
    // If config can't be loaded, default to logging
  }

  const message = formatCacheLog(context, level)

  switch (level) {
    case "info":
      console.log(message)
      break
    case "warn":
      console.warn(message)
      break
    case "error":
      console.error(message)
      break
  }
}

/**
 * Log cache hit event
 * @param key - Cache key that was hit
 * @param metadata - Additional metadata (duration, age, etc.)
 */
export function logCacheHit(key: string, metadata?: Record<string, unknown>): void {
  cacheLogger({ key, event: "hit", metadata }, "info")
}

/**
 * Log cache miss event
 * @param key - Cache key that was missed
 * @param metadata - Additional metadata
 */
export function logCacheMiss(key: string, metadata?: Record<string, unknown>): void {
  cacheLogger({ key, event: "miss", metadata }, "info")
}

/**
 * Log cache refresh event
 * @param key - Cache key being refreshed
 * @param source - Source of the refresh (e.g., "parse-bot", "manual")
 * @param metadata - Additional metadata (duration, etc.)
 */
export function logCacheRefresh(
  key: string,
  source: string,
  metadata?: Record<string, unknown>
): void {
  cacheLogger({ key, event: "refresh", source, metadata }, "info")
}

/**
 * Log cache error event
 * @param key - Cache key that failed
 * @param error - Error message or error object
 * @param metadata - Additional metadata
 */
export function logCacheError(
  key: string,
  error: string | Error,
  metadata?: Record<string, unknown>
): void {
  const errorMsg = error instanceof Error ? error.message : error
  cacheLogger(
    { key, event: "error", metadata: { ...metadata, error: errorMsg } },
    "error"
  )
}

/**
 * Log stale fallback event (serving old cache when API fails)
 * @param key - Cache key
 * @param age - Age of the stale data in seconds
 * @param metadata - Additional metadata
 */
export function logStaleFallback(
  key: string,
  age?: number,
  metadata?: Record<string, unknown>
): void {
  cacheLogger(
    { key, event: "stale-fallback", age, metadata },
    "warn"
  )
}
