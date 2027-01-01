"use client"

import { WELCOME_CREDIT } from "@/config"
import { useShop } from "@/lib/shop-store"
import { FoodMark } from "@/components/food-mark"

/**
 * The starting credit, in the page instead of over it. The minimum order and the
 * free first delivery are already in the deal bar above, so they are not repeated.
 */
export function WelcomeBanner() {
  const { deliveryStatus, setWelcomeOpen } = useShop()
  if (deliveryStatus !== "unknown") return null

  return (
    <section aria-labelledby="welcome-banner-title" className="coupon">
      <div className="coupon-main">
        <FoodMark src="/products/bananen.png" className="size-14 sm:size-16" />
        <div>
          <p className="font-condensed text-sm font-semibold uppercase tracking-[0.16em] text-secondary-foreground">
            Für deine erste Bestellung
          </p>
          <h2 id="welcome-banner-title" className="font-display text-3xl leading-none tracking-tight sm:text-4xl">
            {`${WELCOME_CREDIT.toLocaleString("de-DE")} € Startguthaben`}
          </h2>
        </div>
      </div>
      <div className="coupon-perf" aria-hidden="true" />
      <div className="coupon-stub">
        <button
          type="button"
          onClick={() => setWelcomeOpen(true)}
          className="h-11 w-full rounded-sm bg-foreground px-4 text-sm font-bold text-background transition-colors hover:bg-foreground/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:w-auto"
        >
          Guthaben sichern & Lieferung prüfen
        </button>
      </div>
    </section>
  )
}
