import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { products } from '../lib/store'
import { gsap, coarse } from '../lib/motion'
import { bagSrc } from './Img'

// An index of coffees set like a magazine contents page. On hover, the 3D-rendered bag follows the pointer.
export default function CoffeeIndex() {
  const { t, ui, to, money, num } = useLang()
  const list = products.filter((p) => p.category === 'coffee')
  const float = useRef(null), wrap = useRef(null)
  useEffect(() => {
    if (coarse()) return
    const f = float.current, w = wrap.current
    const xTo = gsap.quickTo(f, 'x', { duration: 0.6, ease: 'power3.out' }), yTo = gsap.quickTo(f, 'y', { duration: 0.6, ease: 'power3.out' })
    const rTo = gsap.quickTo(f, 'rotation', { duration: 0.8, ease: 'power3.out' })
    let lx = 0
    const move = (e) => { xTo(e.clientX); yTo(e.clientY); rTo(Math.max(-12, Math.min(12, (e.clientX - lx) * 0.6))); lx = e.clientX }
    const enter = (e) => {
      const row = e.target.closest('.cidx__row'); if (!row) return
      f.querySelectorAll('img').forEach((im) => im.classList.toggle('is-on', im.dataset.slug === row.dataset.slug))
      gsap.to(f, { autoAlpha: 1, scale: 1, duration: 0.4 })
    }
    const leave = () => gsap.to(f, { autoAlpha: 0, scale: 0.8, duration: 0.3 })
    w.addEventListener('pointermove', move); w.addEventListener('pointerover', enter); w.addEventListener('pointerleave', leave)
    return () => { w.removeEventListener('pointermove', move); w.removeEventListener('pointerover', enter); w.removeEventListener('pointerleave', leave) }
  }, [])
  return (
    <div className="cidx" ref={wrap}>
      <ol className="cidx__list">
        {list.map((p, i) => (
          <li key={p.slug} data-reveal>
            <Link to={to('/shop/p/' + p.slug)} className="cidx__row" data-slug={p.slug} data-cursor={ui('view')}>
              <span className="cidx__n mono">{num(String(i + 1).padStart(2, '0'))}</span>
              <img className="cidx__thumb" src={bagSrc(p.slug, 400)} alt="" loading="lazy" width="400" height="500" />
              <span className="cidx__name"><em>{t(p.name)}</em><small>{t(p.origin)}</small></span>
              <span className="cidx__notes">{t(p.notes).join(' · ')}</span>
              <span className="cidx__price mono">{ui('from')} {money(p.sizes[0].price)}</span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="cidx__float" ref={float} aria-hidden="true">
        {list.map((p) => <img key={p.slug} data-slug={p.slug} src={bagSrc(p.slug, 800)} alt="" loading="lazy" />)}
      </div>
    </div>
  )
}
