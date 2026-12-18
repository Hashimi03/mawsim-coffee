import { useEffect, useState } from 'react'
import { openStatus, fmtTime } from '../lib/hours'
import { useLang } from '../lib/i18n'

export default function OpenPill({ className = '' }) {
  const { ui, lang } = useLang()
  const [s, setS] = useState(null)
  useEffect(() => { setS(openStatus()); const id = setInterval(() => setS(openStatus()), 60000); return () => clearInterval(id) }, [])
  if (!s) return <span className={`pill ${className}`}>&nbsp;</span>
  return (
    <span className={`pill ${s.open ? 'is-open' : 'is-closed'} ${className}`}>
      <i aria-hidden="true" />
      {s.open ? `${ui('openNow')} · ${ui('until')} ${fmtTime(s.until, lang)}` : `${ui('closedNow')} · ${ui('opensAt')} ${ui(s.when)} ${fmtTime(s.opens, lang)}`}
    </span>
  )
}
