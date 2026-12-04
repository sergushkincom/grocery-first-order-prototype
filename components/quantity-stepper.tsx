"use client"

import type { MouseEvent } from "react"
import { Minus, Plus, Trash2 } from "lucide-react"
import { MAX_QTY_PER_ITEM } from "@/config"
import { useShop } from "@/lib/shop-store"
import { thresholdCrossing } from "@/lib/minimum-threshold"
import { computeTotals } from "@/lib/pricing"
import { showProgressToast } from "@/components/progress-toast"
import { showRemovalToast } from "@/components/cart/removal-toast"
import { RollingDigits } from "@/components/rolling-digits"
import { cn } from "@/lib/utils"

type QuantityStepperProps = {
  productId: string
  productName: string
  variant?: "solid" | "outline"
  /** Shows a short progress-to-minimum toast after each add. */
  notifyOnAdd?: boolean
  /** Fires once per real increase, before the cart re-renders. */
  onAdded?: () => void
  /** Keeps this quantity on screen while the row collapses, ignoring the cart. */
  frozenQty?: number
  className?: string
}

export function QuantityStepper({
  productId,
  productName,
  variant = "solid",
  notifyOnAdd = false,
  onAdded,
  frozenQty,
  className,
}: QuantityStepperProps) {
  const { cart, increment: addOne, decrement, removeLine, restoreLine } = useShop()
  const qty = frozenQty ?? cart[productId] ?? 0
  const frozen = frozenQty !== undefined

  const increment = (id: string) => {
    if (qty >= MAX_QTY_PER_ITEM) return
    addOne(id)
    onAdded?.()
    if (notifyOnAdd) {
      const before = computeTotals(cart)
      const after = computeTotals({ ...cart, [id]: qty + 1 })
      showProgressToast(productName, after, thresholdCrossing(before.minReached, after.minReached))
    }
  }

  if (qty === 0 && variant === "solid") {
    return (
      <button
        type="button"
        onClick={() => increment(productId)}
        aria-label={`${productName} in den Warenkorb legen`}
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
          className,
        )}
      >
        <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
      </button>
    )
  }

  const solid = variant === "solid"
  const focusRing = solid
    ? "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    : "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"

  const decrease = (event: MouseEvent<HTMLButtonElement>) => {
    if (frozen) return
    if (qty <= 1) {
      const line = removeLine(productId)
      if (line) showRemovalToast(line, () => restoreLine(line), event.detail === 0)
      return
    }
    decrement(productId)
  }

  return (
    <div
      role="group"
      aria-label={`Menge ${productName}`}
      className={cn(
        "flex h-10 shrink-0 items-center rounded-lg",
        solid ? "bg-primary text-primary-foreground" : "border border-input bg-card",
        className,
      )}
    >
      <button
        type="button"
        onClick={decrease}
        aria-disabled={frozen}
        aria-label={qty === 1 ? `${productName} entfernen` : `${productName}: eins weniger`}
        className={cn(
          "grid h-full w-9 place-items-center rounded-l-lg",
          focusRing,
          solid ? "hover:bg-black/10" : "hover:bg-muted",
        )}
      >
        {qty === 1 ? (
          <Trash2 className="size-4" strokeWidth={2.25} aria-hidden="true" />
        ) : (
          <Minus className="size-4" strokeWidth={2.5} aria-hidden="true" />
        )}
      </button>
      <span className="inline-flex min-w-6 items-center justify-center text-center text-sm font-bold leading-none tabular-nums" aria-live="polite">
        <span className="sr-only">{qty}</span>
        <RollingDigits value={qty} />
      </span>
      <button
        type="button"
        onClick={() => increment(productId)}
        disabled={qty >= MAX_QTY_PER_ITEM || frozen}
        aria-label={`${productName}: eins mehr`}
        className={cn(
          "grid h-full w-9 place-items-center rounded-r-lg disabled:opacity-40",
          focusRing,
          solid ? "hover:bg-black/10" : "hover:bg-muted",
        )}
      >
        <Plus className="size-4" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </div>
  )
}
