/**
 * Step math for the shop tour.
 * Behaviour follows the Tour machine in chakra-ui/zag (MIT): a spotlight on one
 * target at a time, progress text, arrow keys, and Escape / skip to close.
 * https://zagjs.com/components/tour
 */

export type Rect = { x: number; y: number; width: number; height: number }

export type Padding = number | { x: number; y: number }

export type TourStepId = "deals" | "meter" | "ai-fill"

export type TourStep = {
  id: TourStepId
  title: string
  body: string
  padding: Padding
  radius: number
}

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: "deals",
    title: "Immer im Blick",
    body: "Lieferung und Mindestbestellwert bleiben in dieser Leiste, bis zur Kasse.",
    padding: { x: 0, y: 8 },
    radius: 16,
  },
  {
    id: "meter",
    title: "Mindestbestellwert",
    body: "Der Balken folgt dem Warenwert. Pfand zählt nicht mit. Ist er voll, ist die erste Lieferung gratis.",
    padding: { x: 8, y: 11 },
    radius: 999,
  },
  {
    id: "ai-fill",
    title: "Mit KI auffüllen",
    body: "Die Vorschläge schließen die Lücke. Du wählst, was in den Warenkorb kommt.",
    padding: 10,
    radius: 20,
  },
]

export type TourAction = "next" | "prev" | "close" | "none"

export function progressText(index: number, total: number) {
  return `${index + 1} von ${total}`
}

/** Right arrow advances, left arrow goes back, Escape closes. Arrows stop at the ends. */
export function actionForKey(key: string, index: number, total: number): TourAction {
  if (key === "Escape") return "close"
  if (key === "ArrowRight") return index < total - 1 ? "next" : "none"
  if (key === "ArrowLeft") return index > 0 ? "prev" : "none"
  return "none"
}

/**
 * The first spotlight has nothing to glide from, and reduced motion never glides.
 * Mirrors Zag's `data-instant` flag.
 */
export function spotlightSnaps(prefersReducedMotion: boolean, hasPreviousSpotlight: boolean) {
  return prefersReducedMotion || !hasPreviousSpotlight
}

export function spotlightRect(target: Rect, padding: Padding): Rect {
  const padX = typeof padding === "number" ? padding : padding.x
  const padY = typeof padding === "number" ? padding : padding.y
  return {
    x: target.x - padX,
    y: target.y - padY,
    width: target.width + padX * 2,
    height: target.height + padY * 2,
  }
}

export type TipSide = "top" | "bottom" | "left" | "right"

export type TipPlacement = {
  x: number
  y: number
  side: TipSide
  /** Offset of the arrow along the edge that faces the spotlight. */
  arrow: number
}

const MARGIN = 12
const GAP = 14

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max))
}

/**
 * Prefer below the spotlight, then above. When the target is too tall for
 * either, sit beside it so the tip does not cover the highlight.
 */
export function placeTip(
  spotlight: Rect,
  tip: { width: number; height: number },
  viewport: { width: number; height: number },
): TipPlacement {
  const maxX = Math.max(MARGIN, viewport.width - MARGIN - tip.width)
  const maxY = Math.max(MARGIN, viewport.height - MARGIN - tip.height)
  const below = spotlight.y + spotlight.height + GAP
  const above = spotlight.y - GAP - tip.height
  const right = spotlight.x + spotlight.width + GAP
  const left = spotlight.x - GAP - tip.width
  const fitsBelow = below + tip.height <= viewport.height - MARGIN
  const fitsAbove = above >= MARGIN
  const fitsRight = right + tip.width <= viewport.width - MARGIN
  const fitsLeft = left >= MARGIN

  let side: TipSide
  if (fitsBelow) side = "bottom"
  else if (fitsAbove) side = "top"
  else if (fitsRight || fitsLeft) {
    const roomRight = viewport.width - (spotlight.x + spotlight.width)
    const roomLeft = spotlight.x
    side = fitsRight && (roomRight >= roomLeft || !fitsLeft) ? "right" : "left"
  } else {
    const roomBelow = viewport.height - (spotlight.y + spotlight.height)
    side = roomBelow >= spotlight.y ? "bottom" : "top"
  }

  if (side === "left" || side === "right") {
    const x = side === "right" ? clamp(right, MARGIN, maxX) : clamp(left, MARGIN, maxX)
    const y = clamp(spotlight.y, MARGIN, maxY)
    const center = spotlight.y + Math.min(36, spotlight.height / 2)
    const arrow = clamp(center - y - 6, 18, Math.max(18, tip.height - 22))
    return { x, y, side, arrow }
  }

  const y = side === "bottom" ? clamp(below, MARGIN, maxY) : clamp(above, MARGIN, maxY)
  const x = clamp(spotlight.x, MARGIN, maxX)
  const center = spotlight.x + Math.min(28, spotlight.width / 2)
  const arrow = clamp(center - x - 6, 18, Math.max(18, tip.width - 22))
  return { x, y, side, arrow }
}
