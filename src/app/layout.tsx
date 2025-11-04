import type React from "react"
import type { Metadata } from "next"
import { Vazirmatn } from "next/font/google"
import "./globals.css"

const vazirmatn = Vazirmatn({ subsets: ["arabic", "latin"] })

export const metadata: Metadata = {
  title: "MLBB Hub | مرجع فارسی موبایل لجندز – آمار، بیلد و استراتژی قهرمان‌ها",
  description: "در MLBB Hub بیلدها، متاها، آمار و استراتژی‌های روز موبایل لجندز را بررسی کنید. بهترین قهرمان‌ها را انتخاب کنید، تیم بسازید و در هر نبرد برنده شوید.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fa" dir="rtl">
      <body className={`${vazirmatn.className} font-sans antialiased`}>
        {children}
      </body>
    </html>
  )
}
