import site from '../content/site.json'

// Current time in Dubai regardless of the visitor's timezone.
export function dubaiNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date())
  const get = (t) => parts.find((p) => p.type === t)?.value
  const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day: wd, minutes: parseInt(get('hour'), 10) % 24 * 60 + parseInt(get('minute'), 10) }
}
const toMin = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m }
export const rowFor = (day) => site.hours.find((h) => h.days.includes(day))

export function openStatus() {
  const { day, minutes } = dubaiNow()
  const r = rowFor(day)
  if (r && minutes >= toMin(r.open) && minutes < toMin(r.close)) return { open: true, until: r.close }
  if (r && minutes < toMin(r.open)) return { open: false, opens: r.open, when: 'today' }
  const next = rowFor((day + 1) % 7)
  return { open: false, opens: next ? next.open : '', when: 'tomorrow' }
}
export const fmtTime = (s, lang) => lang === 'ar' ? s.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : s
