import { useEffect, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { wireReveals, scrollTo, ScrollTrigger } from './motion'

// Every page calls this with its root ref: reveals, hash scrolling, refresh on image load.
export function usePage(ref, deps = []) {
  const { hash } = useLocation()
  useLayoutEffect(() => {
    if (!ref.current) return
    const undo = wireReveals(ref.current)
    const imgs = ref.current.querySelectorAll('img')
    let pending = 0
    const done = () => { if (--pending <= 0) ScrollTrigger.refresh() }
    imgs.forEach((im) => { if (!im.complete) { pending++; im.addEventListener('load', done, { once: true }) } })
    return undo
  }, deps)
  useEffect(() => {
    if (!hash) return
    const id = decodeURIComponent(hash.slice(1))
    const t = setTimeout(() => { const el = document.getElementById(id); if (el) scrollTo(el, { offset: -90 }) }, 450)
    return () => clearTimeout(t)
  }, [hash])
}
