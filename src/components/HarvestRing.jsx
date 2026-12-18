import { useEffect, useRef, useState } from 'react'
import { useLang } from '../lib/i18n'
import { gsap, ScrollTrigger, reduced } from '../lib/motion'

// When each origin is fresh on our menu in Dubai (months, 0 = January). Edit freely.
const ORIGINS = [
  { id: 'eth', en: 'Ethiopia', ar: 'إثيوبيا', from: 4, to: 9, c: '#8C7AA6' },
  { id: 'ken', en: 'Kenya', ar: 'كينيا', from: 3, to: 8, c: '#4F6B3A' },
  { id: 'yem', en: 'Yemen', ar: 'اليمن', from: 2, to: 7, c: '#A4532D' },
  { id: 'pan', en: 'Panama', ar: 'بنما', from: 5, to: 9, c: '#5E6B3F' },
  { id: 'col', en: 'Colombia', ar: 'كولومبيا', from: 9, to: 14, c: '#B5485A' },
  { id: 'bra', en: 'Brazil', ar: 'البرازيل', from: 9, to: 15, c: '#C9A66B' }
]
const M = { en: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], ar: ['ينا', 'فبر', 'مار', 'أبر', 'ماي', 'يون', 'يول', 'أغس', 'سبت', 'أكت', 'نوف', 'ديس'] }
const C = 200
const pol = (r, m) => { const a = (m / 12) * Math.PI * 2 - Math.PI / 2; return [C + r * Math.cos(a), C + r * Math.sin(a)] }
function arc(r, a, b) {
  const [x1, y1] = pol(r, a), [x2, y2] = pol(r, b)
  return `M${x1.toFixed(2)},${y1.toFixed(2)} A${r},${r} 0 ${b - a > 6 ? 1 : 0} 1 ${x2.toFixed(2)},${y2.toFixed(2)}`
}

export default function HarvestRing() {
  const { lang } = useLang()
  const [hot, setHot] = useState(null)
  const svg = useRef(null)
  const now = new Date().getMonth() + new Date().getDate() / 31
  useEffect(() => {
    if (reduced()) return
    const ctx = gsap.context(() => {
      const arcs = svg.current.querySelectorAll('.ring__arc')
      arcs.forEach((p) => { const l = p.getTotalLength(); gsap.set(p, { strokeDasharray: l, strokeDashoffset: l }) })
      ScrollTrigger.create({ trigger: svg.current, start: 'top 75%', once: true, onEnter: () => gsap.to(arcs, { strokeDashoffset: 0, duration: 1.6, ease: 'power3.inOut', stagger: 0.12 }) })
      gsap.to(svg.current.querySelector('.ring__months'), { rotation: 8, svgOrigin: `${C} ${C}`, ease: 'none', scrollTrigger: { trigger: svg.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    }, svg)
    return () => ctx.revert()
  }, [])
  const [nx, ny] = pol(184, now)
  return (
    <div className="ring">
      <svg ref={svg} viewBox="0 0 400 400" className="ring__svg" role="img" aria-label={lang === 'ar' ? 'تقويم مواسم القهوة' : 'Coffee season calendar'}>
        <g className="ring__months">
          {M[lang].map((m, i) => { const [x, y] = pol(176, i + 0.5); return <text key={i} x={x} y={y} className="ring__m" textAnchor="middle" dominantBaseline="middle">{m}</text> })}
          {Array.from({ length: 12 }, (_, i) => { const [x1, y1] = pol(160, i), [x2, y2] = pol(166, i); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="ring__tick" /> })}
        </g>
        <circle cx={C} cy={C} r="163" className="ring__guide" />
        {ORIGINS.map((o, i) => (
          <path key={o.id} d={arc(146 - i * 17, o.from, o.to)} stroke={o.c} className={`ring__arc ${hot && hot !== o.id ? 'is-dim' : ''}`} onMouseEnter={() => setHot(o.id)} onMouseLeave={() => setHot(null)} />
        ))}
        <line x1={C} y1={C} x2={nx} y2={ny} className="ring__now" />
        <circle cx={nx} cy={ny} r="4.5" className="ring__nowdot" />
        <text x={C} y={C - 6} textAnchor="middle" className="ring__center">{lang === 'ar' ? 'الآن' : 'Now'}</text>
        <text x={C} y={C + 18} textAnchor="middle" className="ring__center2">{new Date().toLocaleDateString(lang === 'ar' ? 'ar-AE' : 'en-GB', { month: 'long' })}</text>
      </svg>
      <ul className="ring__legend">
        {ORIGINS.map((o) => (
          <li key={o.id} onMouseEnter={() => setHot(o.id)} onMouseLeave={() => setHot(null)} className={hot === o.id ? 'is-hot' : ''}>
            <i style={{ background: o.c }} />{o[lang]}
          </li>
        ))}
      </ul>
    </div>
  )
}
