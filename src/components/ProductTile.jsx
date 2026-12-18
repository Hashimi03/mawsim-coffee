import { Link } from 'react-router-dom'
import { useLang } from '../lib/i18n'
import Img, { bagSrc } from './Img'
import Tilt from './Tilt'

export default function ProductTile({ p, big = false }) {
  const { t, ui, to, money } = useLang()
  const coffee = p.category === 'coffee'
  return (
    <Tilt className={`ptile ${big ? 'ptile--big' : ''} ${coffee ? 'ptile--coffee' : ''}`} max={5} data-reveal>
      <Link to={to('/shop/p/' + p.slug)} data-cursor={ui('view')}>
        <div className="ptile__media" style={coffee ? { '--paper': p.bag.paper, '--accent': p.bag.accent } : undefined}>
          {coffee
            ? <img src={bagSrc(p.slug, big ? 1200 : 800)} srcSet={`${bagSrc(p.slug, 400)} 400w, ${bagSrc(p.slug, 800)} 800w, ${bagSrc(p.slug, 1200)} 1200w`} sizes={big ? '(max-width: 800px) 100vw, 50vw' : '(max-width: 800px) 50vw, 25vw'} alt={t(p.name)} loading="lazy" width="800" height="1000" />
            : <Img name={p.image} sizes={big ? '(max-width: 800px) 100vw, 50vw' : '(max-width: 800px) 50vw, 25vw'} alt={t(p.name)} />}
          {coffee && <span className="ptile__notes">{t(p.notes).join(' · ')}</span>}
        </div>
        <div className="ptile__meta">
          <span className="ptile__name">{coffee && <small>{t(p.origin)}</small>}{t(p.name)}</span>
          <span className="ptile__price mono">{p.sizes.length > 1 ? ui('from') + ' ' : ''}{money(p.sizes[0].price)}</span>
        </div>
      </Link>
    </Tilt>
  )
}
