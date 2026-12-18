import { useEffect, useRef, useState } from 'react'
import { useLang } from '../lib/i18n'
import { gsap, ScrollTrigger, reduced, coarse } from '../lib/motion'
import pages from '../content/pages.json'

const STAGES = pages.home.roastStages
// Bean temperature curve, (seconds, °C), drawn as the section scrolls.
const CURVE = [[0, 24], [40, 96], [90, 112], [180, 138], [270, 160], [360, 176], [465, 188], [550, 199], [600, 203], [640, 207]]
const toSec = (t) => { const [m, s] = t.split(':').map(Number); return m * 60 + s }
function tempAt(sec) {
  for (let i = 1; i < CURVE.length; i++) if (sec <= CURVE[i][0]) { const [a, ta] = CURVE[i - 1], [b, tb] = CURVE[i]; return ta + (tb - ta) * (sec - a) / (b - a) }
  return CURVE[CURVE.length - 1][1]
}
const W = 600, H = 220
// Room colour through the roast: ivory, warm sand, toasted, espresso.
const BG = [[0, [244, 239, 230]], [0.35, [236, 225, 205]], [0.62, [139, 98, 66]], [0.8, [52, 35, 24]], [1, [28, 19, 13]]]
function bgAt(p) {
  for (let i = 1; i < BG.length; i++) if (p <= BG[i][0]) { const [a, ca] = BG[i - 1], [b, cb] = BG[i]; const k = (p - a) / (b - a); return `rgb(${ca.map((v, j) => Math.round(v + (cb[j] - v) * k)).join(',')})` }
  return 'rgb(28,19,13)'
}
const px = (s) => (s / 640) * W, py = (t) => H - ((t - 20) / 200) * H
const PATH = CURVE.map(([s, t], i) => `${i ? 'L' : 'M'}${px(s).toFixed(1)},${py(t).toFixed(1)}`).join(' ')

export default function RoastSection() {
  const { t, num } = useLang()
  const root = useRef(null), canvas = useRef(null), path = useRef(null), dot = useRef(null), clock = useRef(null), temp = useRef(null)
  const [stage, setStage] = useState(0)

  useEffect(() => {
    let scene = null, cancelled = false
    const el = root.current
    let st = null
    import('../three/roast.js').then(({ createRoastScene }) => {
      if (cancelled) return
      try { scene = createRoastScene(canvas.current, { count: coarse() || innerWidth < 800 ? 240 : 520 }) } catch (e) { el.classList.add('no-webgl'); return }
      scene.start()
      if (st) scene.setProgress(st.progress)
    })
    const pin = el.querySelector('.roast__pin')
    const len = path.current.getTotalLength()
    gsap.set(path.current, { strokeDasharray: len, strokeDashoffset: len })
    const apply = (p) => {
      const sec = p * 640
      const T = tempAt(sec)
      path.current.style.strokeDashoffset = String(len * (1 - p))
      const pt = path.current.getPointAtLength(len * p)
      dot.current.setAttribute('cx', pt.x); dot.current.setAttribute('cy', pt.y)
      clock.current.textContent = num(`${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(Math.floor(sec % 60)).padStart(2, '0')}`)
      temp.current.textContent = num(Math.round(T))
      let s = 0; STAGES.forEach((x, i) => { if (sec >= toSec(x.t) - 5) s = i }); setStage(s)
      scene?.setProgress(p)
      // the room darkens as the roast develops
      pin.style.background = bgAt(p); el.classList.toggle('is-dark', p > 0.56)
    }
    const ctx = gsap.context(() => {
      st = ScrollTrigger.create({
        trigger: el, start: 'top top', end: () => '+=' + innerHeight * (reduced() ? 1.5 : 3.2), pin: el.querySelector('.roast__pin'), scrub: true,
        onUpdate: (self) => apply(self.progress)
      })
      apply(0)
    }, el)
    return () => { cancelled = true; ctx.revert(); scene?.dispose() }
  }, [num])

  const h = pages.home
  return (
    <section className="roast" ref={root} aria-labelledby="roast-title">
      <div className="roast__pin">
        <canvas ref={canvas} className="roast__canvas" aria-hidden="true" />
        <div className="roast__ui wrap">
          <div className="roast__head">
            <p className="kicker">{t(h.roastKicker)}</p>
            <h2 id="roast-title" className="h-serif roast__title">{t(h.roastTitle)}</h2>
          </div>
          <ol className="roast__stages">
            {STAGES.map((s, i) => (
              <li key={s.t} className={i === stage ? 'is-on' : i < stage ? 'is-past' : ''}>
                <span className="roast__t mono">{num(s.t)}</span>
                <div><h3>{t(s.title)}</h3><p>{t(s.body)}</p></div>
              </li>
            ))}
          </ol>
          <div className="roast__gauge" aria-hidden="true">
            <div className="roast__read"><span ref={temp} className="roast__temp">24</span><sup>°C</sup><span ref={clock} className="roast__clock mono">00:00</span></div>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="roast__curve">
              <line x1="0" x2={W} y1={py(199)} y2={py(199)} className="roast__fc" />
              <path d={PATH} className="roast__ghost" />
              <path d={PATH} ref={path} className="roast__line" />
              <circle r="5" ref={dot} className="roast__dot" />
            </svg>
          </div>
        </div>
      </div>
    </section>
  )
}
