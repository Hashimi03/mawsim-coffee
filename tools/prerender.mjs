// Renders every route to static HTML so search engines and link previews get real content.
// Usage: node tools/prerender.mjs http://localhost:4173/mawsim-coffee dist
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
import path from 'node:path'
const [base, dist] = process.argv.slice(2)
const products = JSON.parse(fs.readFileSync('src/content/products.json', 'utf8'))
const site = JSON.parse(fs.readFileSync('src/content/site.json', 'utf8'))
const routes = ['/', '/story', '/menu', '/shop', ...products.categories.map((c) => '/shop/' + c.id), ...products.products.map((p) => '/shop/p/' + p.slug), '/visit', '/basket']
const all = [...routes, ...routes.map((r) => (r === '/' ? '/ar' : '/ar' + r))]
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--disable-gpu'] })
const pg = await b.newPage()
await pg.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }])
await pg.setViewport({ width: 1280, height: 900 })
await pg.setRequestInterception(true)
pg.on('request', (r) => (/three|roast|bag-/.test(r.url()) || r.resourceType() === 'image' ? r.abort() : r.continue()))
for (const r of all) {
  await pg.goto(base + r, { waitUntil: 'domcontentloaded' })
  await pg.waitForSelector('main .page', { timeout: 20000 })
  await new Promise((x) => setTimeout(x, 600))
  let html = await pg.evaluate(() => {
    document.querySelectorAll('.curtain, .cursor-dot, .cursor-ring, .sunlight').forEach((e) => e.removeAttribute('style'))
    document.querySelectorAll('canvas').forEach((c) => c.removeAttribute('width') || c.removeAttribute('height'))
    return '<!doctype html>\n' + document.documentElement.outerHTML
  })
  const file = path.join(dist, r === '/' ? '' : r, 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
  process.stdout.write('.')
}
await b.close()
const today = new Date().toISOString().slice(0, 10)
const url = (r) => site.siteUrl.replace(/\/$/, '') + (r === '/' ? '/' : r + '/')
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
  routes.filter((r) => r !== '/basket').map((r) => { const ar = r === '/' ? '/ar' : '/ar' + r; return [r, ar].map((u) => `  <url><loc>${url(u)}</loc><lastmod>${today}</lastmod><xhtml:link rel="alternate" hreflang="en" href="${url(r)}"/><xhtml:link rel="alternate" hreflang="ar" href="${url(ar)}"/></url>`).join('\n') }).join('\n') + '\n</urlset>\n')
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: ${new URL(site.siteUrl).pathname}basket/\nSitemap: ${site.siteUrl}sitemap.xml\n`)
console.log('\n' + all.length + ' pages prerendered')
