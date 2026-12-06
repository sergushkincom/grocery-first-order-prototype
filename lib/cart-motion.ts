// Cart motion: rolling quantity digits, a fixed-length price tween, and a
// measured height collapse.
//
// Adapted from interior (MIT) by ddoemonn, copyright (c) 2026 ozzy:
// https://github.com/ddoemonn/interior
//
// Their number stepper remounts only the glyphs that changed and rolls the
// new one in from the direction of the step. Show-more measures the content
// box and animates that pixel height. Count-ups use a fixed duration so they
// land when they say they will. prefers-reduced-motion skips the trip and
// keeps the final state. Those components run on motion/react springs; this
// file keeps the same rules with CSS keyframes and requestAnimationFrame.

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

/** Ease-out cubic. Fast at the start so a click answers immediately, soft at the end. */
export function easeOutCubic(t: number) {
  const x = clamp(t, 0, 1)
  return 1 - (1 - x) ** 3
}

export const ROLL_MS = 280
export const ROLL_OUT_MS = 160
export const PRICE_TWEEN_MS = 420
export const COLLAPSE_MS = 320
/** Leave the row mounted a moment after the height hits zero, then drop it. */
export const COLLAPSE_HOLD_MS = COLLAPSE_MS + 50
export const UNDO_MS = 3000

export type RollDirection = 1 | -1

export type DigitCell = {
  from: string | null
  to: string | null
  changed: boolean
}

function digitsOf(value: number) {
  return String(Math.max(0, Math.trunc(value))).split("")
}

/**
 * One cell per digit column, padded on the left.
 * `changed` is false when the glyph in that column stayed put, so it does not roll.
 * Direction is +1 when the quantity grew (the new glyph comes up from below).
 */
export function rollingCells(from: number, to: number): { direction: RollDirection; cells: DigitCell[] } {
  const direction: RollDirection = to < from ? -1 : 1
  const fromDigits = digitsOf(from)
  const toDigits = digitsOf(to)
  const width = Math.max(fromDigits.length, toDigits.length)
  const pad = (digits: string[]) =>
    Array.from({ length: width }, (_, index) => digits[index - (width - digits.length)] ?? null)

  const previous = pad(fromDigits)
  const next = pad(toDigits)
  const cells = previous.map((fromChar, index) => {
    const toChar = next[index]
    return { from: fromChar, to: toChar, changed: fromChar !== toChar }
  })
  return { direction, cells }
}

/** Whole cents. Lands on `to` at the end of the duration, and on `to` immediately when motion is reduced. */
export function tweenCents(
  from: number,
  to: number,
  elapsedMs: number,
  durationMs = PRICE_TWEEN_MS,
  reduced = false,
) {
  const start = Math.round(from)
  const end = Math.round(to)
  if (reduced || durationMs <= 0 || elapsedMs >= durationMs) return end
  if (elapsedMs <= 0) return start
  return Math.round(start + (end - start) * easeOutCubic(elapsedMs / durationMs))
}

/** Pixel height while a row collapses. Reduced motion is already shut. */
export function collapsePx(full: number, elapsedMs: number, durationMs = COLLAPSE_MS, reduced = false) {
  const height = Math.max(0, full)
  if (reduced || durationMs <= 0 || elapsedMs >= durationMs) return 0
  if (elapsedMs <= 0) return height
  return height * (1 - easeOutCubic(elapsedMs / durationMs))
}

/**
 * Animate an element's pixel height. `auto` measures the natural height first,
 * the same way interior's show-more animates a measured box rather than `height: auto`.
 * Writes styles from requestAnimationFrame so React does not render every frame.
 * Returns a cancel function. Reduced motion applies the final box before returning.
 */
export function animateElementHeight(
  el: HTMLElement,
  to: number | "auto",
  durationMs: number,
  reduced: boolean,
  onDone?: () => void,
) {
  const from = el.getBoundingClientRect().height
  let dest = typeof to === "number" ? to : from
  if (to === "auto") {
    const previous = el.style.height
    el.style.height = "auto"
    dest = el.getBoundingClientRect().height
    el.style.height = previous || `${from}px`
  }

  const known = Number(el.dataset.fullPx || "0")
  const full = Math.max(known, from, dest)
  if (full > 0) el.dataset.fullPx = String(full)

  const applyFinal = () => {
    if (to === "auto") {
      el.style.height = ""
      el.style.opacity = ""
      el.style.overflow = ""
      delete el.dataset.fullPx
    } else {
      el.style.height = "0px"
      el.style.opacity = "0"
      el.style.overflow = "hidden"
    }
    onDone?.()
  }

  if (reduced || durationMs <= 0 || Math.abs(dest - from) < 0.5) {
    applyFinal()
    return () => {}
  }

  el.style.overflow = "hidden"
  el.style.height = `${from}px`
  const start = performance.now()
  let raf = 0
  let stopped = false

  const tick = (now: number) => {
    if (stopped) return
    const t = Math.min(1, (now - start) / durationMs)
    const height = from + (dest - from) * easeOutCubic(t)
    el.style.height = `${height}px`
    el.style.opacity = full > 0 ? String(clamp(height / full, 0, 1)) : "1"
    if (t < 1) {
      raf = requestAnimationFrame(tick)
      return
    }
    applyFinal()
  }

  raf = requestAnimationFrame(tick)
  return () => {
    stopped = true
    cancelAnimationFrame(raf)
  }
}
