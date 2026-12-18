// Usage: node tools/qa.mjs <baseUrl> <outDir> <w> <h> <mobile:0|1> route1@y1,y2 route2@...
import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const [base, out, w, h, mob, ...routes] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const pg = await b.newPage()
await pg.setViewport({ width: +w, height: +h, deviceScaleFactor: mob === '1' ? 2 : 1, isMobile: mob === '1', hasTouch: mob === '1' })
if (mob === '1') await pg.setUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1')
const errs = []
pg.on('pageerror', (e) => errs.push('PAGEERR ' + e.message))
pg.on('console', (m) => { if (m.type() === 'error' && !/GL Driver|favicon/.test(m.text())) errs.push('CONSOLE ' + m.text()) })
for (const r of routes) {
  const [path, ys = '0'] = r.split('@')
  await pg.goto(base + path, { waitUntil: 'networkidle2', timeout: 60000 }).catch((e) => errs.push('GOTO ' + path + ' ' + e.message))
  await pg.evaluate(() => document.fonts.ready); await new Promise((x) => setTimeout(x, 1200))
  const ov = await pg.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, H: document.documentElement.scrollHeight }))
  if (ov.sw > ov.cw) errs.push(`OVERFLOW ${path} ${ov.sw}>${ov.cw}`)
  for (const y of ys.split(',')) {
    const px = y.endsWith('%') ? Math.round((ov.H - +h) * parseFloat(y) / 100) : +y
    await pg.evaluate((v) => window.scrollTo(0, v), px); await new Promise((x) => setTimeout(x, 900))
    const name = `${path.replace(/[\/#]/g, '_') || 'home'}_${y.replace('%', 'p')}.jpg`
    await pg.screenshot({ path: `${out}/${name}`, type: 'jpeg', quality: 70 })
  }
  console.log(path, 'H=' + ov.H)
}
console.log(errs.length ? errs.join('\n') : 'no errors')
await b.close()
