"use client"

import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import {
  TOUR_STEPS,
  actionForKey,
  placeTip,
  progressText,
  spotlightRect,
  spotlightSnaps,
  type Rect,
  type TipPlacement,
  type TourStepId,
} from "@/lib/shop-tour"
import { usePrefersReducedMotion } from "@/lib/reduced-motion"
import { useShop } from "@/lib/shop-store"
import { cn } from "@/lib/utils"

type Frame = { spot: Rect; place: TipPlacement }

type ShopTourContextValue = {
  open: boolean
  stepId: TourStepId | null
  contentRef: React.RefObject<HTMLDivElement | null>
  launcherRef: React.RefObject<HTMLButtonElement | null>
  start: () => void
}

const ShopTourContext = createContext<ShopTourContextValue | null>(null)

export function useShopTour() {
  const context = useContext(ShopTourContext)
  if (!context) throw new Error("useShopTour must be used inside ShopTourProvider")
  return context
}

const GLIDE =
  "transition-[top,left,width,height,border-radius] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"

function findTourTarget(stepId: TourStepId, allowFallback: boolean) {
  const selectors =
    stepId === "ai-fill"
      ? allowFallback
        ? ["[data-tour='ai-fill']", "[data-tour='ai-fill-trigger']"]
        : ["[data-tour='ai-fill']"]
      : [`[data-tour='${stepId}']`]
  for (const selector of selectors) {
    const found = document.querySelector<HTMLElement>(selector)
    if (found) return found
  }
  return null
}

function sameFrame(prev: Frame | null, next: Frame) {
  if (!prev || prev.place.side !== next.place.side) return false
  const before = [prev.spot.x, prev.spot.y, prev.spot.width, prev.spot.height, prev.place.x, prev.place.y, prev.place.arrow]
  const after = [next.spot.x, next.spot.y, next.spot.width, next.spot.height, next.place.x, next.place.y, next.place.arrow]
  return before.every((value, index) => Math.abs(value - after[index]) < 0.5)
}

function focusable(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")]
}

export function ShopTourProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const launcherRef = useRef<HTMLButtonElement | null>(null)
  const restoreFocusRef = useRef(false)

  const close = useCallback(() => {
    restoreFocusRef.current = true
    setOpen(false)
  }, [])

  const start = useCallback(() => {
    setStepIndex(0)
    setOpen(true)
  }, [])

  const next = useCallback(() => {
    setStepIndex((index) => Math.min(index + 1, TOUR_STEPS.length - 1))
  }, [])

  const prev = useCallback(() => {
    setStepIndex((index) => Math.max(index - 1, 0))
  }, [])

  useEffect(() => {
    if (open || !restoreFocusRef.current) return
    restoreFocusRef.current = false
    launcherRef.current?.focus()
  }, [open])

  const value = useMemo(
    () => ({
      open,
      stepId: open ? TOUR_STEPS[stepIndex].id : null,
      contentRef,
      launcherRef,
      start,
    }),
    [open, stepIndex, start],
  )

  return (
    <ShopTourContext.Provider value={value}>
      {children}
      <ShopTourOverlay
        open={open}
        stepIndex={stepIndex}
        contentRef={contentRef}
        onClose={close}
        onNext={next}
        onPrev={prev}
      />
    </ShopTourContext.Provider>
  )
}

function ShopTourOverlay({
  open,
  stepIndex,
  contentRef,
  onClose,
  onNext,
  onPrev,
}: {
  open: boolean
  stepIndex: number
  contentRef: React.RefObject<HTMLDivElement | null>
  onClose: () => void
  onNext: () => void
  onPrev: () => void
}) {
  const focusedStepRef = useRef<number | null>(null)
  const reduced = usePrefersReducedMotion()
  const { suggestAiFill, cancelAiFill } = useShop()
  const [frame, setFrame] = useState<Frame | null>(null)
  const [armed, setArmed] = useState(false)
  if (!open && armed) setArmed(false)
  const titleId = useId()
  const progressId = useId()
  const descId = useId()
  const step = TOUR_STEPS[stepIndex]
  const last = stepIndex === TOUR_STEPS.length - 1
  const snap = spotlightSnaps(reduced, armed)

  useEffect(() => {
    if (!open || reduced) return
    const id = requestAnimationFrame(() => setArmed(true))
    return () => cancelAnimationFrame(id)
  }, [open, reduced])

  useEffect(() => {
    if (!open || step.id !== "ai-fill") return
    suggestAiFill()
    return () => cancelAiFill()
  }, [open, step.id, suggestAiFill, cancelAiFill])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      event.stopImmediatePropagation()
      onClose()
    }
    document.addEventListener("keydown", onKeyDown, true)
    const previousOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKeyDown, true)
      document.documentElement.style.overflow = previousOverflow
    }
  }, [open, onClose])

  useLayoutEffect(() => {
    if (!open) return
    const tip = contentRef.current
    if (!tip) return

    let frames = 0
    let raf = 0
    let watched: Element | null = null
    const observer = new ResizeObserver(() => measure(true))

    const watch = (target: Element | null) => {
      if (target === watched) return
      observer.disconnect()
      watched = target
      if (target) observer.observe(target)
    }

    const measure = (allowFallback: boolean) => {
      const target = findTourTarget(step.id, allowFallback)
      watch(target)
      if (!target) return false
      const raw = target.getBoundingClientRect()
      const spot = spotlightRect({ x: raw.left, y: raw.top, width: raw.width, height: raw.height }, step.padding)
      const tipBox = tip.getBoundingClientRect()
      const place = placeTip(spot, { width: tipBox.width, height: tipBox.height }, {
        width: window.innerWidth,
        height: window.innerHeight,
      })
      setFrame((prev) => (sameFrame(prev, { spot, place }) ? prev : { spot, place }))
      return true
    }

    const waitForTarget = () => {
      if (measure(frames > 12)) {
        const exact = findTourTarget(step.id, false)
        if (exact || frames > 12) return
      }
      frames += 1
      if (frames < 40) raf = requestAnimationFrame(waitForTarget)
    }

    if (!measure(false)) waitForTarget()

    const onLayout = () => measure(true)
    window.addEventListener("resize", onLayout)
    window.addEventListener("scroll", onLayout, true)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener("resize", onLayout)
      window.removeEventListener("scroll", onLayout, true)
    }
  }, [open, step, contentRef])

  useLayoutEffect(() => {
    if (!open) {
      focusedStepRef.current = null
      return
    }
    const node = contentRef.current
    if (!node || node.style.visibility === "hidden") return
    if (focusedStepRef.current === stepIndex) return
    node.focus()
    focusedStepRef.current = stepIndex
  }, [open, stepIndex, frame, contentRef])

  const onTipKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === "Tab") {
      const root = contentRef.current
      if (!root) return
      const items = focusable(root)
      if (items.length === 0) return
      const first = items[0]
      const lastItem = items[items.length - 1]
      const active = document.activeElement
      if (event.shiftKey && (active === first || active === root)) {
        event.preventDefault()
        lastItem.focus()
      } else if (!event.shiftKey && active === lastItem) {
        event.preventDefault()
        first.focus()
      }
      return
    }

    const target = event.target
    if (target instanceof HTMLElement && target.closest("input, textarea, select")) return
    const action = actionForKey(event.key, stepIndex, TOUR_STEPS.length)
    if (action === "none") return
    event.preventDefault()
    if (action === "next") onNext()
    else if (action === "prev") onPrev()
    else onClose()
  }

  if (!open || typeof document === "undefined") return null

  const label = progressText(stepIndex, TOUR_STEPS.length)

  return createPortal(
    <div className="fixed inset-0 z-[70]">
      {frame && (
        <div
          aria-hidden="true"
          data-tour-spotlight
          data-instant={snap ? "" : undefined}
          className={cn("pointer-events-none absolute rounded-[16px] bg-transparent", !snap && GLIDE)}
          style={{
            top: frame.spot.y,
            left: frame.spot.x,
            width: frame.spot.width,
            height: frame.spot.height,
            borderRadius: step.radius,
            boxShadow:
              "0 0 0 1.5px rgba(240, 124, 34, 0.95), 0 0 0 8px rgba(240, 124, 34, 0.16), 0 0 28px 2px rgba(255, 186, 120, 0.55), 0 0 0 9999px rgba(31, 29, 27, 0.52)",
          }}
        />
      )}
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${titleId} ${progressId}`}
        aria-describedby={descId}
        tabIndex={-1}
        data-step={step.id}
        data-instant={snap ? "" : undefined}
        onKeyDown={onTipKeyDown}
        className={cn(
          "absolute w-[min(20rem,calc(100vw-1.5rem))] rounded-xl bg-card p-4 text-foreground shadow-[0_18px_44px_-22px_rgba(31,29,27,0.55),0_10px_28px_-18px_rgba(240,124,34,0.55)] ring-1 ring-foreground/10 outline-none focus-visible:ring-3 focus-visible:ring-primary/35",
          frame && !snap && GLIDE,
        )}
        style={
          frame
            ? { top: frame.place.y, left: frame.place.x }
            : { top: 12, left: 12, visibility: "hidden" }
        }
      >
        {frame && (
          <span
            aria-hidden="true"
            className="absolute size-3 rotate-45 bg-card ring-1 ring-foreground/10"
            style={
              frame.place.side === "left"
                ? { top: frame.place.arrow, right: -6 }
                : frame.place.side === "right"
                  ? { top: frame.place.arrow, left: -6 }
                  : frame.place.side === "top"
                    ? { left: frame.place.arrow, bottom: -6 }
                    : { left: frame.place.arrow, top: -6 }
            }
          />
        )}
        <div className="flex items-center justify-between gap-3">
          <p
            id={progressId}
            className="rounded-full bg-secondary px-2 py-0.5 text-xs font-bold tabular-nums text-secondary-foreground"
          >
            {label}
          </p>
          <span aria-hidden="true" className="flex items-center gap-1">
            {TOUR_STEPS.map((item, index) => (
              <span
                key={item.id}
                className={cn("h-1.5 rounded-full bg-primary transition-[width,opacity] duration-300 motion-reduce:transition-none", index === stepIndex ? "w-4 opacity-100" : "w-1.5 opacity-30")}
              />
            ))}
          </span>
        </div>
        <p id={titleId} className="mt-3 text-base font-bold leading-tight">
          {step.title}
        </p>
        <p id={descId} className="mt-1.5 text-sm leading-snug text-muted-foreground">
          {step.body}
          {stepIndex === 0 && (
            <span className="sr-only">
              {" "}
              Pfeil rechts und links wechseln den Schritt. Escape oder Überspringen beendet die Führung.
            </span>
          )}
        </p>
        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Überspringen
          </button>
          <button
            type="button"
            onClick={onPrev}
            disabled={stepIndex === 0}
            className="ml-auto h-9 rounded-lg border border-input px-3 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40"
          >
            Zurück
          </button>
          <button
            type="button"
            onClick={last ? onClose : onNext}
            className="h-9 rounded-lg bg-primary px-3 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {last ? "Fertig" : "Weiter"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function ShopTourButton() {
  const { welcomeOpen } = useShop()
  const { open, start, launcherRef } = useShopTour()
  if (welcomeOpen || open) return null

  return (
    <button
      ref={launcherRef}
      type="button"
      onClick={start}
      className="inline-flex h-11 items-center gap-2.5 self-start rounded-full border border-primary/25 bg-card py-1 pl-1.5 pr-4 text-sm font-bold shadow-[0_10px_28px_-16px_rgba(240,124,34,0.85)] transition-colors hover:border-primary hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
        <span className="flex items-center gap-[3px]">
          <span className="size-1 rounded-full bg-white/70" />
          <span className="size-1.5 rounded-full bg-white" />
          <span className="size-1 rounded-full bg-white/70" />
        </span>
      </span>
      Zeig mir den Shop
    </button>
  )
}
