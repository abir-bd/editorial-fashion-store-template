# Customization guide

Everything is plain HTML/CSS/JS. No build step, no dependencies.
Edit a file, refresh the browser.

## 1. Rebrand (do this first)

The demo uses the names **Y-3 / Adidas / Yohji Yamamoto**, which are
trademarks of their owners. Before selling or launching commercially,
replace them with your own brand everywhere:

- Page titles, meta tags and footer text in every `*.html`
- `name` / `brand` / `vName` / `foot` fields in `js/data/products.js`
- `name` / `short_name` in `manifest.json`
- The "N" logo letter in the header of every page and
  `assets/favicon.svg`
- `https://example.com` → your real domain in every `*.html`
  (canonical + Open Graph), `js/seo.js`, `sitemap.xml`, `robots.txt`

Fastest way: project-wide find & replace in your editor.

## 2. Products

Single source of truth: `js/data/products.js`. Each product:

```js
{
  id: 'unique-slug',          // used in product.html?id=... and storage
  brand: 'Your Brand',
  name: 'Y-3',                // big display name on hero/product page
  sub: 'PRODUCT NAME',        // used in cards, cart, title tags
  vName: 'BRAND',             // vertical hero label
  foot: 'BRAND<br>ITEM —',    // hero bottom-left note (HTML allowed)
  price: 420,                 // number, USD
  currency: 'USD',
  code: '0001.454',           // SKU-style code, shown + used in schema
  sizes: ['S', 'M', 'L'],     // ['One Size'] = pre-selected, no choice
  image: 'https://…?w=900',   // portrait 3:4 works best
  alt: 'Describe the photo',
  category: 'Outerwear',      // drives shop filters
  description: '…'
}
```

- The hero slider shows the **first 5** products (01–05 rail).
- Shop filters are built from the `category` values present.
- After changing product ids, also update `sitemap.xml`.
- **Images:** demo photos come from Unsplash. Check the licence for
  commercial use, or replace with your own product photos before
  selling. `js/storage.js` (`imgUrl`) automatically requests smaller
  sizes for cards/thumbnails if the URL has a `w=` parameter.

## 3. Colours, fonts, layout

All tokens live in `css/variables.css`:

- `--black`, `--white` — the split identity
- `--gray` — text on black only; `--gray-on-light` — gray text on
  white (WCAG AA). Keep this split if you change grays.
- `--split` — where black meets white on the hero (default 52%)
- `--font-display`, `--font-body` — also update the Google Fonts
  `<link>` in every page head if you change families

## 4. Promo codes, shipping, prices

- Promo codes: `js/promo.js` (`CODES` object). Types: `percent`
  (with optional `minSubtotal`) and `freeShipping`.
- Shipping: `js/cart.js` — `FREE_SHIPPING_OVER` (500) and
  `SHIPPING_FEE` (15). Update the matching copy in `cart.html`,
  `checkout.html` and the footer.
- Currency symbol: `Cart.format()` in `js/cart.js`.

## 5. Checkout / real orders

Checkout is **front-end only**. Placing an order saves it to
`localStorage` (`y3-store-orders`) and shows a success state — no
email, no payment, no server. Before taking real orders you must
connect a backend or a service (e.g. your own PHP/Laravel endpoint,
Shopify Buy Button, Stripe Payment Links, Web3Forms/Formspree for
COD orders) inside `js/checkout.js`, and only clear the cart after
the server confirms. The spot is marked with a comment.

## 6. SEO launch checklist

1. Replace `example.com` everywhere (see §1).
2. Unique title/description per page — already set; adjust wording.
3. Submit `sitemap.xml` in Google Search Console.
4. Product pages generate Product JSON-LD; shop generates ItemList;
   home has WebSite schema (`js/seo.js` + `index.html`).
5. Cart/checkout/wishlist/orders are `noindex` on purpose.

## Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari — last
2 versions). Uses CSS grid/flex, custom properties, `localStorage`
(with in-memory fallback), ES6 (`find`, arrow-free but template-free
code is ES5-style in most files). No IE11 support.

## Storage keys

| Key | Shape |
| --- | --- |
| `y3-store-cart` | `[{ id, size, qty }]` |
| `y3-store-wishlist` | `[id, …]` |
| `y3-store-promo` | applied code string |
| `y3-store-recent` | `[id, …]` (max 8) |
| `y3-store-orders` | `[order, …]` newest first |

If localStorage is unavailable, `js/storage.js` falls back to
in-memory storage for the session.
