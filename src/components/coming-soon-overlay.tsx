"use client"

import { Sparkles } from "lucide-react"

interface ComingSoonOverlayProps {
  text?: string
  description?: string
  className?: string
}

export function ComingSoonOverlay({
  text = "بزودی",
  description = "این ویژگی به زودی در راه است",
  className = "",
}: ComingSoonOverlayProps) {
  return (
    <div className={`absolute inset-0 flex flex-col items-center justify-center z-30 ${className}`}>
      <div className="absolute inset-0 bg-linear-to-br from-cyan-400/10 via-teal-400/5 to-cyan-300/10 backdrop-blur-lg rounded-lg opacity-0 animate-pulse" />

      <div className="absolute top-8 right-8 w-24 h-24 rounded-full border border-cyan-300/30 backdrop-blur-md opacity-40" />
      <div className="absolute bottom-12 left-12 w-32 h-32 rounded-full border border-teal-300/20 backdrop-blur-md opacity-30" />
      <div className="absolute top-1/3 right-1/4 w-16 h-16 rounded-lg border border-cyan-400/25 backdrop-blur-md opacity-25 rotate-45" />

      <div className="relative z-40 bg-linear-to-br from-black/50 via-black/60 to-black/50 backdrop-blur-xl px-8 py-6 rounded-2xl border border-cyan-400/50 shadow-2xl">
        <div className="flex flex-col items-center gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-300 animate-spin" style={{ animationDuration: "3s" }} />
            <span className="text-lg font-bold bg-linear-to-r from-cyan-300 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              {text}
            </span>
            <Sparkles
              className="w-5 h-5 text-cyan-300 animate-spin"
              style={{ animationDuration: "3s", animationDirection: "reverse" }}
            />
          </div>
          {description && <p className="text-xs text-cyan-200/70 font-medium text-center">{description}</p>}
        </div>
      </div>
    </div>
  )
}
