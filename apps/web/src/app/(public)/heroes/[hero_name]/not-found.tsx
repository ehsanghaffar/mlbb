import Link from "next/link"
import { Button } from "@mlbb/ui/components/button"
import { AlertCircle } from "lucide-react"

export default function NotFound() {
  return (
    <main className="flex-1 min-h-screen flex items-center justify-center">
      <div className="text-center space-y-6 px-4">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-destructive/10 border-2 border-destructive/20">
          <AlertCircle className="h-10 w-10 text-destructive" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-foreground">هیرو پیدا نشد</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            متاسفانه هیرو مورد نظر شما یافت نشد. لطفا از لیست تیرلیست هیروها یکی را انتخاب کنید.
          </p>
        </div>
        <Button asChild>
          <Link href="/hero-tier">بازگشت به تیرلیست</Link>
        </Button>
      </div>
    </main>
  )
}