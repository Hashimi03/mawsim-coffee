import meta from '../content/images.json'
const BASE = import.meta.env.BASE_URL

// Responsive WebP from public/img/<name>-{640,1280,2000}.webp
export default function Img({ name, alt = '', sizes = '100vw', className, style, eager, position }) {
  const [w, h] = meta[name] || [1600, 1067]
  const src = (s) => `${BASE}img/${name}-${s}.webp`
  return (
    <img
      className={className}
      style={{ objectPosition: position, ...style }}
      src={src(1280)}
      srcSet={`${src(640)} 640w, ${src(1280)} 1280w, ${src(2000)} 2000w`}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchpriority={eager ? 'high' : undefined}
    />
  )
}
export const bagSrc = (slug, w = 800) => `${BASE}img/bags/${slug}-${w}.webp`
