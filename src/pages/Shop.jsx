import { useRef } from 'react'
import { NavLink, useParams } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSeo } from '../lib/seo'
import { usePage } from '../lib/usePage'
import { products, categories } from '../lib/store'
import ProductTile from '../components/ProductTile'
import NotFound from './NotFound'

export default function Shop() {
  const { cat } = useParams()
  const { t, ui, lang, to, num } = useLang()
  const ref = useRef(null)
  const c = categories.find((x) => x.id === cat)
  useSeo({
    lang, path: cat ? '/shop/' + cat : '/shop',
    title: c ? `${t(c.title)} · ${lang === 'ar' ? 'متجر موسم' : 'Mawsim shop, Dubai'}` : (lang === 'ar' ? 'المتجر · قهوة وأدوات تحضير · موسم' : 'Shop specialty coffee beans & brewing equipment · Mawsim Dubai'),
    description: c ? t(c.blurb) : (lang === 'ar' ? 'حبوب قهوة مختصة محمّصة طازجة في دبي، وأدوات التحضير، وأكواب من المقهى.' : 'Freshly roasted specialty coffee beans from Dubai, the brewing kit we use at the bar, and cups from the café. Collect or UAE delivery.')
  })
  usePage(ref, [cat, lang])
  if (cat && !c) return <NotFound />
  const groups = (c ? [c] : categories).map((g) => ({ g, items: products.filter((p) => p.category === g.id) }))
  return (
    <div ref={ref} className="page page--shop" key={cat || 'all'}>
      <header className="phead wrap">
        <span className="kicker">{lang === 'ar' ? `${num(products.length)} منتجًا · استلام أو توصيل داخل الإمارات` : `${products.length} products · Collect or UAE delivery`}</span>
        <h1 className="phead__title" data-split>{c ? t(c.title) : ui('shop')}</h1>
        {c && <p className="phead__lead" data-reveal>{t(c.blurb)}</p>}
      </header>
      <nav className="shop__cats wrap" aria-label={ui('shop')}>
        <NavLink end to={to('/shop')} className="chip">{ui('all')}</NavLink>
        {categories.map((x) => <NavLink key={x.id} to={to('/shop/' + x.id)} className="chip">{t(x.title)} <sup>{num(products.filter((p) => p.category === x.id).length)}</sup></NavLink>)}
      </nav>
      {groups.map(({ g, items }) => (
        <section key={g.id} className="shop__group wrap" aria-labelledby={'g-' + g.id}>
          {!c && <header className="shop__ghead"><h2 id={'g-' + g.id} className="h-serif" data-split>{t(g.title)}</h2><p data-reveal>{t(g.blurb)}</p></header>}
          <div className={`shop__grid shop__grid--${g.id}`}>
            {items.map((p, i) => <ProductTile key={p.slug} p={p} big={i === 0 && g.id === 'coffee'} />)}
          </div>
        </section>
      ))}
    </div>
  )
}
