import { useEffect, useRef } from 'react'
import { gsap, coarse } from '../lib/motion'

// 3D tilt with a soft light sheen that follows the pointer.
export default function Tilt({ children, max = 7, className = '', as: Tag = 'div', ...rest }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current; if (!el || coarse()) return
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.5, ease: 'power3.out' })
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.5, ease: 'power3.out' })
    gsap.set(el, { transformPerspective: 900 })
    const move = (e) => {
      const r = el.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height
      ry((px - 0.5) * max * 2); rx(-(py - 0.5) * max * 2)
      el.style.setProperty('--gx', `${px * 100}%`); el.style.setProperty('--gy', `${py * 100}%`)
    }
    const leave = () => { rx(0); ry(0) }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave)
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave) }
  }, [max])
  return <Tag ref={ref} className={`tilt ${className}`} {...rest}>{children}<span className="tilt__glare" aria-hidden="true" /></Tag>
}
