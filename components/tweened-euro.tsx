"use client"

import { useEffect, useRef, useState } from "react"
import { PRICE_TWEEN_MS, tweenCents } from "@/lib/cart-motion"
import { formatEUR } from "@/lib/format"
import { usePrefersReducedMotion } from "@/lib/reduced-motion"
import { cn } from "@/lib/utils"
import { Price } from "@/components/price"

function useTweenedCents(target: number) {
  const reduced = usePrefersReducedMotion()
  const [shown, setShown] = useState(target)
  const shownRef = useRef(target)

  if (reduced && shown !== target) setShown(target)

  useEffect(() => {
    if (reduced) {
      shownRef.current = target
      return
    }
    if (shownRef.current === target) return

    const from = shownRef.current
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const next = tweenCents(from, target, now - start, PRICE_TWEEN_MS, false)
      if (next !== shownRef.current) {
        shownRef.current = next
        setShown(next)
      }
      if (next !== target) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, reduced])

  return shown
}

type TweenedEuroProps = {
  cents: number
  prefix?: string
  /** Hide the amount from the accessibility tree. Use when a parent already names the price. */
  decorative?: boolean
  align?: "start" | "end"
  className?: string
}

/** A euro amount that eases from the previous cent value to the next. One text node, so the summary stays readable. */
export function TweenedEuro({ cents, prefix = "", decorative = false, align = "end", className }: TweenedEuroProps) {
  const shown = useTweenedCents(cents)
  const targetText = `${prefix}${formatEUR(cents)}`
  const shownText = `${prefix}${formatEUR(shown)}`
  const reserve =
    targetText.length === shownText.length ? undefined : `${Math.max(targetText.length, shownText.length)}ch`

  return (
    <span
      aria-hidden={decorative || undefined}
      className={cn(
        "inline-block whitespace-nowrap tabular-nums",
        align === "end" && "text-right",
        className,
      )}
      style={reserve ? { minWidth: reserve } : undefined}
    >
      {shownText}
    </span>
  )
}

type PriceSize = "sm" | "md" | "lg"

/** The big cart total. Digits tick; a screen reader hears the final amount. */
export function TweenedPrice({
  cents,
  size = "md",
  approx = false,
  className,
}: {
  cents: number
  size?: PriceSize
  approx?: boolean
  className?: string
}) {
  const shown = useTweenedCents(cents)
  return <Price cents={cents} displayCents={shown} size={size} approx={approx} className={className} />
}
