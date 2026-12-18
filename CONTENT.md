# Updating the Mawsim website

Everything a café owner normally changes lives in four files in `src/content/`.
You can edit them on github.com (open the file, click the pencil, "Commit changes")
or in any text editor. Every piece of text has an English (`en`) and Arabic (`ar`) version.

| What you want to change | File |
| --- | --- |
| Address, phone, email, WhatsApp, opening hours, Instagram, season name | `site.json` |
| Drinks, descriptions, prices, menu sections | `menu.json` |
| Coffee beans, equipment, cups, gift cards, prices, sizes | `products.json` |
| Homepage, Our Story and Visit page wording | `pages.json` |

## Common jobs

**Change opening hours.** In `site.json`, edit `open` and `close` (24-hour, Dubai time).
`days` uses 0 = Sunday, 1 = Monday ... 6 = Saturday. The "Open now" badge, the hours table
and Google's opening-hours data all update from this.

**Change a price.** Find the drink in `menu.json` (or the product in `products.json`) and change `price`.

**Add a drink.** Copy an existing item in `menu.json`, paste it below, and change the name,
description, price and tags. Tags shown as labels: `hot`, `iced`, `milk`, `seasonal`, `new`.
The Hot / Iced / With milk filters on the menu page read these tags.

**Start a new season.** Update `season` in `site.json`, move the old drinks out of the
`seasonal` section in `menu.json` and add the new ones.

**Add a coffee.** Copy a coffee in `products.json`, give it a new `slug` (lowercase, dashes),
then set `bag.paper` (bag colour), `bag.ink` (text colour) and `bag.accent` (stripe colour).
The 3D bag and its label are drawn automatically from these fields. Run
`node tools/render-bags.mjs` (see README) to refresh the shop thumbnails.

**Add equipment or goods.** Copy an item, put a photo in `public/img/` as
`name-640.webp`, `name-1280.webp` and `name-2000.webp`, and set `"image": "name"`.

**Receive orders and messages by email.** Create a free form at Formspree (or Getform, Basin,
or a Google Apps Script web app) and paste its URL into `formEndpoint` in `site.json`. Until then,
orders and messages complete on screen and the customer is offered a one-tap WhatsApp copy.

**Set the WhatsApp number.** Put the number with country code in `whatsapp` in `site.json`,
for example `"971500000000"`. `whatsappDisplay` is only what is shown on the page.

After a change is committed, the site rebuilds itself (see README) in about two minutes.
