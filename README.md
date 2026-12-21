# Y-3 Store — Editorial E-commerce Template (v1.0.1)

A production-ready, framework-free e-commerce front-end built with plain
HTML, CSS and JavaScript. No build step, no dependencies — upload the
folder to any static host (Netlify, Vercel, cPanel, GitHub Pages) and it runs.

## Run locally

Any static server works. Examples:

```bash
# Python
python3 -m http.server 8000

# Node
npx serve .
```

Then open `http://localhost:8000`. Opening `index.html` directly from disk
also works, but a local server is recommended so paths behave like production.

## Structure

```
y3-store/
├── index.html            # Home hero slider page (semantic HTML, SEO + OG meta)
├── shop.html             # Product grid: category filter, search, sort
├── product.html          # Product details (?id=): gallery, size, quantity
├── cart.html             # Cart lines, quantity, totals, free-shipping logic
├── checkout.html         # Customer form, validation, order success
├── wishlist.html         # Saved products: move to cart, remove
├── orders.html           # Order history from checkout (expandable)
├── 404.html              # Branded not-found page
├── sitemap.xml / robots.txt / manifest.json
├── docs/CUSTOMIZATION.md # Rebrand, products, promo, SEO launch guide
├── LICENSE.txt           # Regular licence template (review before selling)
├── CHANGELOG.md
├── css/
│   ├── variables.css     # Design tokens: colours, fonts, split position
│   ├── base.css          # Reset, page shell, focus states, reduced motion
│   ├── layout.css        # Split stage, header, copy, product, rail
│   ├── components.css    # Logo, nav, buttons, dots, numbers, toast
│   ├── pages.css         # Inner pages: shop/product/cart/checkout
│   ├── features.css      # Wishlist, quick view, promo, orders, toast types
│   └── responsive.css    # Tablet + mobile stacking
├── js/
│   ├── data/
│   │   └── products.js   # Product catalogue (single source of truth)
│   ├── storage.js        # Safe storage wrapper + image helpers/fallback
│   ├── seo.js            # JSON-LD: ItemList (shop), Product (product page)
│   ├── cart.js           # localStorage cart, badge, toast queue, totals
│   ├── wishlist.js       # Wishlist ids, heart sync, header count
│   ├── promo.js          # Promo codes + discount/shipping math
│   ├── promo-ui.js       # Shared promo box (cart + checkout)
│   ├── recent.js         # Recently viewed product ids
│   ├── orders.js         # Order history storage
│   ├── quick-view.js     # Quick view modal (focus trap, Esc/backdrop)
│   ├── cards.js          # Shared product-card renderer (heart/quick view)
│   ├── slider.js         # Hero slider rendering + controls (first 5 products)
│   ├── shop.js           # Shop filter/search/sort + recently viewed
│   ├── product.js        # Product details + wishlist + recently viewed
│   ├── cart-page.js      # Cart page logic + promo
│   ├── checkout.js       # Checkout validation, order save, success
│   ├── wishlist-page.js  # Wishlist page logic
│   ├── orders-page.js    # Order history page logic
│   └── main.js           # Home init, keyboard + swipe
└── assets/
    ├── favicon.svg
    └── placeholder.svg   # Shown if a product image fails to load
```

## Customise

- **Products:** edit `js/data/products.js` — add/remove items, prices, sizes, images.
- **Colours/fonts:** edit the tokens in `css/variables.css`.
- **Split position:** change `--split` in `variables.css`.
- **Images:** replace the Unsplash URLs with your own product photos
  (portrait 3:4 works best; transparent PNG cut-outs look closest to the
  original editorial reference).

## Features (Phase 1 + 2 + 3 + 4)

- Editorial black/white split hero with vertical typography and right rail
- Product slider: arrows, dots, 01–05 numbers, keyboard arrows, touch swipe
- Add to cart with localStorage persistence, header cart count, toast feedback
- SEO meta + Open Graph tags, SVG favicon
- Accessibility: aria labels, visible focus, alt text, reduced-motion support
- Fully responsive (360–1440px verified, mobile menu on every page):
  mobile stacks black top / white bottom
- Shop page: 8 products, category filter, live search, price/name sort,
  empty state, deep links (shop.html?category=Footwear)
- Product page: gallery with thumbnails, required size selector with
  error state, quantity, related products, graceful not-found state
- Cart page: quantity +/-, remove, subtotal, shipping (free over $500,
  otherwise $15), total, empty state
- Checkout: order summary, validated customer form with inline errors,
  COD / card-placeholder payment, success state with order id, cart cleared
- Shared header/footer and live cart badge on every page
- Wishlist: heart toggle on cards + product page, wishlist page with
  move-to-cart/remove, header wishlist count on every page
- Promo codes on cart + checkout: `WELCOME10` (10% off),
  `Y3VIP20` (20% off, subtotal $300+), `FREESHIP` (free shipping);
  applied code persists, invalid codes show an inline error, discount
  line in totals, minimum-spend warning if the cart drops below it
- Quick view modal from shop cards: image, price, size select,
  add to cart, wishlist heart, Esc/backdrop close, focus trap
- Recently viewed row on shop + product pages (current product excluded)
- Order history: checkout saves each order; orders page lists them
  newest-first with expandable item/total details
- Toast queue with success/info/error variants for cart, wishlist
  and promo actions

## Roadmap

- ~~Phase 2 — Pages~~ ✅ Done: shop, product, cart, checkout.
- ~~Phase 3 — Features~~ ✅ Done: wishlist, promo codes, quick view,
  recently viewed, order history, toast system.
- ~~Phase 4 — Production polish~~ ✅ Done: SEO meta/canonical/OG/
  Twitter + JSON-LD, sitemap/robots/manifest, deferred scripts,
  lazy/sized images, WCAG AA contrast, skip link, 404 page,
  noscript + storage/image fallbacks, docs + licence template.

## Notes

- Browser storage keys: `y3-store-cart` `[{ id, size, qty }]`,
  `y3-store-wishlist` `[id, ...]`, `y3-store-promo` (applied code),
  `y3-store-recent` `[id, ...]`, `y3-store-orders` `[order, ...]`.
  All pages read/write the same keys.
- Checkout is front-end only: placing an order saves it to local
  order history, shows a success state with a generated order id and
  clears the cart + promo. Connect a backend / payment gateway
  before taking real orders.
- Demo prices and product names are placeholders.

## Before you launch / sell — read this

- **Rebrand:** Y-3 / Adidas / Yohji Yamamoto are trademarks. Replace
  all demo brand names and the `example.com` domain before any
  commercial use. See `docs/CUSTOMIZATION.md`.
- **Images:** demo photos are from Unsplash — verify commercial
  licence or replace with your own before selling.
- **Checkout is front-end only** (no backend, no payment gateway).
  Connect a real order/payment route before taking orders.
