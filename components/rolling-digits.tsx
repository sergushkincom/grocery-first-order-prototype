"use client"

import { useEffect, useState } from "react"
import { ROLL_MS, ROLL_OUT_MS, rollingCells, type DigitCell, type RollDirection } from "@/lib/cart-motion"
import { usePrefersReducedMotion } from "@/lib/reduced-motion"

type RollFrame = {
  value: number
  from: number
  gen: number
  active: boolean
}

function Digit({
  cell,
  direction,
  active,
}: {
  cell: DigitCell
  direction: RollDirection
  active: boolean
}) {
  const roll = active && cell.changed
  const upward = direction > 0
  if (!cell.from && !cell.to) return null
  return (
    <span className="qty-digit">
      {roll && cell.from ? (
        <span
          className={upward ? "qty-roll-out-up" : "qty-roll-out-down"}
          style={{ animationDuration: `${ROLL_OUT_MS}ms` }}
        >
          {cell.from}
        </span>
      ) : null}
      {cell.to ? (
        <span
          className={roll ? (upward ? "qty-roll-in-up" : "qty-roll-in-down") : undefined}
          style={roll ? { animationDuration: `${ROLL_MS}ms` } : undefined}
        >
          {cell.to}
        </span>
      ) : null}
    </span>
  )
}

/** Quantity glyphs. Unchanged columns stay put; the one that changed rolls with the step. */
export function RollingDigits({ value }: { value: number }) {
  const reduced = usePrefersReducedMotion()
  const [frame, setFrame] = useState<RollFrame>({ value, from: value, gen: 0, active: false })

  if (frame.value !== value) {
    setFrame({
      value,
      from: frame.value,
      gen: frame.gen + 1,
      active: !reduced,
    })
  }

  useEffect(() => {
    if (!frame.active) return
    const gen = frame.gen
    const id = window.setTimeout(() => {
      setFrame((current) => (current.gen === gen ? { ...current, active: false } : current))
    }, ROLL_MS)
    return () => window.clearTimeout(id)
  }, [frame.active, frame.gen])

  const motion = frame.active ? rollingCells(frame.from, frame.value) : null
  const cells =
    motion?.cells ??
    String(value)
      .split("")
      .map((char) => ({ from: char, to: char, changed: false }))

  return (
    <span aria-hidden="true" className="inline-flex">
      {cells.map((cell, index) => (
        <Digit
          key={`${frame.gen}-${index}`}
          cell={cell}
          direction={motion?.direction ?? 1}
          active={frame.active}
        />
      ))}
    </span>
  )
}
