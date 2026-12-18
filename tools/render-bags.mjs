import puppeteer from 'puppeteer-core'
import fs from 'node:fs'
const url = process.argv[2], outDir = process.argv[3]
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const pg = await b.newPage(); await pg.setViewport({ width: 1000, height: 1250, deviceScaleFactor: 1 })
pg.on('console', (m) => console.log('page:', m.text())); pg.on('pageerror', (e) => console.log('ERR', e.message))
await pg.goto(url, { waitUntil: 'networkidle0' })
const res = await pg.evaluate(() => window.renderBags())
fs.mkdirSync(outDir, { recursive: true })
for (const [k, v] of Object.entries(res)) fs.writeFileSync(`${outDir}/${k}.png`, Buffer.from(v.split(',')[1], 'base64'))
console.log(Object.keys(res).length, 'bags'); await b.close()
