import { useEffect, useRef, useState } from 'react'
import { useLang } from '../lib/i18n'
import { useSeo } from '../lib/seo'
import { usePage } from '../lib/usePage'
import { gsap, ScrollTrigger, scrollTo, reduced } from '../lib/motion'
import menu from '../content/menu.json'
import Img from '../components/Img'

const TAGS = { hot: { en: 'Hot', ar: 'ساخن' }, iced: { en: 'Iced', ar: 'مثلج' }, milk: { en: 'With milk', ar: 'بالحليب' }, seasonal: { en: 'Seasonal', ar: 'موسمي' }, new: { en: 'New', ar: 'جديد' } }
const FILTERS = ['all', 'hot', 'iced', 'milk']

export default function Menu() {
  const { t, ui, lang, num } = useLang()
  const ref = useRef(null), tabs = useRef(null), ink = useRef(null)
  const [active, setActive] = useState(menu.sections[0].id)
  const [filter, setFilter] = useState('all')
  useSeo({
    lang, path: '/menu',
    title: lang === 'ar' ? 'القائمة · موسم، السركال أفنيو' : 'Coffee menu & prices · Mawsim, Alserkal Avenue Dubai',
    description: lang === 'ar' ? 'إسبريسو وقهوة مقطّرة ومشروبات البيت والمشروبات الموسمية مع الأسعار.' : 'Espresso, hand-brewed filter, signature drinks and the winter seasonal menu at Mawsim, with prices in AED.',
    jsonld: {
      '@context': 'https://schema.org', '@type': 'Menu', name: 'Mawsim coffee menu',
      hasMenuSection: menu.sections.map((s) => ({ '@type': 'MenuSection', name: s.title.en, hasMenuItem: s.items.map((i) => ({ '@type': 'MenuItem', name: i.name.en, description: i.desc.en, offers: { '@type': 'Offer', price: i.price, priceCurrency: 'AED' } })) }))
    }
  })
  usePage(ref, [lang])

  // Which section is in view drives the tab underline and the sticky photograph.
  useEffect(() => {
    const ctx = gsap.context(() => {
      menu.sections.forEach((s) => ScrollTrigger.create({ trigger: '#' + s.id, start: 'top 55%', end: 'bottom 55%', onToggle: (e) => e.isActive && setActive(s.id) }))
    }, ref)
    return () => ctx.revert()
  }, [lang])
  useEffect(() => {
    const b = tabs.current?.querySelector(`[data-id="${active}"]`); if (!b || !ink.current) return
    gsap.to(ink.current, { x: b.offsetLeft, width: b.offsetWidth, duration: 0.5, ease: 'power3.out' })
    const imgs = ref.current.querySelectorAll('.menu__photo')
    imgs.forEach((im) => {
      const on = im.dataset.id === active
      gsap.to(im, { autoAlpha: on ? 1 : 0, scale: on ? 1 : 1.06, clipPath: on ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)', duration: reduced() ? 0 : 0.9, ease: 'expo.out' })
    })
    if (b.scrollIntoView && innerWidth < 800) tabs.current.scrollTo({ left: b.offsetLeft - 20, behavior: 'smooth' })
  }, [active, lang])
  useEffect(() => {
    const rows = ref.current.querySelectorAll('.mitem')
    gsap.fromTo([...rows].filter((r) => !r.classList.contains('is-out')), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, stagger: 0.025, duration: 0.5, ease: 'power2.out' })
    ScrollTrigger.refresh()
  }, [filter])

  return (
    <div ref={ref} className="page page--menu">
      <header className="phead wrap">
        <span className="kicker">{t({ en: 'Served 07:30 until close', ar: 'نقدّمها من ٧:٣٠ حتى الإغلاق' })}</span>
        <h1 className="phead__title" data-split>{ui('menu')}</h1>
        <p className="phead__lead" data-reveal>{t(menu.notes)}</p>
      </header>
      <div className="menu__bar glass">
        <div className="menu__tabs wrap" ref={tabs} role="tablist">
          {menu.sections.map((s) => (
            <button key={s.id} type="button" role="tab" aria-selected={active === s.id} data-id={s.id} className={active === s.id ? 'is-on' : ''} onClick={() => scrollTo('#' + s.id, { offset: -130 })}>{t(s.title)}</button>
          ))}
          <i className="menu__ink" ref={ink} aria-hidden="true" />
        </div>
        <div className="menu__filters wrap" role="group" aria-label={t({ en: 'Filter', ar: 'تصفية' })}>
          {FILTERS.map((f) => <button key={f} type="button" aria-pressed={filter === f} className={`chip ${filter === f ? 'is-on' : ''}`} onClick={() => setFilter(f)}>{f === 'all' ? ui('all') : t(TAGS[f])}</button>)}
        </div>
      </div>
      <div className="menu__body wrap">
        <div className="menu__visual" aria-hidden="true">
          <div className="menu__frame">
            {menu.sections.map((s, i) => <div key={s.id} className="menu__photo" data-id={s.id} style={{ opacity: i ? 0 : 1 }}><Img name={s.image} sizes="40vw" alt="" /></div>)}
            <span className="menu__caption mono">{t(menu.sections.find((s) => s.id === active).title)}</span>
          </div>
        </div>
        <div className="menu__sections">
          {menu.sections.map((s, si) => (
            <section key={s.id} id={s.id} className="msec" aria-labelledby={'h-' + s.id}>
              <div className="msec__mobimg" data-reveal="img"><Img name={s.image} sizes="100vw" alt="" /></div>
              <header><span className="mono">{num(String(si + 1).padStart(2, '0'))}</span><h2 id={'h-' + s.id} className="h-serif">{t(s.title)}</h2></header>
              <p className="msec__intro">{t(s.intro)}</p>
              <ul>
                {s.items.map((it, k) => {
                  const out = filter !== 'all' && !it.tags.includes(filter)
                  return (
                    <li key={k} className={`mitem ${out ? 'is-out' : ''}`} aria-hidden={out}>
                      <div className="mitem__top"><h3>{t(it.name)}</h3><span className="mitem__dots" aria-hidden="true" /><span className="mitem__price mono">{num(it.price)}</span></div>
                      <p>{t(it.desc)}</p>
                      <div className="mitem__tags">{it.tags.filter((x) => TAGS[x]).map((x) => <span key={x} className={`tag tag--${x}`}>{t(TAGS[x])}</span>)}</div>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
          <p className="menu__foot mono">{t({ en: 'Prices in AED, VAT included.', ar: 'الأسعار بالدرهم الإماراتي وتشمل ضريبة القيمة المضافة.' })}</p>
        </div>
      </div>
    </div>
  )
}
