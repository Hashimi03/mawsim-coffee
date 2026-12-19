# Mawsim · specialty coffee roastery & café, Dubai

Brand website for Mawsim, an independent specialty roastery and café at Alserkal Avenue, Dubai.
Designed and built by TheCyberCamel. English and Arabic (RTL).

**Live:** https://hashimi03.github.io/mawsim-coffee/

## Pages
Home · Our story · Menu · Shop (coffee, brewing, goods) · Product pages · Visit · Basket / order request

## What is in it
- Scroll-driven 3D roast (three.js instanced beans, GSAP ScrollTrigger): the beans and the room
  change colour through a real roast profile, with the temperature curve drawn as you scroll.
- 3D coffee bags generated from the product data (labels drawn on canvas), live on product pages
  and pre-rendered as stills for the shop.
- GSAP + Lenis motion: page curtain, split-line headlines, image reveals, velocity marquee,
  magnetic buttons, tilt cards, custom cursor with a warm "sunlight" spotlight, sticky frosted nav
  with dropdowns, animated mobile menu, back-to-top progress ring. Touch devices get native behaviour.
- Basket stored in the browser, order-request and contact forms with validation, WhatsApp hand-off.
- SEO: every page pre-rendered to static HTML, per-page titles and descriptions, canonical +
  hreflang, JSON-LD (CafeOrCoffeeShop, Menu, Product), sitemap.xml, robots.txt.
- Content in JSON, see [CONTENT.md](CONTENT.md).

## Run and build
```bash
npm install
npx vite                 # dev server at http://localhost:5173/mawsim-coffee/
./tools/build.sh         # production build + prerender into dist/
node tools/render-bags.mjs http://localhost:5173/mawsim-coffee/tools/bags.html ./bags   # refresh bag stills (dev server running)
```

Stack: Vite 6, React 18, React Router 6, three.js 0.170, GSAP 3.13, Lenis 1.3.
Fonts: Newsreader, Geist, Geist Mono, Noto Naskh Arabic, IBM Plex Sans Arabic (all OFL).
Photography: Unsplash (Unsplash License).
