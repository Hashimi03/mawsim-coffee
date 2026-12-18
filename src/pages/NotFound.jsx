import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import { useSeo } from '../lib/seo'
import { usePage } from '../lib/usePage'
import Magnetic from '../components/Magnetic'
import { Mark } from '../components/Logo'

export default function NotFound() {
  const { ui, to, lang } = useLang()
  const ref = useRef(null)
  useSeo({ lang, path: '/404', title: '404 · Mawsim', description: ui('notFound') })
  usePage(ref, [lang])
  return (
    <div ref={ref} className="page nf wrap">
      <Mark size={96} />
      <h1 className="phead__title" data-split>{ui('notFound')}</h1>
      <Magnetic><Link to={to('/')} className="btn btn--dark">{ui('goHome')}</Link></Magnetic>
    </div>
  )
}
