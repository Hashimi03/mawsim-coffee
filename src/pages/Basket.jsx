import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSeo } from '../lib/seo'
import { usePage } from '../lib/usePage'
import { useBasket } from '../lib/store'
import { isEmail, isUaePhone, submitForm, whatsappLink, reference } from '../lib/forms'
import { Thumb, Qty } from '../components/BasketDrawer'
import Field from '../components/Field'
import Magnetic from '../components/Magnetic'
import { scrollTo } from '../lib/motion'

export default function Basket() {
  const { t, ui, lang, to, money } = useLang()
  const { lines, subtotal, setQty, remove, clear } = useBasket()
  const ref = useRef(null)
  const [f, setF] = useState({ name: '', phone: '', email: '', method: 'pickup', area: '', notes: '' })
  const [err, setErr] = useState({}); const [state, setState] = useState('idle'); const [done, setDone] = useState(null)
  useSeo({ lang, path: '/basket', title: lang === 'ar' ? 'السلة · موسم' : 'Your basket · Mawsim', description: 'Request an order from Mawsim Coffee Roasters.' })
  usePage(ref, [lang, state])
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const delivery = f.method === 'delivery' ? (subtotal >= 200 ? 0 : 20) : 0

  const submit = async (e) => {
    e.preventDefault()
    const x = {}
    if (!f.name.trim()) x.name = ui('required')
    if (!isUaePhone(f.phone)) x.phone = ui('invalidPhone')
    if (f.email && !isEmail(f.email)) x.email = ui('invalidEmail')
    if (f.method === 'delivery' && !f.area.trim()) x.area = ui('required')
    setErr(x); if (Object.keys(x).length) { document.getElementById('bf-' + Object.keys(x)[0])?.focus(); return }
    setState('sending')
    const refNo = reference('MW')
    const order = lines.map((l) => `${l.qty} × ${l.product.name.en} (${l.size}${l.grind ? ', ' + ui(l.grind) : ''}) ${money(l.total)}`)
    try {
      await submitForm('order', { ref: refNo, ...f, lines: order, subtotal, delivery, total: subtotal + delivery })
      const text = `${lang === 'ar' ? 'طلب' : 'Order'} ${refNo}\n${order.join('\n')}\n${ui('subtotal')}: ${money(subtotal + delivery)}\n${f.name} · ${f.phone}\n${ui(f.method)}${f.area ? ' · ' + f.area : ''}${f.notes ? '\n' + f.notes : ''}`
      setDone({ ref: refNo, text, total: subtotal + delivery }); clear(); setState('done'); scrollTo(0, { immediate: true }); window.scrollTo(0, 0)
    } catch { setState('error') }
  }

  if (state === 'done') return (
    <div ref={ref} className="page page--basket">
      <section className="confirm wrap">
        <span className="kicker">{ui('reference')} · <span className="mono">{done.ref}</span></span>
        <h1 className="phead__title" data-split>{ui('orderSent')}</h1>
        <p className="phead__lead" data-reveal>{ui('orderSentBody')}</p>
        <div className="confirm__ctas" data-reveal>
          <Magnetic><a className="btn btn--olive" href={whatsappLink(done.text)} target="_blank" rel="noopener">{ui('openWhatsapp')}</a></Magnetic>
          <Magnetic><Link className="btn btn--ghost" to={to('/shop')}>{ui('continueShopping')}</Link></Magnetic>
        </div>
      </section>
    </div>
  )

  return (
    <div ref={ref} className="page page--basket">
      <header className="phead wrap"><h1 className="phead__title" data-split>{ui('basket')}</h1></header>
      {lines.length === 0 ? (
        <div className="wrap basket__empty"><p>{ui('emptyBasket')}</p><Magnetic><Link to={to('/shop')} className="btn btn--dark">{ui('shopCoffee')}</Link></Magnetic></div>
      ) : (
        <div className="basket wrap">
          <ul className="basket__lines">
            {lines.map((l) => (
              <li key={l.id} className="bline bline--lg">
                <Link to={to('/shop/p/' + l.slug)} className="bline__img"><Thumb p={l.product} /></Link>
                <div className="bline__info">
                  <Link to={to('/shop/p/' + l.slug)} className="bline__name">{t(l.product.name)}</Link>
                  <span className="bline__meta">{l.size}{l.grind ? ` · ${ui(l.grind)}` : ''} · {money(l.price)}</span>
                  <div className="bline__row"><Qty value={l.qty} onChange={(q) => setQty(l.id, q)} label={ui('qty')} /><button type="button" className="link" onClick={() => remove(l.id)}>{ui('remove')}</button></div>
                </div>
                <span className="bline__price mono">{money(l.total)}</span>
              </li>
            ))}
            <li className="basket__sum"><span>{ui('subtotal')}</span><b className="mono">{money(subtotal)}</b></li>
            {f.method === 'delivery' && <li className="basket__sum basket__sum--small"><span>{ui('delivery')}</span><span className="mono">{delivery ? money(delivery) : t({ en: 'Free over AED 200', ar: 'مجاني فوق ٢٠٠ درهم' })}</span></li>}
          </ul>
          <form className="form basket__form glass" onSubmit={submit} noValidate>
            <h2 className="h-serif">{ui('requestOrder')}</h2>
            <p className="visit__muted">{t({ en: 'No payment now. We check stock and roast dates, then confirm by WhatsApp or phone.', ar: 'لا دفع الآن. نتأكد من التوفر وتواريخ التحميص، ثم نؤكد عبر واتساب أو الهاتف.' })}</p>
            <Field id="bf-name" label={ui('name')} error={err.name}><input id="bf-name" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!err.name} /></Field>
            <div className="form__2">
              <Field id="bf-phone" label={ui('phone')} error={err.phone}><input id="bf-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="050 123 4567" value={f.phone} onChange={set('phone')} aria-invalid={!!err.phone} dir="ltr" /></Field>
              <Field id="bf-email" label={`${ui('email')} (${lang === 'ar' ? 'اختياري' : 'optional'})`} error={err.email}><input id="bf-email" type="email" inputMode="email" autoComplete="email" value={f.email} onChange={set('email')} aria-invalid={!!err.email} dir="ltr" /></Field>
            </div>
            <fieldset className="seg"><legend>{t({ en: 'How would you like it?', ar: 'كيف تريد استلامه؟' })}</legend>
              {['pickup', 'delivery'].map((m) => <label key={m} className={f.method === m ? 'is-on' : ''}><input type="radio" name="method" value={m} checked={f.method === m} onChange={set('method')} />{ui(m)}</label>)}
            </fieldset>
            {f.method === 'delivery' && <Field id="bf-area" label={ui('area')} error={err.area}><input id="bf-area" autoComplete="address-level2" value={f.area} onChange={set('area')} aria-invalid={!!err.area} placeholder={lang === 'ar' ? 'مثال: جميرا ١، دبي' : 'e.g. Jumeirah 1, Dubai'} /></Field>}
            <Field id="bf-notes" label={`${ui('message')} (${lang === 'ar' ? 'اختياري' : 'optional'})`}><textarea id="bf-notes" rows="3" value={f.notes} onChange={set('notes')} /></Field>
            {state === 'error' && <p className="field__err" role="alert">{t({ en: 'That didn’t send. Please try again, or message us on WhatsApp.', ar: 'لم يُرسل الطلب. حاول مرة أخرى، أو راسلنا على واتساب.' })}</p>}
            <button className="btn btn--dark btn--block" disabled={state === 'sending'}>{state === 'sending' ? ui('sending') : `${ui('requestOrder')} · ${money(subtotal + delivery)}`}</button>
          </form>
        </div>
      )}
    </div>
  )
}
