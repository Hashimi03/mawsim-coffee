import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useBasket } from '../lib/store'
import { useLang } from '../lib/i18n'
import { gsap, lockScroll } from '../lib/motion'
import Img, { bagSrc } from './Img'

export function Thumb({ p, sizes = '120px' }) {
  if (p.category === 'coffee') return <img src={bagSrc(p.slug, 400)} alt="" loading="lazy" width="400" height="500" />
  return <Img name={p.image} sizes={sizes} alt="" />
}

export function Qty({ value, onChange, label }) {
  return (
    <div className="qty" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} aria-label="−" disabled={value <= 1}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="+" disabled={value >= 20}>+</button>
    </div>
  )
}

export default function BasketDrawer() {
  const { lines, open, setOpen, subtotal, setQty, remove } = useBasket()
  const { t, ui, to, money, dir } = useLang()
  const panel = useRef(null), back = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    lockScroll(open)
    gsap.to(back.current, { autoAlpha: open ? 1 : 0, duration: 0.4 })
    gsap.to(panel.current, { x: 0, xPercent: open ? 0 : (dir === 'rtl' ? -105 : 105), duration: open ? 0.7 : 0.45, ease: open ? 'expo.out' : 'power3.in' })
    if (open) { gsap.fromTo(panel.current.querySelectorAll('.bline'), { y: 20, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.05, delay: 0.15 }); panel.current.querySelector('.drawer__close')?.focus() }
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc)
  }, [open, dir])
  return (
    <>
      <div className="drawer__back" ref={back} onClick={() => setOpen(false)} />
      <aside className="drawer glass" ref={panel} aria-label={ui('basket')} aria-hidden={!open} data-lenis-prevent>
        <header className="drawer__head">
          <h2>{ui('basket')}</h2>
          <button type="button" className="drawer__close" onClick={() => setOpen(false)} aria-label={ui('close')}>✕</button>
        </header>
        {lines.length === 0 ? (
          <div className="drawer__empty"><p>{ui('emptyBasket')}</p><Link to={to('/shop')} className="btn btn--ghost">{ui('shopCoffee')}</Link></div>
        ) : (
          <>
            <ul className="drawer__lines">
              {lines.map((l) => (
                <li key={l.id} className="bline">
                  <Link to={to('/shop/p/' + l.slug)} className="bline__img"><Thumb p={l.product} /></Link>
                  <div className="bline__info">
                    <Link to={to('/shop/p/' + l.slug)} className="bline__name">{t(l.product.name)}</Link>
                    <span className="bline__meta">{l.size}{l.grind ? ` · ${ui(l.grind)}` : ''}</span>
                    <div className="bline__row"><Qty value={l.qty} onChange={(q) => setQty(l.id, q)} label={ui('qty')} /><button type="button" className="link" onClick={() => remove(l.id)}>{ui('remove')}</button></div>
                  </div>
                  <span className="bline__price">{money(l.total)}</span>
                </li>
              ))}
            </ul>
            <footer className="drawer__foot">
              <div className="drawer__sum"><span>{ui('subtotal')}</span><b>{money(subtotal)}</b></div>
              <Link to={to('/basket')} className="btn btn--dark btn--block">{ui('requestOrder')}</Link>
            </footer>
          </>
        )}
      </aside>
    </>
  )
}
