export function Mark({ size = 28, accent = 'var(--olive)' }) {
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={20 + Math.cos(a) * 15.2} cy={20 + Math.sin(a) * 15.2} r="0.9" fill="currentColor" /> })
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" className="mark">
      <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M20 20 L20 7 A13 13 0 0 1 33 20 Z" fill={accent} className="mark__season" />
      {ticks}
    </svg>
  )
}
export default function Logo({ lang }) {
  return (
    <span className="logo">
      <Mark />
      <span className="logo__word">{lang === 'ar' ? 'موسم' : 'Mawsim'}</span>
    </span>
  )
}
