import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSeo, cafeJsonLd } from '../lib/seo'
import { usePage } from '../lib/usePage'
import { gsap, ScrollTrigger, reduced, splitWords } from '../lib/motion'
import { products, bySlug } from '../lib/store'
import { fmtTime } from '../lib/hours'
import pages from '../content/pages.json'
import menu from '../content/menu.json'
import site from '../content/site.json'
import Img from '../components/Img'
import Magnetic from '../components/Magnetic'
import Tilt from '../components/Tilt'
import OpenPill from '../components/OpenPill'
import RoastSection from '../components/RoastSection'
import CoffeeIndex from '../components/CoffeeIndex'
import HarvestRing from '../components/HarvestRing'
import InstaGrid from '../components/InstaGrid'

const h = pages.home

function Hero() {
  const { t, ui, to, lang } = useLang()
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const ctx = gsap.context(() => {
      const lines = el.querySelectorAll('.hero__line > span')
      if (!reduced()) {
        gsap.from(lines, { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: 0.12, delay: navigator.webdriver ? 0 : 1.2 })
        gsap.from(el.querySelectorAll('[data-hero-fade]'), { autoAlpha: 0, y: 20, duration: 1, stagger: 0.1, delay: navigator.webdriver ? 0 : 1.6 })
        gsap.fromTo(el.querySelector('.hero__img'), { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'expo.out', delay: navigator.webdriver ? 0 : 0.9 })
        gsap.to(el.querySelector('.hero__media'), { yPercent: 18, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
        gsap.to(el.querySelector('.hero__copy'), { yPercent: -30, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
      }
    }, el)
    return () => ctx.revert()
  }, [lang])
  return (
    <section className="hero" ref={ref}>
      <div className="hero__media">
        <Img name="hero-cortado" eager className="hero__img" alt={lang === 'ar' ? 'كورتادو في كوب زجاجي على طاولة بيضاء تحت ظلال أوراق الشجر' : 'A cortado in a small glass on a white table, in the shadow of leaves'} position="50% 58%" />
      </div>
      <div className="hero__copy wrap">
        <p className="kicker" data-hero-fade>{t(h.kicker)}</p>
        <h1 className="hero__title">
          {t(h.heroTitle).map((l, i) => <span key={i} className="hero__line"><span>{l}</span></span>)}
        </h1>
        <p className="hero__lead" data-hero-fade>{t(h.heroLead)}</p>
        <div className="hero__ctas" data-hero-fade>
          <Magnetic><Link to={to('/menu')} className="btn btn--dark">{ui('seeMenu')}</Link></Magnetic>
          <Magnetic><Link to={to('/shop/coffee')} className="btn btn--ghost">{ui('shopCoffee')}</Link></Magnetic>
        </div>
      </div>
      <aside className="hero__card glass" data-hero-fade>
        <OpenPill />
        <p>{t(site.address)[0]}<br />{t(site.address)[1]}</p>
        <Link to={to('/visit')} className="link">{ui('getDirections')} →</Link>
      </aside>
      <span className="hero__season mono" data-hero-fade>{t(site.season)}</span>
      <span className="hero__scroll" aria-hidden="true" data-hero-fade><i /></span>
    </section>
  )
}

function Intro() {
  const { t, lang } = useLang()
  const ref = useRef(null)
  useEffect(() => {
    if (reduced()) return
    const ctx = gsap.context(() => {
      const words = splitWords(ref.current.querySelector('p'))
      gsap.fromTo(words, { opacity: 0.14 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 75%', end: 'bottom 45%', scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [lang])
  return (
    <section className="intro wrap" ref={ref}>
      <span className="kicker">{lang === 'ar' ? '٠١ · الفكرة' : '01 · The idea'}</span>
      <p className="intro__text">{t(h.intro)}</p>
    </section>
  )
}

function Marquee() {
  const { t, to } = useLang()
  const ref = useRef(null)
  const items = menu.sections.flatMap((s) => s.id === 'signature' || s.id === 'seasonal' ? s.items.map((i) => ({ ...i, sec: s.id })) : [])
  useEffect(() => {
    if (reduced()) return
    const el = ref.current
    const track = el.querySelector('.marquee__track')
    const ctx = gsap.context(() => {
      const tw = gsap.to(track, { xPercent: -50, ease: 'none', duration: 40, repeat: -1 })
      ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { const v = s.getVelocity() / 300; gsap.to(tw, { timeScale: (s.direction) * Math.max(1, Math.min(6, Math.abs(v))), duration: 0.3, overwrite: true }); gsap.to(tw, { timeScale: s.direction, duration: 1.2, delay: 0.3 }) } })
    }, el)
    return () => ctx.revert()
  }, [])
  const row = items.map((i, n) => <Link key={n} to={to('/menu') + '#' + i.sec} className="marquee__item"><em>{t(i.name)}</em><span className="mono">{i.price}</span><i aria-hidden="true">✳︎</i></Link>)
  return <div className="marquee" ref={ref} dir="ltr"><div className="marquee__track">{row}{row}</div></div>
}

function Cafe() {
  const { t, ui, to, lang } = useLang()
  return (
    <section className="cafe wrap">
      <div className="cafe__a" data-reveal="img"><Img name="pourover-bar" sizes="(max-width: 800px) 100vw, 60vw" alt={lang === 'ar' ? 'بار القهوة المقطّرة في موسم' : 'The pour-over bar at Mawsim'} /></div>
      <div className="cafe__b" data-reveal="img"><Img name="window-table" sizes="(max-width: 800px) 70vw, 30vw" alt={lang === 'ar' ? 'طاولة بجانب النافذة' : 'A table by the window'} /></div>
      <div className="cafe__copy">
        <span className="kicker">{t(h.cafeKicker)}</span>
        <h2 className="h-serif" data-split>{t(h.cafeTitle)}</h2>
        <p data-reveal>{t(h.cafeBody)}</p>
        <div data-reveal><Magnetic><Link to={to('/visit')} className="btn btn--ghost">{ui('visit')}</Link></Magnetic></div>
      </div>
    </section>
  )
}

function Goods() {
  const { t, ui, to, money } = useLang()
  const list = ['stoneware-cup', 'cortado-glass', 'chemex-six-cup'].map(bySlug)
  return (
    <section className="goods wrap">
      <header className="sec-head">
        <h2 className="h-serif" data-split>{t(h.goodsTitle)}</h2>
        <Link to={to('/shop')} className="link">{ui('allProducts')} →</Link>
      </header>
      <div className="goods__grid">
        {list.map((p, i) => (
          <Tilt key={p.slug} className={`goods__card goods__card--${i}`} data-reveal>
            <Link to={to('/shop/p/' + p.slug)} data-cursor={ui('view')}>
              <div className="goods__img"><Img name={p.image} sizes="(max-width: 800px) 90vw, 33vw" alt={t(p.name)} /></div>
              <div className="goods__meta"><span>{t(p.name)}</span><span className="mono">{money(p.sizes[0].price)}</span></div>
            </Link>
          </Tilt>
        ))}
      </div>
    </section>
  )
}

function VisitBlock() {
  const { t, ui, to, lang } = useLang()
  return (
    <section className="visitb">
      <div className="wrap visitb__in">
        <h2 className="visitb__title h-serif" data-split>{t(h.visitTitle)}</h2>
        <div className="visitb__cols">
          <div data-reveal><h3>{ui('address')}</h3><address>{t(site.address).map((l) => <span key={l}>{l}<br /></span>)}</address></div>
          <div data-reveal><h3>{ui('hours')}</h3>{site.hours.map((r) => <p key={r.open}>{t(r.label)} <span className="mono">{fmtTime(r.open, lang)}–{fmtTime(r.close, lang)}</span></p>)}<OpenPill /></div>
          <div data-reveal className="visitb__ctas">
            <Magnetic><a className="btn btn--light" href={site.mapsUrl} target="_blank" rel="noopener">{ui('getDirections')} ↗</a></Magnetic>
            <Magnetic><Link className="btn btn--ghost-light" to={to('/visit')}>{ui('contact')}</Link></Magnetic>
          </div>
        </div>
      </div>
      <div className="visitb__img" aria-hidden="true"><Img name="dunes" sizes="100vw" alt="" /></div>
    </section>
  )
}

export default function Home() {
  const { t, ui, lang, to } = useLang()
  const ref = useRef(null)
  useSeo({
    lang, path: '/',
    title: lang === 'ar' ? 'موسم · محمصة ومقهى قهوة مختصة في السركال أفنيو، دبي' : 'Mawsim · Specialty coffee roastery & café, Alserkal Avenue, Dubai',
    description: lang === 'ar' ? 'موسم تحمّص القهوة المختصة الموسمية في القوز وتقدّمها في مقهاها في السركال أفنيو، دبي.' : 'Mawsim roasts seasonal specialty coffee in Al Quoz and serves it at its café in Alserkal Avenue, Dubai. Menu, beans, brewing kit and opening hours.',
    jsonld: cafeJsonLd()
  })
  usePage(ref, [lang])
  return (
    <div ref={ref} className="page page--home">
      <Hero />
      <Intro />
      <RoastSection />
      <section className="coffees wrap" id="coffees">
        <header className="sec-head">
          <div><span className="kicker">{lang === 'ar' ? '٠٢ · القهوة' : '02 · Coffee'}</span><h2 className="h-serif" data-split>{t(h.coffeesTitle)}</h2></div>
          <p className="sec-head__lead" data-reveal>{t(h.coffeesLead)}</p>
        </header>
        <CoffeeIndex />
      </section>
      <Marquee />
      <section className="philo wrap">
        <div className="philo__copy">
          <span className="kicker">{t(h.philosophyKicker)}</span>
          <h2 className="h-serif" data-split>{t(h.philosophyTitle)}</h2>
          <p data-reveal>{t(h.philosophyBody)}</p>
          <div data-reveal><Link to={to('/story')} className="link">{ui('readStory')} →</Link></div>
        </div>
        <HarvestRing />
      </section>
      <Cafe />
      <Goods />
      <section className="instab wrap">
        <header className="sec-head"><h2 className="h-serif" data-split>{t(h.instaTitle)}</h2><span className="mono" dir="ltr">{site.instagram.handle}</span></header>
        <InstaGrid />
      </section>
      <VisitBlock />
    </div>
  )
}
