"use client"

import { useRouter } from "next/navigation"
import { RotateCcw } from "lucide-react"
import { toast } from "sonner"
import { useShop } from "@/lib/shop-store"

/** The cart survives a reload, so whoever shows the demo needs a way back to the first visit. */
export function RestartDemoButton({ className }: { className?: string }) {
  const router = useRouter()
  const { restartDemo } = useShop()

  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        restartDemo()
        router.push("/")
        window.scrollTo(0, 0)
        toast("Demo neu gestartet. Warenkorb und Postleitzahl sind wieder leer.")
      }}
    >
      <RotateCcw aria-hidden="true" className="size-3.5" />
      Restart demo
    </button>
  )
}
