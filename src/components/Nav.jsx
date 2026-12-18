import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useBasket, categories } from '../lib/store'
import { gsap, lockScroll } from '../lib/motion'
import menu from '../content/menu.json'
import Logo from './Logo'
import Magnetic from './Magnetic'
import OpenPill from './OpenPill'

function Dropdown({ label, to, items, id }) {
  const [open, setOpen] = useState(false)
  const timer = useRef(0)
  const enter = () => { clearTimeout(timer.current); setOpen(true) }
  const leave = () => { timer.current = setTimeout(() => setOpen(false), 140) }
  return (
    <li className={`dd ${open ? 'is-open' : ''}`} onMouseEnter={enter} onMouseLeave={leave} onFocus={enter} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
      onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }}>
      <NavLink to={to} className="nav__link" aria-haspopup="true" aria-expanded={open} aria-controls={id}>{label}<svg width="9" height="6" viewBox="0 0 9 6" aria-hidden="true"><path d="M1 1l3.5 3.5L8 1" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg></NavLink>
      <div className="dd__panel glass" id={id} role="menu">
        {items.map((it) => (
          <Link key={it.to} to={it.to} role="menuitem" className="dd__item" onClick={() => setOpen(false)}>
            <span className="dd__title">{it.label}</span>
            {it.sub && <span className="dd__sub">{it.sub}</span>}
          </Link>
        ))}
      </div>
    </li>
  )
}

export default function Nav() {
  const { t, ui, to, lang } = useLang()
  const { count, setOpen: openBasket } = useBasket()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [mobile, setMobile] = useState(false)
  const overlay = useRef(null)

  useEffect(() => {
    let lastY = scrollY
    const on = () => {
      const y = scrollY
      setScrolled(y > 40)
      setHidden(y > 400 && y > lastY + 4)
      if (y < lastY - 4) setHidden(false)
      lastY = y
    }
    on(); window.addEventListener('scroll', on, { passive: true }); return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { setMobile(false) }, [pathname])
  useEffect(() => {
    lockScroll(mobile)
    const el = overlay.current; if (!el) return
    const links = el.querySelectorAll('.mnav__link, .mnav__foot > *')
    if (mobile) {
      gsap.fromTo(el, { clipPath: 'circle(0% at 92% 4%)' }, { clipPath: 'circle(150% at 92% 4%)', duration: 0.8, ease: 'power3.inOut' })
      gsap.fromTo(links, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.05, ease: 'power3.out', delay: 0.25 })
    } else gsap.to(el, { clipPath: 'circle(0% at 92% 4%)', duration: 0.5, ease: 'power3.inOut' })
  }, [mobile])

  // Same page in the other language
  const otherLang = lang === 'ar' ? (pathname.replace(/^\/ar/, '') || '/') : (pathname === '/' ? '/ar' : '/ar' + pathname)
  const menuItems = menu.sections.map((s) => ({ to: to('/menu') + '#' + s.id, label: t(s.title), sub: s.items.length + (lang === 'ar' ? ' أصناف' : ' drinks') }))
  const shopItems = [{ to: to('/shop'), label: ui('allProducts') }, ...categories.map((c) => ({ to: to('/shop/' + c.id), label: t(c.title), sub: t(c.blurb).split('.')[0] }))]
  const links = [
    { to: to('/story'), label: ui('story') },
    { to: to('/menu'), label: ui('menu'), items: menuItems },
    { to: to('/shop'), label: ui('shop'), items: shopItems },
    { to: to('/visit'), label: ui('visit') }
  ]

  return (
    <>
      <a href="#main" className="skip">{ui('skip')}</a>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${hidden && !mobile ? 'is-hidden' : ''}`}>
        <div className="nav__inner">
          <Link to={to('/')} className="nav__logo" aria-label="Mawsim, home"><Logo lang={lang} /></Link>
          <nav aria-label="Main">
            <ul className="nav__links">
              {links.map((l, i) => l.items ? <Dropdown key={l.to} id={`dd-${i}`} label={l.label} to={l.to} items={l.items} /> : <li key={l.to}><NavLink to={l.to} className="nav__link">{l.label}</NavLink></li>)}
            </ul>
          </nav>
          <div className="nav__end">
            <Link to={otherLang} className="nav__lang" hrefLang={lang === 'ar' ? 'en' : 'ar'} lang={lang === 'ar' ? 'en' : 'ar'}>{ui('language')}</Link>
            <Magnetic strength={0.3}>
              <button type="button" className="nav__basket" onClick={() => openBasket(true)} aria-label={`${ui('basket')} (${count})`}>
                <span>{ui('basket')}</span><b key={count} className="nav__count">{count}</b>
              </button>
            </Magnetic>
            <button type="button" className={`nav__burger ${mobile ? 'is-x' : ''}`} onClick={() => setMobile((m) => !m)} aria-label="Menu" aria-expanded={mobile} aria-controls="mnav"><i /><i /></button>
          </div>
        </div>
      </header>
      <div className={`mnav ${mobile ? 'is-open' : ''}`} id="mnav" ref={overlay} aria-hidden={!mobile}>
        <ul>
          {[{ to: to('/'), label: ui('home') }, ...links].map((l, i) => (
            <li key={l.to}><Link to={l.to} className="mnav__link" tabIndex={mobile ? 0 : -1}><small>0{i + 1}</small>{l.label}</Link></li>
          ))}
        </ul>
        <div className="mnav__foot">
          <OpenPill />
          <Link to={otherLang} tabIndex={mobile ? 0 : -1}>{ui('language')}</Link>
        </div>
      </div>
    </>
  )
}
