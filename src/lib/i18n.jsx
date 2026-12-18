import { createContext, useContext, useMemo } from 'react'
import site from '../content/site.json'

const UI = {
  home: { en: 'Home', ar: 'الرئيسية' },
  story: { en: 'Our story', ar: 'قصتنا' },
  menu: { en: 'Menu', ar: 'القائمة' },
  shop: { en: 'Shop', ar: 'المتجر' },
  visit: { en: 'Visit', ar: 'زورونا' },
  basket: { en: 'Basket', ar: 'السلة' },
  allProducts: { en: 'Everything', ar: 'كل المنتجات' },
  seeMenu: { en: 'See the menu', ar: 'تصفّح القائمة' },
  shopCoffee: { en: 'Shop coffee', ar: 'تسوّق القهوة' },
  openNow: { en: 'Open now', ar: 'مفتوح الآن' },
  closedNow: { en: 'Closed now', ar: 'مغلق الآن' },
  until: { en: 'until', ar: 'حتى' },
  opensAt: { en: 'opens', ar: 'يفتح' },
  today: { en: 'today', ar: 'اليوم' },
  tomorrow: { en: 'tomorrow', ar: 'غدًا' },
  readStory: { en: 'Read our story', ar: 'اقرأ قصتنا' },
  getDirections: { en: 'Get directions', ar: 'الاتجاهات' },
  whatsapp: { en: 'WhatsApp us', ar: 'راسلنا على واتساب' },
  hours: { en: 'Opening hours', ar: 'ساعات العمل' },
  address: { en: 'Address', ar: 'العنوان' },
  contact: { en: 'Contact', ar: 'التواصل' },
  addToBasket: { en: 'Add to basket', ar: 'أضف إلى السلة' },
  added: { en: 'Added', ar: 'أُضيف' },
  size: { en: 'Size', ar: 'الحجم' },
  qty: { en: 'Quantity', ar: 'الكمية' },
  notes: { en: 'Tastes like', ar: 'النكهة' },
  process: { en: 'Process', ar: 'المعالجة' },
  altitude: { en: 'Altitude', ar: 'الارتفاع' },
  variety: { en: 'Variety', ar: 'الصنف' },
  producer: { en: 'Producer', ar: 'المنتج' },
  brewGuide: { en: 'How we brew it', ar: 'كيف نحضّرها' },
  roastFor: { en: 'Roasted for', ar: 'محمّصة لـ' },
  roast_filter: { en: 'Filter', ar: 'التقطير' },
  roast_espresso: { en: 'Espresso', ar: 'الإسبريسو' },
  roast_omni: { en: 'Filter & espresso', ar: 'التقطير والإسبريسو' },
  details: { en: 'Details', ar: 'التفاصيل' },
  from: { en: 'from', ar: 'من' },
  view: { en: 'View', ar: 'عرض' },
  drag: { en: 'Drag', ar: 'اسحب' },
  dragToTurn: { en: 'Drag to turn the bag', ar: 'اسحب لتدوير الكيس' },
  youMayLike: { en: 'Goes well with', ar: 'يناسبها أيضًا' },
  emptyBasket: { en: 'Your basket is empty.', ar: 'سلتك فارغة.' },
  subtotal: { en: 'Subtotal', ar: 'المجموع' },
  requestOrder: { en: 'Request this order', ar: 'اطلب هذا الطلب' },
  continueShopping: { en: 'Keep browsing', ar: 'تابع التصفح' },
  remove: { en: 'Remove', ar: 'إزالة' },
  close: { en: 'Close', ar: 'إغلاق' },
  backToTop: { en: 'Back to top', ar: 'إلى الأعلى' },
  language: { en: 'العربية', ar: 'English' },
  skip: { en: 'Skip to content', ar: 'تخطَّ إلى المحتوى' },
  name: { en: 'Name', ar: 'الاسم' },
  phone: { en: 'Mobile', ar: 'الجوال' },
  email: { en: 'Email', ar: 'البريد الإلكتروني' },
  message: { en: 'Message', ar: 'الرسالة' },
  topic: { en: 'About', ar: 'الموضوع' },
  send: { en: 'Send', ar: 'إرسال' },
  sending: { en: 'Sending…', ar: 'جارٍ الإرسال…' },
  required: { en: 'Required', ar: 'مطلوب' },
  invalidEmail: { en: 'That email doesn’t look right', ar: 'البريد الإلكتروني غير صحيح' },
  invalidPhone: { en: 'Use a UAE mobile, e.g. 050 123 4567', ar: 'أدخل رقم جوال إماراتي، مثل ٠٥٠١٢٣٤٥٦٧' },
  pickup: { en: 'Collect from the café', ar: 'استلام من المقهى' },
  delivery: { en: 'Deliver in the UAE', ar: 'توصيل داخل الإمارات' },
  area: { en: 'Area / emirate', ar: 'المنطقة / الإمارة' },
  grind: { en: 'Grind', ar: 'الطحن' },
  wholeBean: { en: 'Whole bean', ar: 'حبوب كاملة' },
  groundFilter: { en: 'Ground for filter', ar: 'مطحونة للتقطير' },
  groundEspresso: { en: 'Ground for espresso', ar: 'مطحونة للإسبريسو' },
  newsletter: { en: 'The Season Letter', ar: 'رسالة الموسم' },
  newsletterLead: { en: 'One email when the menu changes. About four a year.', ar: 'رسالة واحدة حين تتغيّر القائمة. حوالي أربع رسائل في السنة.' },
  subscribe: { en: 'Subscribe', ar: 'اشترك' },
  subscribed: { en: 'You’re on the list.', ar: 'تمت إضافتك إلى القائمة.' },
  orderSent: { en: 'Thank you. Your request is with us.', ar: 'شكرًا لك. وصلنا طلبك.' },
  orderSentBody: { en: 'We confirm every order by WhatsApp or phone within two hours, 8:00 to 20:00. Pay on collection or by card link.', ar: 'نؤكد كل طلب عبر واتساب أو الهاتف خلال ساعتين، من ٨:٠٠ إلى ٢٠:٠٠. الدفع عند الاستلام أو عبر رابط بطاقة.' },
  reference: { en: 'Reference', ar: 'المرجع' },
  openWhatsapp: { en: 'Also send on WhatsApp', ar: 'أرسله أيضًا على واتساب' },
  msgSent: { en: 'Message received. We reply within one working day.', ar: 'وصلت رسالتك. نرد خلال يوم عمل واحد.' },
  notFound: { en: 'This page has gone out of season.', ar: 'انتهى موسم هذه الصفحة.' },
  goHome: { en: 'Back to the front door', ar: 'العودة إلى الباب الأمامي' },
  item: { en: 'item', ar: 'منتج' },
  items: { en: 'items', ar: 'منتجات' },
  viewBasket: { en: 'View basket', ar: 'عرض السلة' },
  inSeason: { en: 'In season', ar: 'في موسمها' },
  all: { en: 'All', ar: 'الكل' },
  credits: { en: 'Photography: Unsplash contributors', ar: 'الصور: مساهمو Unsplash' },
  concept: { en: 'Concept brand and website by TheCyberCamel', ar: 'علامة ومشروع تصميم من TheCyberCamel' }
}

const Ctx = createContext(null)

export function LangProvider({ lang, children }) {
  const value = useMemo(() => {
    const t = (o) => (o == null ? '' : typeof o === 'object' && !Array.isArray(o) ? (o[lang] ?? o.en) : o)
    const ui = (k) => (UI[k] ? UI[k][lang] : k)
    const to = (p = '/') => (lang === 'ar' ? (p === '/' ? '/ar' : '/ar' + p) : p)
    const cur = t(site.currency)
    const money = (n) => lang === 'ar' ? `${n.toLocaleString('ar-AE')} ${cur}` : `${cur} ${n.toLocaleString('en-AE')}`
    const num = (n) => lang === 'ar' ? Number(n).toLocaleString('ar-AE') : String(n)
    return { lang, dir: lang === 'ar' ? 'rtl' : 'ltr', t, ui, to, money, num }
  }, [lang])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useLang = () => useContext(Ctx)
