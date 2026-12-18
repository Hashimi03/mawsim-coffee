import '@fontsource-variable/newsreader/opsz.css'
import '@fontsource-variable/newsreader/opsz-italic.css'
import '@fontsource-variable/geist'
import '@fontsource-variable/geist-mono'
import '@fontsource-variable/noto-naskh-arabic'
import { createBagStage } from '../src/three/bag.js'
import catalogue from '../src/content/products.json'

window.renderBags = async () => {
  await Promise.all(['italic 100px "Newsreader Variable"', '100px "Newsreader Variable"', '30px "Geist Variable"', '30px "Geist Mono Variable"', '60px "Noto Naskh Arabic Variable"'].map((f) => document.fonts.load(f, 'Aa موسم')))
  await document.fonts.ready
  const stage = createBagStage(document.getElementById('c'), { interactive: false })
  const out = {}
  for (const p of catalogue.products.filter((x) => x.category === 'coffee')) {
    stage.set(p); stage.renderOnce(-0.42)
    out[p.slug] = document.getElementById('c').toDataURL('image/png')
  }
  return out
}
