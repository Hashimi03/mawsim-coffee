// Portfolio screenshots: desktop frames at 1600x1000 @2x, phone frames 390x844 @3x.
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const [base, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true })
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
async function shot(page, path, name, { y = 0, sel, prep } = {}) {
  await page.goto(base + path, { waitUntil: 'domcontentloaded' }); await page.waitForSelector('main .page'); await page.evaluate(() => document.fonts.ready); await wait(2500)
  if (sel) y = await page.$eval(sel, (e) => e.getBoundingClientRect().top + scrollY - 0)
  if (y) { await page.evaluate((v) => window.scrollTo(0, v), y); await wait(1800) }
  if (prep) { await prep(page); }
  await page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 90 })
}
const d = await b.newPage(); await d.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 })
await shot(d, '/', '01-home-hero')
await shot(d, '/', '02-home-roast-green', { sel: '.roast', prep: async (p) => { await p.evaluate(() => scrollBy(0, innerHeight * 0.4)); await wait(2500) } })
await shot(d, '/', '03-home-roast-drop', { sel: '.roast', prep: async (p) => { await p.evaluate(() => scrollBy(0, innerHeight * 3.1)); await wait(2500) } })
await shot(d, '/', '04-home-coffees', { sel: '#coffees', prep: async (p) => { await p.evaluate(() => scrollBy(0, 60)); await wait(400); const r = await p.$eval('.cidx__row[data-slug="yemen-haraz"]', (e) => { const b = e.getBoundingClientRect(); return [b.left + b.width * 0.55, b.top + b.height / 2] }); await p.mouse.move(r[0] - 40, r[1]); await p.mouse.move(r[0], r[1], { steps: 8 }); await wait(1500) } })
await shot(d, '/', '05-home-season-ring', { sel: '.philo', prep: async (p) => { await p.evaluate(() => scrollBy(0, -80)); await wait(2500) } })
await shot(d, '/menu', '06-menu', { y: 620 })
await shot(d, '/shop', '07-shop', { y: 380 })
await shot(d, '/shop/p/yemen-haraz', '08-product-3d-bag')
await shot(d, '/story', '09-story', { sel: '#sourcing', prep: async (p) => { await p.evaluate(() => scrollBy(0, -60)); await wait(1500) } })
await shot(d, '/visit', '10-visit', { y: 0 })
await shot(d, '/ar', '11-arabic-home')
const m = await b.newPage(); await m.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true })
await m.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1')
await shot(m, '/', 'm1-home')
await shot(m, '/', 'm2-roast', { sel: '.roast', prep: async (p) => { await p.evaluate(() => scrollBy(0, innerHeight * 2.4)); await wait(2500) } })
await shot(m, '/menu', 'm3-menu', { y: 900 })
await shot(m, '/shop/p/house-espresso', 'm4-product')
await shot(m, '/', 'm5-nav', { prep: async (p) => { await p.click('.nav__burger'); await wait(1400) } })
await shot(m, '/ar/shop', 'm6-arabic-shop', { y: 300 })
await b.close(); console.log('done')
