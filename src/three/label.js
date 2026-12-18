// Draws the front and back labels of a Mawsim coffee bag onto canvases (used as 3D textures and stills).
const SERIF = '"Newsreader Variable", Newsreader, Georgia, serif'
const SANS = '"Geist Variable", Geist, system-ui, sans-serif'
const MONO = '"Geist Mono Variable", ui-monospace, monospace'
const ARAB = '"Noto Naskh Arabic Variable", "Noto Naskh Arabic", serif'

export function drawMark(ctx, x, y, r, color, accent) {
  // The Mawsim dial: a ring of twelve months with the current season filled in.
  ctx.save(); ctx.translate(x, y)
  ctx.strokeStyle = color; ctx.lineWidth = r * 0.09
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke()
  ctx.fillStyle = accent
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.72, -Math.PI / 2 - 0.05, -Math.PI / 2 + Math.PI / 2 + 0.05); ctx.closePath(); ctx.fill()
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.fillStyle = color; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86, r * 0.035, 0, Math.PI * 2); ctx.fill() }
  ctx.restore()
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = ''
  for (const w of words) {
    const test = line ? line + ' ' + w : w
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh } else line = test
  }
  ctx.fillText(line, x, y); return y + lh
}

function grain(ctx, W, H, amt = 14) {
  const img = ctx.getImageData(0, 0, W, H); const d = img.data
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n }
  ctx.putImageData(img, 0, 0)
}

export function frontLabel(p, W = 1024, H = 1480) {
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d'); const { paper, ink, accent } = p.bag
  x.fillStyle = paper; x.fillRect(0, 0, W, H)
  const m = W * 0.09
  // top crimp zone stays blank; label starts at 22%
  const top = H * 0.25
  drawMark(x, m + 34, top + 34, 34, ink, accent)
  x.fillStyle = ink; x.font = `600 30px ${SANS}`; x.textBaseline = 'middle'
  x.letterSpacing = '8px'; x.fillText('MAWSIM', m + 92, top + 26)
  x.letterSpacing = '0px'; x.font = `400 22px ${MONO}`; x.globalAlpha = 0.7; x.fillText('COFFEE ROASTERS · DUBAI', m + 92, top + 58); x.globalAlpha = 1
  x.fillRect(m, top + 110, W - 2 * m, 2)
  x.textBaseline = 'alphabetic'
  x.font = `400 26px ${MONO}`; x.fillText((p.origin.en || '').toUpperCase(), m, top + 175)
  x.font = `italic 400 118px ${SERIF}`
  let y = wrap(x, p.name.en, m - 4, top + 300, W - 2 * m, 112)
  x.font = `400 64px ${ARAB}`; x.textAlign = 'right'; x.direction = 'rtl'; x.fillText(p.name.ar, W - m, y + 20); x.textAlign = 'left'; x.direction = 'ltr'
  y += 110
  x.fillStyle = accent; x.fillRect(m, y, 120, 8); x.fillStyle = ink
  y += 70
  x.font = `400 40px ${SERIF}`
  x.fillText(p.notes.en.join(', '), m, y)
  y += 80
  x.font = `400 24px ${MONO}`
  const rows = [['PROCESS', p.process.en], ['ALTITUDE', p.altitude], ['VARIETY', p.variety]]
  rows.forEach(([k, v]) => { x.globalAlpha = 0.6; x.fillText(k, m, y); x.globalAlpha = 1; x.fillText(v.toUpperCase(), m + 220, y); y += 44 })
  // footer
  x.fillRect(m, H - 210, W - 2 * m, 2)
  x.font = `400 24px ${MONO}`; x.fillText('ROASTED 16.12.26 · FOR ' + ({ filter: 'FILTER', espresso: 'ESPRESSO', omni: 'FILTER + ESPRESSO' })[p.roast], m, H - 160)
  x.font = `italic 400 64px ${SERIF}`; x.textAlign = 'right'; x.fillText(p.sizes[0].label, W - m, H - 90); x.textAlign = 'left'
  x.font = `400 24px ${MONO}`; x.globalAlpha = 0.6; x.fillText('SEASON 04', m, H - 100); x.globalAlpha = 1
  grain(x, W, H)
  return c
}

export function backLabel(p, W = 1024, H = 1480) {
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const x = c.getContext('2d'); const { paper, ink, accent } = p.bag
  x.fillStyle = paper; x.fillRect(0, 0, W, H)
  const m = W * 0.1; let y = H * 0.3
  x.fillStyle = ink
  x.font = `400 24px ${MONO}`; x.fillText('HOW WE BREW IT', m, y); y += 70
  x.font = `italic 400 52px ${SERIF}`; y = wrap(x, p.brew.en, m, y, W - 2 * m, 62) + 40
  x.font = `400 24px ${MONO}`; x.fillText('GROWN BY', m, y); y += 56
  x.font = `400 36px ${SERIF}`; y = wrap(x, p.producer.en, m, y, W - 2 * m, 46) + 60
  x.fillStyle = accent; x.fillRect(m, y, W - 2 * m, 2); x.fillStyle = ink; y += 70
  x.font = `400 22px ${MONO}`; x.globalAlpha = 0.7
  ;['Store sealed, away from light.', 'Best between 7 and 35 days after roasting.', 'Unit A41, Alserkal Avenue, Dubai'].forEach((l) => { x.fillText(l.toUpperCase(), m, y); y += 38 })
  x.globalAlpha = 1
  drawMark(x, W / 2, H - 170, 46, ink, accent)
  grain(x, W, H)
  return c
}
