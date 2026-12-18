import site from '../content/site.json'

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const isUaePhone = (v) => /^(?:\+?971|0)?\s?5\d(?:[\s-]?\d){7}$/.test(v.trim().replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)))

export function reference(prefix = 'MW') {
  const d = new Date(); const s = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `${prefix}-${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${s}`
}

export function whatsappLink(text) {
  const n = (site.whatsapp || '').replace(/\D/g, '')
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`
}

// Sends a form. With site.formEndpoint set (Formspree, Getform, a Google Apps Script URL...)
// it POSTs JSON there. Without one it keeps a copy in the browser so the demo still completes,
// and the visitor can forward the same text by WhatsApp.
export async function submitForm(kind, data) {
  const payload = { kind, ...data, sentAt: new Date().toISOString(), page: location.href }
  if (site.formEndpoint) {
    const res = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) })
    if (!res.ok) throw new Error('send-failed')
  } else {
    await new Promise((r) => setTimeout(r, 700))
    try { const k = 'mawsim.outbox'; const box = JSON.parse(localStorage.getItem(k) || '[]'); box.push(payload); localStorage.setItem(k, JSON.stringify(box.slice(-20))) } catch {}
  }
  return payload
}
