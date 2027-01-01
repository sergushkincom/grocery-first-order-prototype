"use client"

import { toast } from "sonner"
import { UNDO_MS } from "@/lib/cart-motion"
import type { CartLine } from "@/lib/pricing"

const openIds = new Set<string>()

export function dismissRemovalToasts() {
  for (const id of openIds) toast.dismiss(id)
  openIds.clear()
}

function focusUndoButton(id: string) {
  const started = performance.now()
  const tryFocus = () => {
    const button = document.getElementById(id)
    if (button) {
      button.focus({ preventScroll: true })
      return
    }
    if (performance.now() - started < 500) requestAnimationFrame(tryFocus)
  }
  requestAnimationFrame(tryFocus)
}

/** "Rückgängig" stays up for UNDO_MS. Auto-close does not restore the item. */
export function showRemovalToast(line: CartLine, restore: () => void, focusUndo: boolean) {
  const id = `undo-${line.product.id}`
  const buttonId = `undo-btn-${line.product.id}`
  openIds.add(id)

  toast.custom(
    () => (
      <div
        role="status"
        className="flex w-[min(22rem,calc(100vw-2rem))] items-center justify-between gap-3 rounded-md border border-white/10 bg-summary px-4 py-3 text-sm text-summary-foreground"
      >
        <p className="min-w-0">{line.product.name} entfernt</p>
        <button
          type="button"
          id={buttonId}
          className="shrink-0 rounded-md px-2 py-1 font-semibold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          onClick={() => {
            restore()
            toast.dismiss(id)
            window.setTimeout(() => {
              document
                .querySelector<HTMLButtonElement>(`[data-product="${line.product.id}"] button`)
                ?.focus({ preventScroll: true })
            }, 40)
          }}
        >
          Rückgängig
        </button>
      </div>
    ),
    {
      id,
      duration: UNDO_MS,
      unstyled: true,
      onDismiss: () => openIds.delete(id),
      onAutoClose: () => openIds.delete(id),
    },
  )

  if (focusUndo) focusUndoButton(buttonId)
}
