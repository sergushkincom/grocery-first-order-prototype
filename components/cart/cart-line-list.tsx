"use client"

import { useLayoutEffect, useRef, useState, type Ref } from "react"
import type { CartLine } from "@/lib/pricing"
import { COLLAPSE_MS, animateElementHeight } from "@/lib/cart-motion"
import { usePrefersReducedMotion } from "@/lib/reduced-motion"
import { useShop } from "@/lib/shop-store"
import { cn } from "@/lib/utils"
import { CartItemRow } from "@/components/cart/cart-item-row"

function useOrderedRows(lines: CartLine[], leaving: CartLine[]) {
  const liveIds = lines.map((line) => line.product.id)
  const leavingIds = leaving.map((line) => line.product.id)
  const [order, setOrder] = useState<string[]>(liveIds)
  const seen = new Set(order)
  const missing = [...liveIds, ...leavingIds].filter((id) => !seen.has(id))
  const sequence = missing.length > 0 ? [...order, ...missing] : order
  if (missing.length > 0) setOrder(sequence)

  const liveMap = new Map(lines.map((line) => [line.product.id, line]))
  const leaveMap = new Map(leaving.map((line) => [line.product.id, line]))
  return sequence
    .filter((id) => liveMap.has(id) || leaveMap.has(id))
    .map((id) => ({
      id,
      line: (liveMap.get(id) ?? leaveMap.get(id))!,
      leaving: !liveMap.has(id),
    }))
}

function CartSlot({
  line,
  leaving,
  enter,
  last,
}: {
  line: CartLine
  leaving: boolean
  enter: boolean
  last: boolean
}) {
  const ref = useRef<HTMLLIElement>(null)
  const reduced = usePrefersReducedMotion()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (leaving) return animateElementHeight(el, 0, COLLAPSE_MS, reduced)
    if (enter) {
      if (!el.style.height) {
        el.style.height = "0px"
        el.style.opacity = "0"
        el.style.overflow = "hidden"
      }
      return animateElementHeight(el, "auto", COLLAPSE_MS, reduced)
    }
    if (el.style.height) return animateElementHeight(el, "auto", COLLAPSE_MS, reduced)
  }, [leaving, enter, reduced])

  return (
    <li ref={ref} data-product={line.product.id} inert={leaving}>
      <div className={cn(!last && "border-b border-border")}>
        <CartItemRow line={line} frozen={leaving} />
      </div>
    </li>
  )
}

export function CartLineList({
  lines,
  leaving,
  collapseRows = true,
}: {
  lines: CartLine[]
  leaving: CartLine[]
  /** When the whole group is collapsing, the rows stay full height inside the clipping box. */
  collapseRows?: boolean
}) {
  const { expandingIds } = useShop()
  const liveIds = new Set(lines.map((line) => line.product.id))
  const extras = leaving.filter((line) => !liveIds.has(line.product.id))
  const rows = useOrderedRows(lines, extras)

  if (rows.length === 0) return null

  return (
    <ul>
      {rows.map((row, index) => (
        <CartSlot
          key={row.id}
          line={row.line}
          leaving={collapseRows && row.leaving}
          enter={expandingIds.includes(row.id)}
          last={index === rows.length - 1}
        />
      ))}
    </ul>
  )
}

export function CollapsingSection({
  collapsing,
  className,
  children,
  as: Tag = "div",
  ...props
}: Omit<React.ComponentProps<"div">, "as"> & {
  collapsing: boolean
  as?: "div" | "section"
}) {
  const ref = useRef<HTMLElement>(null)
  const reduced = usePrefersReducedMotion()

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    if (collapsing) return animateElementHeight(el, 0, COLLAPSE_MS, reduced)
    if (el.style.height) return animateElementHeight(el, "auto", COLLAPSE_MS, reduced)
  }, [collapsing, reduced])

  return (
    <Tag ref={ref as Ref<HTMLDivElement>} className={className} {...props}>
      {children}
    </Tag>
  )
}
