import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSeo } from '../lib/seo'
import { usePage } from '../lib/usePage'
import { bySlug, products, categories, useBasket } from '../lib/store'
import { whatsappLink } from '../lib/forms'
import { gsap } from '../lib/motion'
import site from '../content/site.json'
import Img from '../components/Img'
import Magnetic from '../components/Magnetic'
import BagViewer from '../components/BagViewer'
import ProductTile from '../components/ProductTile'
import { Qty } from '../components/BasketDrawer'
import NotFound from './NotFound'

function Gallery({ p }) {
  const { t } = useLang()
  // Equipment and goods: the photo plus two detail crops of it, with a soft crossfade.
  const views = [{ pos: '50% 50%', scale: 1 }, { pos: '30% 40%', scale: 1.6 }, { pos: '70% 65%', scale: 1.9 }]
  const [i, setI] = useState(0)
  const img = useRef(null)
  useEffect(() => { gsap.fromTo(img.current, { autoAlpha: 0.4, scale: views[i].scale * 1.04 }, { autoAlpha: 1, scale: views[i].scale, duration: 0.9, ease: 'expo.out' }) }, [i])
  return (
    <div className="gal">
      <div className="gal__main"><div ref={img} className="gal__img" style={{ transformOrigin: views[i].pos }}><Img name={p.image} sizes="(max-width: 800px) 100vw, 55vw" alt={t(p.name)} eager /></div></div>
      <div className="gal__thumbs" role="tablist">
        {views.map((v, k) => <button key={k} type="button" role="tab" aria-selected={i === k} className={i === k ? 'is-on' : ''} onClick={() => setI(k)}><span style={{ transform: `scale(${v.scale})`, transformOrigin: v.pos }}><Img name={p.image} sizes="120px" alt="" /></span></button>)}
      </div>
    </div>
  )
}

export default function Product() {
  const { slug } = useParams()
  const p = bySlug(slug)
  const { t, ui, lang, to, money, num } = useLang()
  const { add } = useBasket()
  const ref = useRef(null), btn = useRef(null)
  const [size, setSize] = useState(p?.sizes[0].label)
  const [grind, setGrind] = useState('wholeBean')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  useEffect(() => { if (p) { setSize(p.sizes[0].label); setQty(1); setAdded(false) } }, [slug])
  const price = p ? (p.sizes.find((s) => s.label === size) || p.sizes[0]).price : 0
  useSeo(p ? {
    lang, path: '/shop/p/' + p.slug,
    title: `${t(p.name)}${p.origin ? ', ' + t(p.origin) : ''} · ${lang === 'ar' ? 'موسم' : 'Mawsim Coffee Roasters'}`,
    description: t(p.desc),
    image: p.category === 'coffee' ? `img/bags/${p.slug}-1200.webp` : `img/${p.image}-1280.webp`,
    jsonld: { '@context': 'https://schema.org', '@type': 'Product', name: p.name.en, description: p.desc.en, brand: { '@type': 'Brand', name: 'Mawsim' }, image: site.siteUrl + (p.category === 'coffee' ? `img/bags/${p.slug}-1200.webp` : `img/${p.image}-1280.webp`), offers: p.sizes.map((s) => ({ '@type': 'Offer', name: s.label, price: s.price, priceCurrency: 'AED', availability: 'https://schema.org/InStock' })) }
  } : { lang, title: 'Not found', description: '' })
  usePage(ref, [slug, lang])
  if (!p) return <NotFound />
  const coffee = p.category === 'coffee'
  const cat = categories.find((c) => c.id === p.category)
  const related = products.filter((x) => x.slug !== p.slug && (coffee ? x.category !== 'coffee' : x.category === 'coffee')).slice(0, 3)
  const onAdd = () => {
    add(p.slug, size, qty, coffee ? grind : '')
    setAdded(true); setTimeout(() => setAdded(false), 1800)
    gsap.fromTo(btn.current, { scale: 0.94 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
  }
  const waText = `${lang === 'ar' ? 'مرحبًا موسم، أود الاستفسار عن' : 'Hi Mawsim, I’d like to ask about'}: ${t(p.name)} (${size})`
  return (
    <div ref={ref} className="page page--product" key={slug}>
      <div className="pdp wrap">
        <div className="pdp__media">{coffee ? <BagViewer product={p} /> : <Gallery p={p} />}</div>
        <div className="pdp__info">
          <nav className="crumbs mono" aria-label="Breadcrumb"><Link to={to('/shop')}>{ui('shop')}</Link> / <Link to={to('/shop/' + cat.id)}>{t(cat.title)}</Link></nav>
          {coffee && <p className="kicker">{t(p.origin)} · {t(p.process)}</p>}
          <h1 className="pdp__title" data-split>{t(p.name)}</h1>
          {coffee && <p className="pdp__notes">{t(p.notes).map((n, i) => <span key={n} style={{ '--i': i }}>{n}</span>)}</p>}
          <p className="pdp__desc" data-reveal>{t(p.desc)}</p>
          <div className="pdp__buy" data-reveal>
            {p.sizes.length > 1 && (
              <fieldset className="seg"><legend>{ui('size')}</legend>
                {p.sizes.map((s) => <label key={s.label} className={size === s.label ? 'is-on' : ''}><input type="radio" name="size" value={s.label} checked={size === s.label} onChange={() => setSize(s.label)} />{p.slug === 'gift-card' ? money(s.price) : s.label}</label>)}
              </fieldset>
            )}
            {coffee && (
              <fieldset className="seg seg--small"><legend>{ui('grind')}</legend>
                {['wholeBean', 'groundFilter', 'groundEspresso'].map((g) => <label key={g} className={grind === g ? 'is-on' : ''}><input type="radio" name="grind" value={g} checked={grind === g} onChange={() => setGrind(g)} />{ui(g)}</label>)}
              </fieldset>
            )}
            <div className="pdp__row">
              <Qty value={qty} onChange={(q) => setQty(Math.max(1, Math.min(20, q)))} label={ui('qty')} />
              <span className="pdp__price mono" aria-live="polite">{money(price * qty)}</span>
            </div>
            <div className="pdp__ctas">
              <Magnetic strength={0.2}><button ref={btn} type="button" className={`btn btn--dark btn--wide ${added ? 'is-added' : ''}`} onClick={onAdd}>{added ? `✓ ${ui('added')}` : ui('addToBasket')}</button></Magnetic>
              <a className="btn btn--ghost" href={whatsappLink(waText)} target="_blank" rel="noopener">{ui('whatsapp')}</a>
            </div>
          </div>
          <dl className="pdp__specs" data-reveal>
            {coffee ? (
              <>
                <div><dt>{ui('producer')}</dt><dd>{t(p.producer)}</dd></div>
                <div><dt>{ui('altitude')}</dt><dd dir="ltr">{p.altitude}</dd></div>
                <div><dt>{ui('variety')}</dt><dd dir="ltr">{p.variety}</dd></div>
                <div><dt>{ui('roastFor')}</dt><dd>{ui('roast_' + p.roast)}</dd></div>
                <div className="pdp__brew"><dt>{ui('brewGuide')}</dt><dd>{t(p.brew)}</dd></div>
              </>
            ) : (
              <div><dt>{ui('details')}</dt><dd><ul>{t(p.specs).map((s) => <li key={s}>{s}</li>)}</ul></dd></div>
            )}
          </dl>
        </div>
      </div>
      <section className="related wrap">
        <h2 className="h-serif" data-split>{ui('youMayLike')}</h2>
        <div className="shop__grid">{related.map((r) => <ProductTile key={r.slug} p={r} />)}</div>
      </section>
    </div>
  )
}
