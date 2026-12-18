import { useEffect, useRef } from 'react'
import { gsap, coarse, reduced } from '../lib/motion'

// Custom cursor (dot + ring with contextual label) and a warm "sunlight" spotlight that trails the pointer.
// Both are skipped on touch devices, where the native behaviour is better.
export default function Cursor() {
  const dot = useRef(null), ring = useRef(null), label = useRef(null), sun = useRef(null)
  useEffect(() => {
    if (coarse()) return
    document.documentElement.classList.add('has-cursor')
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.08 }), dy = gsap.quickTo(dot.current, 'y', { duration: 0.08 })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3.out' }), ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3.out' })
    const sx = gsap.quickTo(sun.current, 'x', { duration: reduced() ? 0 : 1.2, ease: 'power2.out' }), sy = gsap.quickTo(sun.current, 'y', { duration: reduced() ? 0 : 1.2, ease: 'power2.out' })
    let state = ''
    const setState = (s, text = '') => {
      if (s === state && label.current.textContent === text) return
      state = s; ring.current.dataset.state = s; label.current.textContent = text
    }
    const move = (e) => {
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); sx(e.clientX); sy(e.clientY)
      const t = e.target.closest?.('[data-cursor], a, button, input, textarea, select, label, [role="button"]')
      if (!t) return setState('')
      if (t.dataset.cursor) return setState('label', t.dataset.cursor)
      if (t.matches('input, textarea, select')) return setState('text')
      setState('link')
    }
    const down = () => ring.current.classList.add('is-down'), up = () => ring.current.classList.remove('is-down')
    const leave = () => document.documentElement.classList.add('cursor-out'), enter = () => document.documentElement.classList.remove('cursor-out')
    window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('pointerdown', down); window.addEventListener('pointerup', up)
    document.addEventListener('mouseleave', leave); document.addEventListener('mouseenter', enter)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); document.removeEventListener('mouseleave', leave); document.removeEventListener('mouseenter', enter); document.documentElement.classList.remove('has-cursor') }
  }, [])
  return (
    <>
      <div className="sunlight" ref={sun} aria-hidden="true" />
      <div className="cursor-ring" ref={ring} aria-hidden="true"><span ref={label} /></div>
      <div className="cursor-dot" ref={dot} aria-hidden="true" />
    </>
  )
}
