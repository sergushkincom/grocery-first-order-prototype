"use client"

import { Gift } from "lucide-react"
import { WELCOME_CREDIT } from "@/config"
import { useShop } from "@/lib/shop-store"

/**
 * The starting credit, in the page instead of over it. The minimum order and the
 * free first delivery are already in the deal bar above, so they are not repeated.
 */
export function WelcomeBanner() {
  const { deliveryStatus, setWelcomeOpen } = useShop()
  if (deliveryStatus !== "unknown") return null

  return (
    <section
      aria-labelledby="welcome-banner-title"
      className="flex flex-col gap-3 rounded-xl bg-card p-4 ring-1 ring-primary/25 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary">
          <Gift className="size-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold text-secondary-foreground">Für deine erste Bestellung</p>
          <h2 id="welcome-banner-title" className="text-lg font-extrabold leading-tight">
            {`${WELCOME_CREDIT.toLocaleString("de-DE")} € Startguthaben`}
          </h2>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setWelcomeOpen(true)}
        className="h-11 shrink-0 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Guthaben sichern & Lieferung prüfen
      </button>
    </section>
  )
}
