import { useEffect, useState } from 'react'
import { useLang } from '../lib/i18n'
import { lockScroll } from '../lib/motion'
import site from '../content/site.json'
import Img from './Img'

const POSTS = [
  { img: 'latte-pour', en: 'Saturday, 10:14. Third flat white of the morning for this hand.', ar: 'السبت، ١٠:١٤. ثالث فلات وايت هذا الصباح لهذه اليد.' },
  { img: 'cup-leaves', en: 'Long black on the window ledge. The ghaf outside is doing its best.', ar: 'لونغ بلاك على حافة النافذة. شجرة الغاف في الخارج تبذل جهدها.' },
  { img: 'iced-latte', en: 'Orange blossom latte is back until February.', ar: 'لاتيه ماء الزهر عاد حتى فبراير.' },
  { img: 'roaster', en: 'Tuesday roast. Gichathaini, batch 3 of 4.', ar: 'تحميص الثلاثاء. غيتشاثايني، الدفعة ٣ من ٤.' },
  { img: 'cheers', en: 'Three ways to start the week.', ar: 'ثلاث طرق لبدء الأسبوع.' },
  { img: 'chemex', en: 'Chemex for two, table six.', ar: 'كيمكس لشخصين، الطاولة السادسة.' }
]

export default function InstaGrid() {
  const { t, lang } = useLang()
  const [open, setOpen] = useState(-1)
  useEffect(() => { lockScroll(open >= 0); const k = (e) => { if (e.key === 'Escape') setOpen(-1); if (e.key === 'ArrowRight') setOpen((o) => o >= 0 ? (o + 1) % POSTS.length : o); if (e.key === 'ArrowLeft') setOpen((o) => o >= 0 ? (o + POSTS.length - 1) % POSTS.length : o) }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k) }, [open])
  const link = site.instagram.url
  return (
    <>
      <ul className="insta">
        {POSTS.map((p, i) => (
          <li key={p.img} data-reveal>
            <button type="button" className="insta__item" onClick={() => setOpen(i)} data-cursor={lang === 'ar' ? 'افتح' : 'Open'} aria-label={p[lang]}>
              <Img name={p.img} sizes="(max-width: 700px) 50vw, 33vw" alt="" />
              <span className="insta__cap">{p[lang]}</span>
            </button>
          </li>
        ))}
      </ul>
      {open >= 0 && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={() => setOpen(-1)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <Img name={POSTS[open].img} sizes="90vw" alt={POSTS[open][lang]} />
            <figcaption><b dir="ltr">{site.instagram.handle}</b> {POSTS[open][lang]}{link && <> · <a href={link} target="_blank" rel="noopener">Instagram ↗</a></>}</figcaption>
          </figure>
          <button type="button" className="lightbox__close" onClick={() => setOpen(-1)} aria-label="Close">✕</button>
        </div>
      )}
    </>
  )
}
