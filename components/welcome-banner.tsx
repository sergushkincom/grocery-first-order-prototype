"use client"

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
      className="flex flex-col gap-4 border-y border-border py-6 sm:flex-row sm:items-end sm:justify-between sm:gap-8"
    >
      <div>
        <p className="text-sm text-muted-foreground">Für deine erste Bestellung</p>
        <h2 id="welcome-banner-title" className="mt-1 text-3xl font-semibold tracking-tight">
          {`${WELCOME_CREDIT.toLocaleString("de-DE")} € Startguthaben`}
        </h2>
      </div>
      <button
        type="button"
        onClick={() => setWelcomeOpen(true)}
        className="h-11 shrink-0 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        Guthaben sichern & Lieferung prüfen
      </button>
    </section>
  )
}
