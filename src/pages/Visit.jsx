import { useRef, useState } from 'react'
import { useLang } from '../lib/i18n'
import { useSeo, cafeJsonLd } from '../lib/seo'
import { usePage } from '../lib/usePage'
import { dubaiNow, fmtTime } from '../lib/hours'
import { isEmail, isUaePhone, submitForm, whatsappLink, reference } from '../lib/forms'
import pages from '../content/pages.json'
import site from '../content/site.json'
import Img from '../components/Img'
import Magnetic from '../components/Magnetic'
import OpenPill from '../components/OpenPill'
import Field from '../components/Field'

const TOPICS = [
  { id: 'general', en: 'A general question', ar: 'سؤال عام' },
  { id: 'tour', en: 'Booking a roastery tour', ar: 'حجز جولة في المحمصة' },
  { id: 'wholesale', en: 'Wholesale for my café or office', ar: 'طلبات الجملة لمقهى أو مكتب' },
  { id: 'events', en: 'Coffee for an event', ar: 'قهوة لمناسبة' }
]

// Drawn map of the Avenue: simpler to read than a tile map, with the real map one tap away.
function AvenueMap({ lang }) {
  const [live, setLive] = useState(false)
  return (
    <div className="amap">
      {live ? <iframe title="Google Maps" src={site.mapsEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> : (
        <svg viewBox="0 0 600 420" role="img" aria-label={lang === 'ar' ? 'خريطة السركال أفنيو' : 'Map of Alserkal Avenue'}>
          <rect width="600" height="420" className="amap__bg" />
          <path d="M-10 70 L610 40" className="amap__road amap__road--big" />
          <text x="30" y="40" className="amap__label">{lang === 'ar' ? 'شارع الشيخ زايد ← ٥ دقائق' : 'Sheikh Zayed Rd → 5 min'}</text>
          <path d="M90 -10 L120 430" className="amap__road" /><path d="M-10 250 L610 230" className="amap__road" /><path d="M440 -10 L470 430" className="amap__road" />
          {[[150, 110, 110, 90], [290, 105, 120, 95], [150, 280, 120, 100], [300, 275, 120, 110], [490, 100, 90, 110], [490, 270, 100, 110]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="3" className="amap__block" />)}
          <rect x="300" y="275" width="120" height="110" rx="3" className="amap__us" />
          <circle cx="360" cy="330" r="10" className="amap__pin" /><circle cx="360" cy="330" r="22" className="amap__pulse" />
          <text x="360" y="300" textAnchor="middle" className="amap__name">Mawsim · A41</text>
          <text x="210" y="160" textAnchor="middle" className="amap__label">{lang === 'ar' ? 'المعارض' : 'Galleries'}</text>
          <text x="210" y="335" textAnchor="middle" className="amap__label">{lang === 'ar' ? 'المواقف' : 'Parking'}</text>
          <text x="455" y="245" className="amap__label">{lang === 'ar' ? 'شارع ٨' : 'Street 8'}</text>
          <g transform="translate(560 380)" className="amap__n"><path d="M0 -14 L6 4 L0 0 L-6 4 Z" /><text y="18" textAnchor="middle">N</text></g>
        </svg>
      )}
      <div className="amap__actions">
        <button type="button" className="chip" onClick={() => setLive((v) => !v)}>{live ? (lang === 'ar' ? 'الخريطة المرسومة' : 'Drawn map') : (lang === 'ar' ? 'خريطة تفاعلية' : 'Interactive map')}</button>
        <a className="chip" href={site.mapsUrl} target="_blank" rel="noopener">Google Maps ↗</a>
      </div>
    </div>
  )
}

function ContactForm() {
  const { ui, lang, t } = useLang()
  const [f, setF] = useState({ name: '', email: '', phone: '', topic: 'general', message: '' })
  const [err, setErr] = useState({}); const [state, setState] = useState('idle'); const [sent, setSent] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    const x = {}
    if (!f.name.trim()) x.name = ui('required')
    if (!isEmail(f.email)) x.email = ui('invalidEmail')
    if (f.phone && !isUaePhone(f.phone)) x.phone = ui('invalidPhone')
    if (f.message.trim().length < 5) x.message = ui('required')
    setErr(x); if (Object.keys(x).length) { document.getElementById('cf-' + Object.keys(x)[0])?.focus(); return }
    setState('sending')
    try { const ref = reference('MSG'); await submitForm('contact', { ...f, ref }); setSent(ref); setState('done') } catch { setState('error') }
  }
  if (state === 'done') {
    const topic = TOPICS.find((x) => x.id === f.topic)
    return (
      <div className="sent" role="status">
        <h3 className="h-serif">{ui('msgSent')}</h3>
        <p className="mono">{ui('reference')}: {sent}</p>
        <a className="btn btn--ghost" href={whatsappLink(`${sent} · ${topic[lang]}\n${f.message}\n${f.name}`)} target="_blank" rel="noopener">{ui('openWhatsapp')}</a>
      </div>
    )
  }
  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field id="cf-topic" label={ui('topic')}>
        <select id="cf-topic" value={f.topic} onChange={set('topic')}>{TOPICS.map((x) => <option key={x.id} value={x.id}>{x[lang]}</option>)}</select>
      </Field>
      <div className="form__2">
        <Field id="cf-name" label={ui('name')} error={err.name}><input id="cf-name" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={!!err.name} /></Field>
        <Field id="cf-email" label={ui('email')} error={err.email}><input id="cf-email" type="email" inputMode="email" autoComplete="email" value={f.email} onChange={set('email')} aria-invalid={!!err.email} dir="ltr" /></Field>
      </div>
      <Field id="cf-phone" label={`${ui('phone')} (${lang === 'ar' ? 'اختياري' : 'optional'})`} error={err.phone}><input id="cf-phone" type="tel" inputMode="tel" autoComplete="tel" value={f.phone} onChange={set('phone')} aria-invalid={!!err.phone} dir="ltr" placeholder="050 123 4567" /></Field>
      <Field id="cf-message" label={ui('message')} error={err.message}><textarea id="cf-message" rows="5" value={f.message} onChange={set('message')} aria-invalid={!!err.message} /></Field>
      {state === 'error' && <p className="field__err" role="alert">{t({ en: 'That didn’t send. Please try again, or message us on WhatsApp.', ar: 'لم تُرسل الرسالة. حاول مرة أخرى، أو راسلنا على واتساب.' })}</p>}
      <Magnetic strength={0.2}><button className="btn btn--dark" disabled={state === 'sending'}>{state === 'sending' ? ui('sending') : ui('send')}</button></Magnetic>
    </form>
  )
}

export default function Visit() {
  const { t, ui, lang, num } = useLang()
  const ref = useRef(null)
  const v = pages.visit
  const today = dubaiNow().day
  useSeo({ lang, path: '/visit', title: lang === 'ar' ? 'زورونا · العنوان وساعات العمل · موسم' : 'Visit Mawsim · Address, opening hours & contact · Alserkal Avenue', description: t(v.lead), jsonld: cafeJsonLd() })
  usePage(ref, [lang])
  const days = lang === 'ar' ? ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  const order = [1, 2, 3, 4, 5, 6, 0]
  return (
    <div ref={ref} className="page page--visit">
      <header className="phead wrap">
        <span className="kicker"><OpenPill /></span>
        <h1 className="phead__title" data-split>{t(v.title)}</h1>
        <p className="phead__lead" data-reveal>{t(v.lead)}</p>
      </header>
      <div className="visit wrap">
        <div className="visit__map" data-reveal><AvenueMap lang={lang} /></div>
        <div className="visit__info">
          <section data-reveal>
            <h2>{ui('address')}</h2>
            <address>{t(site.address).map((l) => <span key={l}>{l}<br /></span>)}</address>
            <p className="visit__muted">{t(v.gettingHere)}</p>
          </section>
          <section data-reveal>
            <h2>{ui('hours')}</h2>
            <table className="hours">
              <tbody>
                {order.map((d) => { const r = site.hours.find((h) => h.days.includes(d)); return (
                  <tr key={d} className={d === today ? 'is-today' : ''}><th scope="row">{days[d]}{d === today && <small> · {ui('today')}</small>}</th><td className="mono">{r ? `${fmtTime(r.open, lang)}–${fmtTime(r.close, lang)}` : (lang === 'ar' ? 'مغلق' : 'Closed')}</td></tr>
                ) })}
              </tbody>
            </table>
            <p className="visit__muted">{t(site.notes)}</p>
          </section>
          <section data-reveal>
            <h2>{ui('contact')}</h2>
            <p><a href={`tel:${site.phone.replace(/\s/g, '')}`} dir="ltr">{site.phone}</a><br /><a href={`mailto:${site.email}`}>{site.email}</a></p>
            <Magnetic><a className="btn btn--olive" href={whatsappLink(lang === 'ar' ? 'مرحبًا موسم،' : 'Hi Mawsim,')} target="_blank" rel="noopener"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" /></svg>{ui('whatsapp')}{site.whatsappDisplay && <span dir="ltr" className="mono">{site.whatsappDisplay}</span>}</a></Magnetic>
          </section>
        </div>
      </div>
      <section className="visit__form wrap">
        <div className="visit__fimg" data-reveal="img"><Img name="cafe-room" sizes="(max-width: 800px) 100vw, 45vw" alt={lang === 'ar' ? 'داخل المقهى' : 'Inside the café'} /></div>
        <div>
          <h2 className="h-serif" data-split>{t({ en: 'Write to us', ar: 'راسلنا' })}</h2>
          <p className="visit__muted" data-reveal>{t({ en: 'Tours, wholesale, events or a question about a coffee. We reply within one working day.', ar: 'الجولات، طلبات الجملة، المناسبات، أو سؤال عن قهوة. نرد خلال يوم عمل واحد.' })}</p>
          <ContactForm />
        </div>
      </section>
    </div>
  )
}
