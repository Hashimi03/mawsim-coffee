import { useEffect, useRef, Suspense, lazy } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { LangProvider } from './lib/i18n'
import { startLenis, getLenis, gsap, ScrollTrigger, reduced } from './lib/motion'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Cursor from './components/Cursor'
import BackToTop from './components/BackToTop'
import BasketDrawer from './components/BasketDrawer'
import { Mark } from './components/Logo'
import Home from './pages/Home'
const Story = lazy(() => import('./pages/Story'))
const Menu = lazy(() => import('./pages/Menu'))
const Shop = lazy(() => import('./pages/Shop'))
const Product = lazy(() => import('./pages/Product'))
const Visit = lazy(() => import('./pages/Visit'))
const Basket = lazy(() => import('./pages/Basket'))
const NotFound = lazy(() => import('./pages/NotFound'))

function Curtain() {
  const { pathname } = useLocation()
  const el = useRef(null), first = useRef(true)
  useEffect(() => {
    const c = el.current
    if (first.current) {
      first.current = false
      if (reduced() || navigator.webdriver) { gsap.set(c, { autoAlpha: 0 }); return }
      const tl = gsap.timeline()
      tl.fromTo(c.querySelector('.mark__season'), { scale: 0, transformOrigin: '20px 20px' }, { scale: 1, duration: 0.7, ease: 'expo.out' })
        .to(c, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=0.15')
        .set(c, { autoAlpha: 0, yPercent: 0 })
      return
    }
    if (!location.hash) { getLenis()?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0) }
    if (reduced()) return
    gsap.timeline()
      .set(c, { autoAlpha: 1, yPercent: 0, clipPath: 'inset(0 0 0 0)' })
      .to(c, { clipPath: 'inset(0 0 100% 0)', duration: 0.8, ease: 'expo.inOut', delay: 0.05 })
      .set(c, { autoAlpha: 0, clipPath: 'inset(0 0 0 0)' })
    requestAnimationFrame(() => ScrollTrigger.refresh())
  }, [pathname])
  return <div className="curtain" ref={el} aria-hidden="true"><Mark size={64} /></div>
}

function Shell({ lang }) {
  useEffect(() => { startLenis() }, [])
  return (
    <LangProvider lang={lang}>
      <div className={`app lang-${lang}`} lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <Nav />
        <main id="main" tabIndex={-1}>
          <Suspense fallback={<div className="page-loading" />}>
            <Routes>
              <Route index element={<Home />} />
              <Route path="story" element={<Story />} />
              <Route path="menu" element={<Menu />} />
              <Route path="shop" element={<Shop />} />
              <Route path="shop/:cat" element={<Shop />} />
              <Route path="shop/p/:slug" element={<Product />} />
              <Route path="visit" element={<Visit />} />
              <Route path="basket" element={<Basket />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <BasketDrawer />
        <BackToTop />
        <Cursor />
        <Curtain />
      </div>
    </LangProvider>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/ar/*" element={<Shell lang="ar" />} />
      <Route path="/*" element={<Shell lang="en" />} />
    </Routes>
  )
}
