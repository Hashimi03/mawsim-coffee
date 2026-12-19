import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { isEmail, submitForm } from '../lib/forms'
import { fmtTime } from '../lib/hours'
import site from '../content/site.json'
import { Mark } from './Logo'
import Magnetic from './Magnetic'

export default function Footer() {
  const { t, ui, to, lang } = useLang()
  const [email, setEmail] = useState(''); const [state, setState] = useState('idle'); const [err, setErr] = useState('')
  const sub = async (e) => {
    e.preventDefault()
    if (!isEmail(email)) return setErr(ui('invalidEmail'))
    setErr(''); setState('sending'); await submitForm('newsletter', { email }); setState('done')
  }
  return (
    <footer className="footer">
      <div className="footer__top wrap">
        <div className="footer__letter">
          <h2 className="h-serif">{ui('newsletter')}</h2>
          <p>{ui('newsletterLead')}</p>
          {state === 'done' ? <p className="footer__ok" role="status">{ui('subscribed')}</p> : (
            <form onSubmit={sub} noValidate className="footer__form">
              <label htmlFor="nl" className="sr">{ui('email')}</label>
              <input id="nl" type="email" inputMode="email" autoComplete="email" placeholder={ui('email')} value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!err} />
              <Magnetic><button className="btn btn--light" disabled={state === 'sending'}>{state === 'sending' ? ui('sending') : ui('subscribe')}</button></Magnetic>
              {err && <span className="field__err" role="alert">{err}</span>}
            </form>
          )}
        </div>
        <div className="footer__cols">
          <div>
            <h3>{ui('visit')}</h3>
            <address>{t(site.address).map((l) => <span key={l}>{l}<br /></span>)}</address>
          </div>
          <div>
            <h3>{ui('hours')}</h3>
            {site.hours.map((h) => <p key={h.open + h.close}>{t(h.label)}<br />{fmtTime(h.open, lang)}–{fmtTime(h.close, lang)}</p>)}
          </div>
          <div>
            <h3>{ui('contact')}</h3>
            <p><a href={`tel:${site.phone.replace(/\s/g, '')}`} dir="ltr">{site.phone}</a><br /><a href={`mailto:${site.email}`}>{site.email}</a><br /><span dir="ltr">{site.instagram.handle}</span></p>
          </div>
          <nav aria-label="Footer">
            <h3>Mawsim</h3>
            <p><Link to={to('/story')}>{ui('story')}</Link><br /><Link to={to('/menu')}>{ui('menu')}</Link><br /><Link to={to('/shop')}>{ui('shop')}</Link><br /><Link to={to('/visit')}>{ui('visit')}</Link></p>
          </nav>
        </div>
      </div>
      <div className="footer__giant" aria-hidden="true"><Mark size={0} /><span>{lang === 'ar' ? 'موسم' : 'Mawsim'}</span></div>
      <div className="footer__base wrap">
        <span>© {site.legalName}</span>
        <span><a href="https://hashimi03.github.io/thecybercamel-portfolio/" target="_blank" rel="noopener">{ui('concept')}</a></span>
      </div>
    </footer>
  )
}
