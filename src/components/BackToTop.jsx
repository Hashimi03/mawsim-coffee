import { useEffect, useRef, useState } from 'react'
import { scrollTo } from '../lib/motion'
import { useLang } from '../lib/i18n'
import Magnetic from './Magnetic'

export default function BackToTop() {
  const { ui } = useLang()
  const [show, setShow] = useState(false)
  const circle = useRef(null)
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? scrollY / max : 0
      setShow(scrollY > innerHeight * 0.9)
      if (circle.current) circle.current.style.strokeDashoffset = String(113.1 * (1 - p))
    }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <div className={`totop ${show ? 'is-on' : ''}`}>
      <Magnetic strength={0.4}>
        <button type="button" onClick={() => scrollTo(0)} aria-label={ui('backToTop')} data-cursor={ui('backToTop')}>
          <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" className="totop__track" /><circle ref={circle} cx="20" cy="20" r="18" className="totop__bar" /></svg>
          <span aria-hidden="true">↑</span>
        </button>
      </Magnetic>
    </div>
  )
}
