import { useEffect } from 'react'
import site from '../content/site.json'

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el) }
  el.setAttribute('content', content)
}
function setLink(rel, href, extra = {}) {
  const sel = `link[rel="${rel}"]` + (extra.hreflang ? `[hreflang="${extra.hreflang}"]` : '')
  let el = document.head.querySelector(sel)
  if (!el) { el = document.createElement('link'); el.rel = rel; Object.entries(extra).forEach(([k, v]) => el.setAttribute(k, v)); document.head.appendChild(el) }
  el.href = href
}

// Per-page title, description, canonical, hreflang, Open Graph and JSON-LD.
export function useSeo({ title, description, path = '/', lang = 'en', image = 'img/hero-cortado-1280.webp', jsonld }) {
  useEffect(() => {
    const base = site.siteUrl.replace(/\/$/, '')
    const enUrl = base + (path === '/' ? '/' : path + '/')
    const arUrl = base + '/ar' + (path === '/' ? '/' : path + '/')
    const url = lang === 'ar' ? arUrl : enUrl
    document.title = title
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', 'website')
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', base + '/' + image)
    setMeta('property', 'og:locale', lang === 'ar' ? 'ar_AE' : 'en_AE')
    setMeta('name', 'twitter:card', 'summary_large_image')
    setLink('canonical', url)
    setLink('alternate', enUrl, { hreflang: 'en' })
    setLink('alternate', arUrl, { hreflang: 'ar' })
    let s = document.getElementById('ld-page')
    if (jsonld) {
      if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ld-page'; document.head.appendChild(s) }
      s.textContent = JSON.stringify(jsonld)
    } else if (s) s.remove()
  }, [title, description, path, lang, image, jsonld])
}

export function cafeJsonLd() {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  return {
    '@context': 'https://schema.org',
    '@type': 'CafeOrCoffeeShop',
    name: site.legalName,
    url: site.siteUrl,
    image: site.siteUrl + 'img/pourover-bar-1280.webp',
    servesCuisine: 'Specialty coffee',
    priceRange: 'AED 16–58',
    telephone: site.phone,
    address: { '@type': 'PostalAddress', streetAddress: site.address.en[0] + ', ' + site.address.en[1], addressLocality: 'Dubai', addressCountry: 'AE' },
    geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
    openingHoursSpecification: site.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.days.map((d) => dayNames[d]), opens: h.open, closes: h.close })),
    hasMenu: site.siteUrl + 'menu/'
  }
}
