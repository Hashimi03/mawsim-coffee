import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSeo } from '../lib/seo'
import { usePage } from '../lib/usePage'
import pages from '../content/pages.json'
import Img from '../components/Img'
import Magnetic from '../components/Magnetic'

const s = pages.story

export default function Story() {
  const { t, ui, lang, to, num } = useLang()
  const ref = useRef(null)
  useSeo({ lang, path: '/story', title: lang === 'ar' ? 'قصتنا · موسم' : 'Our story · Mawsim Coffee Roasters, Dubai', description: t(s.lead) })
  usePage(ref, [lang])
  const max = Math.max(...s.prices.map((p) => p.usd))
  return (
    <div ref={ref} className="page page--story">
      <header className="phead wrap">
        <span className="kicker">{lang === 'ar' ? 'منذ ٢٠٢١ · القوز، دبي' : 'Since 2021 · Al Quoz, Dubai'}</span>
        <h1 className="phead__title" data-split>{t(s.title)}</h1>
        <p className="phead__lead" data-reveal>{t(s.lead)}</p>
      </header>
      <div className="story__hero" data-reveal="img"><Img name="dunes" eager sizes="100vw" alt={lang === 'ar' ? 'كثبان رملية عند الغروب' : 'Dunes at dusk'} /></div>
      <nav className="story__toc wrap" aria-label={lang === 'ar' ? 'فصول' : 'Chapters'}>
        {s.chapters.map((c) => <a key={c.id} href={'#' + c.id}><span className="mono">{num(c.n)}</span> {t(c.title)}</a>)}
        <a href="#values"><span className="mono">{num('05')}</span> {t(s.valuesTitle)}</a>
      </nav>
      {s.chapters.map((c, i) => (
        <section key={c.id} id={c.id} className={`chapter wrap ${i % 2 ? 'chapter--flip' : ''}`}>
          <div className="chapter__img" data-reveal="img"><Img name={c.image} sizes="(max-width: 800px) 100vw, 50vw" alt="" /></div>
          <div className="chapter__copy">
            <span className="chapter__n mono">{num(c.n)}</span>
            <h2 className="h-serif" data-split>{t(c.title)}</h2>
            {t(c.body).map((p, k) => <p key={k} data-reveal className={k === 0 ? 'chapter__first' : ''}>{p}</p>)}
          </div>
        </section>
      ))}
      <section id="values" className="values">
        <div className="wrap">
          <span className="kicker">{num('05')}</span>
          <h2 className="h-serif" data-split>{t(s.valuesTitle)}</h2>
          <ol className="values__list">
            {s.values.map((v, i) => (
              <li key={i} data-reveal><span className="mono">{num(String(i + 1).padStart(2, '0'))}</span><h3>{t(v.title)}</h3><p>{t(v.body)}</p></li>
            ))}
          </ol>
        </div>
      </section>
      <section className="prices wrap">
        <h2 className="h-serif" data-split>{t(s.pricesTitle)}</h2>
        <div className="prices__table" role="table">
          {s.prices.map((p) => (
            <div key={p.farm} className="prices__row" role="row" data-reveal>
              <span role="cell" className="prices__farm">{p.farm}<small>{t(p.country)} · {lang === 'ar' ? `${num(p.years)} مواسم معنا` : `${p.years} ${p.years === 1 ? 'season' : 'seasons'} with us`}</small></span>
              <span role="cell" className="prices__bar"><i style={{ width: `${(p.usd / max) * 100}%` }} /><b className="prices__c" style={{ insetInlineStart: `${(3.8 / max) * 100}%` }} /></span>
              <span role="cell" className="prices__usd mono">${p.usd.toFixed(2)}</span>
            </div>
          ))}
        </div>
        <p className="prices__note" data-reveal>{t(s.pricesNote)}</p>
        <div className="story__end" data-reveal>
          <Magnetic><Link to={to('/shop/coffee')} className="btn btn--dark">{ui('shopCoffee')}</Link></Magnetic>
          <Magnetic><Link to={to('/visit')} className="btn btn--ghost">{ui('visit')}</Link></Magnetic>
        </div>
      </section>
    </div>
  )
}
