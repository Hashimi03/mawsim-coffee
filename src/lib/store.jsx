import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import catalogue from '../content/products.json'

const KEY = 'mawsim.basket.v1'
const Ctx = createContext(null)
export const products = catalogue.products
export const categories = catalogue.categories
export const bySlug = (s) => products.find((p) => p.slug === s)

function reducer(state, a) {
  switch (a.type) {
    case 'add': {
      const id = `${a.slug}|${a.size}|${a.grind || ''}`
      const ex = state.find((l) => l.id === id)
      if (ex) return state.map((l) => (l.id === id ? { ...l, qty: Math.min(20, l.qty + a.qty) } : l))
      return [...state, { id, slug: a.slug, size: a.size, grind: a.grind || '', qty: a.qty }]
    }
    case 'qty': return state.map((l) => (l.id === a.id ? { ...l, qty: Math.max(1, Math.min(20, a.qty)) } : l))
    case 'remove': return state.filter((l) => l.id !== a.id)
    case 'clear': return []
    default: return state
  }
}

function load() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter((l) => bySlug(l.slug)) : [] } catch { return [] }
}

export function BasketProvider({ children }) {
  const [lines, dispatch] = useReducer(reducer, undefined, load)
  const [open, setOpen] = useState(false)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)) } catch {} }, [lines])
  const value = useMemo(() => {
    const detailed = lines.map((l) => {
      const p = bySlug(l.slug); const s = p.sizes.find((x) => x.label === l.size) || p.sizes[0]
      return { ...l, product: p, price: s.price, total: s.price * l.qty }
    })
    return {
      lines: detailed,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: detailed.reduce((n, l) => n + l.total, 0),
      add: (slug, size, qty = 1, grind) => { dispatch({ type: 'add', slug, size, qty, grind }); setOpen(true) },
      setQty: (id, qty) => dispatch({ type: 'qty', id, qty }),
      remove: (id) => dispatch({ type: 'remove', id }),
      clear: () => dispatch({ type: 'clear' }),
      open, setOpen
    }
  }, [lines, open])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export const useBasket = () => useContext(Ctx)
