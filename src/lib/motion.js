import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })
export { gsap, ScrollTrigger }

export const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
export const coarse = () => typeof matchMedia !== 'undefined' && matchMedia('(hover: none), (pointer: coarse)').matches

let lenis = null
export function startLenis() {
  if (lenis || reduced() || navigator.webdriver) return lenis
  lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true, syncTouch: false })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((time) => lenis.raf(time * 1000))
  gsap.ticker.lagSmoothing(0)
  return lenis
}
export const getLenis = () => lenis
export function scrollTo(target, opts = {}) {
  if (lenis) lenis.scrollTo(target, { duration: 1.2, ...opts })
  else if (typeof target === 'number') window.scrollTo({ top: target, behavior: reduced() ? 'auto' : 'smooth' })
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
}
export function lockScroll(on) {
  if (lenis) on ? lenis.stop() : lenis.start()
  document.documentElement.classList.toggle('is-locked', on)
}

// Wraps each word of an element in spans so headlines can rise line by line.
export function splitWords(el) {
  if (el.dataset.splitDone) return el.querySelectorAll('.w > span')
  const walk = (node) => {
    ;[...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment()
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return }
          const w = document.createElement('span'); w.className = 'w'
          const i = document.createElement('span'); i.textContent = part
          w.appendChild(i); frag.appendChild(w)
        })
        n.replaceWith(frag)
      } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n)
    })
  }
  walk(el); el.dataset.splitDone = '1'
  return el.querySelectorAll('.w > span')
}

// Scans a page container for [data-reveal] / [data-split] / [data-parallax] and wires them to ScrollTrigger.
export function wireReveals(root) {
  const ctx = gsap.context(() => {
    if (reduced()) return
    root.querySelectorAll('[data-split]').forEach((el) => {
      const words = splitWords(el)
      gsap.set(words, { yPercent: 110 })
      ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(words, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.035, delay: parseFloat(el.dataset.delay || 0) }) })
    })
    const fades = gsap.utils.toArray(root.querySelectorAll('[data-reveal]:not([data-reveal="img"])'))
    gsap.set(fades, { autoAlpha: 0, y: 28 })
    ScrollTrigger.batch(fades, { start: 'top 90%', once: true, onEnter: (b) => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }) })
    root.querySelectorAll('[data-reveal="img"]').forEach((el) => {
      const img = el.querySelector('img')
      gsap.set(el, { clipPath: 'inset(12% 8% 12% 8%)' })
      if (img) gsap.set(img, { scale: 1.18 })
      ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => {
        gsap.to(el, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out' })
        if (img) gsap.to(img, { scale: 1, duration: 1.8, ease: 'expo.out' })
      } })
    })
    root.querySelectorAll('[data-parallax]').forEach((el) => {
      const amt = parseFloat(el.dataset.parallax) || 10
      gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } })
    })
  }, root)
  requestAnimationFrame(() => ScrollTrigger.refresh())
  return () => ctx.revert()
}
