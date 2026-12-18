import puppeteer from 'puppeteer-core'
const [url, out, w = 1600, h = 2000] = process.argv.slice(2)
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] })
const pg = await b.newPage(); await pg.setViewport({ width: +w, height: +h })
await pg.goto(url, { waitUntil: 'networkidle0' }); await pg.evaluate(() => document.fonts.ready); await new Promise((r) => setTimeout(r, 500))
await pg.screenshot({ path: out, type: 'jpeg', quality: 92 }); await b.close()
