"use client"

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { MAX_QTY_PER_ITEM } from "@/config"
import { getProduct } from "@/data/products"
import { toCents } from "@/lib/format"
import { COLLAPSE_HOLD_MS } from "@/lib/cart-motion"
import { prefersReducedMotion } from "@/lib/reduced-motion"
import { computeTotals, isDeliverablePostcode, pickAiFill, type Cart, type CartLine, type CartTotals } from "@/lib/pricing"
import { EMPTY_SHOP, readSavedShop, writeSavedShop, type SavedShop } from "@/lib/saved-shop"
import { dismissRemovalToasts } from "@/components/cart/removal-toast"

export type DeliveryStatus = "unknown" | "deliverable" | "not-deliverable"

export type PlacedOrder = {
  number: string
  firstName: string
  email: string
  slotLabel: string
  addressLines: [string, string]
  paymentLabel: string
  totalCents: number
  creditCents: number
  approx: boolean
  reserveCents: number
  itemCount: number
}

type ShopContextValue = {
  /** False in the prerendered page and while it hydrates, before the saved cart could be read. */
  ready: boolean
  cart: Cart
  totals: CartTotals
  setQuantity: (id: string, qty: number) => void
  increment: (id: string) => void
  decrement: (id: string) => void
  /** Removes the line and, unless motion is reduced, keeps a collapsing copy for a moment. */
  removeLine: (id: string) => CartLine | null
  restoreLine: (line: CartLine) => void
  /** Lines that just left the cart and are still collapsing. */
  leaving: CartLine[]
  /** Lines restored after the collapse finished, so the row can grow back. */
  expandingIds: string[]
  clearCart: () => void
  postcode: string | null
  deliveryStatus: DeliveryStatus
  checkPostcode: (postcode: string) => DeliveryStatus
  welcomeOpen: boolean
  setWelcomeOpen: (open: boolean) => void
  /** Opens the postcode window on the first catalog add, and only if it has not been open before. */
  askPostcodeOnce: (card: HTMLElement | null) => void
  /** Product card whose add opened the postcode window, so focus can go back to it. */
  askedFromCard: React.RefObject<HTMLElement | null>
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
  search: string
  setSearch: (value: string) => void
  aiFillAdded: string[] | null
  aiSuggestion: string[] | null
  suggestAiFill: () => void
  confirmAiFill: (productIds: string[]) => void
  cancelAiFill: () => void
  lastOrder: PlacedOrder | null
  placeOrder: (order: PlacedOrder) => void
  /** Forgets everything, on screen and in the browser, so the demo starts like a first visit. */
  restartDemo: () => void
}

const ShopContext = createContext<ShopContextValue | null>(null)

function lineFor(id: string, qty: number): CartLine | null {
  const product = getProduct(id)
  if (!product || qty <= 0) return null
  return {
    product,
    qty,
    lineCents: toCents(product.price) * qty,
    pfandCents: toCents(product.pfand ?? 0) * qty,
  }
}

const subscribeToNothing = () => () => {}

/**
 * The pages are prerendered with an empty cart. Once the browser takes over, a saved cart mounts a
 * fresh session under a new key, so the restored total does not play the threshold glow or the
 * rolling digits, and the checkout form starts with the saved postcode.
 */
export function ShopProvider({ children }: { children: React.ReactNode }) {
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  )
  const [restarts, setRestarts] = useState(0)
  const saved = useMemo(() => (ready && restarts === 0 ? readSavedShop() : EMPTY_SHOP), [ready, restarts])
  const restored = saved.postcode !== null || Object.keys(saved.cart).length > 0

  const restartDemo = useCallback(() => {
    dismissRemovalToasts()
    setRestarts((count) => count + 1)
  }, [])

  return (
    <ShopSession key={`${restarts}-${restored}`} ready={ready} initial={saved} restartDemo={restartDemo}>
      {children}
    </ShopSession>
  )
}

function ShopSession({
  ready,
  initial,
  restartDemo,
  children,
}: {
  ready: boolean
  initial: SavedShop
  restartDemo: () => void
  children: React.ReactNode
}) {
  const [cart, setCart] = useState<Cart>(initial.cart)
  const [leaving, setLeaving] = useState<CartLine[]>([])
  const [expandingIds, setExpandingIds] = useState<string[]>([])
  const [postcode, setPostcode] = useState<string | null>(initial.postcode)
  const [welcomeOpen, setWelcomeOpenState] = useState(false)
  const [cartOpen, setCartOpenState] = useState(false)
  const [search, setSearch] = useState("")
  const [aiFillAdded, setAiFillAdded] = useState<string[] | null>(null)
  const [aiSuggestion, setAiSuggestion] = useState<string[] | null>(null)
  const [lastOrder, setLastOrder] = useState<PlacedOrder | null>(null)

  const totals = useMemo(() => computeTotals(cart), [cart])
  const cartRef = useRef(cart)
  const leavingRef = useRef(leaving)
  // A returning visitor with a cart has seen the postcode window already.
  const postcodeAsked = useRef(initial.postcode !== null || Object.keys(initial.cart).length > 0)
  const askedFromCard = useRef<HTMLElement | null>(null)
  const exitTimers = useRef(new Map<string, number>())

  useLayoutEffect(() => {
    cartRef.current = cart
    leavingRef.current = leaving
  }, [cart, leaving])

  useEffect(() => {
    if (ready) writeSavedShop({ cart, postcode })
  }, [ready, cart, postcode])

  const clearExitTimer = useCallback((id: string) => {
    const timer = exitTimers.current.get(id)
    if (timer === undefined) return
    window.clearTimeout(timer)
    exitTimers.current.delete(id)
  }, [])

  const resetLines = useCallback(() => {
    for (const timer of exitTimers.current.values()) window.clearTimeout(timer)
    exitTimers.current.clear()
    leavingRef.current = []
    setLeaving([])
    setExpandingIds([])
    dismissRemovalToasts()
  }, [])

  useEffect(() => {
    const timers = exitTimers.current
    return () => {
      for (const timer of timers.values()) window.clearTimeout(timer)
    }
  }, [])

  const deliveryStatus: DeliveryStatus =
    postcode === null ? "unknown" : isDeliverablePostcode(postcode) ? "deliverable" : "not-deliverable"

  const setQuantity = useCallback((id: string, qty: number) => {
    setCart((prev) => {
      const next = { ...prev }
      if (qty <= 0) delete next[id]
      else next[id] = Math.min(Math.floor(qty), MAX_QTY_PER_ITEM)
      return next
    })
  }, [])

  const increment = useCallback(
    (id: string) => setCart((prev) => ({ ...prev, [id]: Math.min((prev[id] ?? 0) + 1, MAX_QTY_PER_ITEM) })),
    [],
  )

  const decrement = useCallback((id: string) => {
    setCart((prev) => {
      const next = { ...prev }
      const qty = (next[id] ?? 0) - 1
      if (qty <= 0) delete next[id]
      else next[id] = qty
      return next
    })
  }, [])

  const removeLine = useCallback(
    (id: string) => {
      const qty = cartRef.current[id] ?? 0
      const line = lineFor(id, qty)
      if (!line) return null
      const nextCart = { ...cartRef.current }
      delete nextCart[id]
      cartRef.current = nextCart
      setCart((prev) => {
        if ((prev[id] ?? 0) <= 0) return prev
        const next = { ...prev }
        delete next[id]
        return next
      })
      clearExitTimer(id)
      setExpandingIds((prev) => prev.filter((item) => item !== id))
      if (prefersReducedMotion()) {
        setLeaving((prev) => prev.filter((item) => item.product.id !== id))
        return line
      }
      const nextLeaving = [...leavingRef.current.filter((item) => item.product.id !== id), line]
      leavingRef.current = nextLeaving
      setLeaving(nextLeaving)
      const timer = window.setTimeout(() => {
        exitTimers.current.delete(id)
        setLeaving((prev) => prev.filter((item) => item.product.id !== id))
      }, COLLAPSE_HOLD_MS)
      exitTimers.current.set(id, timer)
      return line
    },
    [clearExitTimer],
  )

  const restoreLine = useCallback(
    (line: CartLine) => {
      const id = line.product.id
      const stillVisible = leavingRef.current.some((item) => item.product.id === id)
      clearExitTimer(id)
      const nextLeaving = leavingRef.current.filter((item) => item.product.id !== id)
      leavingRef.current = nextLeaving
      setLeaving(nextLeaving)
      if ((cartRef.current[id] ?? 0) <= 0) {
        cartRef.current = { ...cartRef.current, [id]: line.qty }
        setCart((prev) => ((prev[id] ?? 0) > 0 ? prev : { ...prev, [id]: line.qty }))
      }
      if (stillVisible || prefersReducedMotion()) {
        setExpandingIds((prev) => prev.filter((item) => item !== id))
        return
      }
      setExpandingIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
      const timer = window.setTimeout(() => {
        exitTimers.current.delete(id)
        setExpandingIds((prev) => prev.filter((item) => item !== id))
      }, COLLAPSE_HOLD_MS)
      exitTimers.current.set(id, timer)
    },
    [clearExitTimer],
  )

  const clearCart = useCallback(() => {
    cartRef.current = {}
    setCart({})
    setAiFillAdded(null)
    resetLines()
  }, [resetLines])

  const checkPostcode = useCallback((value: string) => {
    setPostcode(value)
    return isDeliverablePostcode(value) ? "deliverable" : "not-deliverable"
  }, [])

  const setWelcomeOpen = useCallback((open: boolean) => {
    if (open) {
      postcodeAsked.current = true
      askedFromCard.current = null
    }
    setWelcomeOpenState(open)
  }, [])

  const askPostcodeOnce = useCallback(
    (card: HTMLElement | null) => {
      if (postcodeAsked.current) return
      setWelcomeOpen(true)
      askedFromCard.current = card
    },
    [setWelcomeOpen],
  )

  const setCartOpen = useCallback((open: boolean) => {
    setCartOpenState(open)
    if (!open) setAiFillAdded(null)
  }, [])

  const suggestAiFill = useCallback(() => {
    const picks = pickAiFill(cart)
    if (picks.length > 0) setAiSuggestion(picks)
  }, [cart])

  const confirmAiFill = useCallback(
    (productIds: string[]) => {
      const selected = new Set(productIds)
      const picks = (aiSuggestion ?? []).filter((id) => selected.has(id))
      setAiSuggestion(null)
      if (picks.length === 0) return
      setCart((prev) => {
        const next = { ...prev }
        for (const id of picks) next[id] = Math.min((next[id] ?? 0) + 1, MAX_QTY_PER_ITEM)
        return next
      })
      const names = [...new Set(picks)].map((id) => getProduct(id)?.name ?? id)
      setAiFillAdded(names)
      setCartOpenState(true)
    },
    [aiSuggestion],
  )

  const cancelAiFill = useCallback(() => setAiSuggestion(null), [])

  const placeOrder = useCallback(
    (order: PlacedOrder) => {
      setLastOrder(order)
      cartRef.current = {}
      setCart({})
      resetLines()
    },
    [resetLines],
  )

  const value: ShopContextValue = {
    ready,
    cart,
    totals,
    setQuantity,
    increment,
    decrement,
    removeLine,
    restoreLine,
    leaving,
    expandingIds,
    clearCart,
    postcode,
    deliveryStatus,
    checkPostcode,
    welcomeOpen,
    setWelcomeOpen,
    askPostcodeOnce,
    askedFromCard,
    cartOpen,
    setCartOpen,
    search,
    setSearch,
    aiFillAdded,
    aiSuggestion,
    suggestAiFill,
    confirmAiFill,
    cancelAiFill,
    lastOrder,
    placeOrder,
    restartDemo,
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) throw new Error("useShop must be used inside ShopProvider")
  return context
}
