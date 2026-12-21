# Changelog

## v1.0.1 — 2026-12-21

- Home hero images are now local transparent PNG cutouts
  (`assets/products/*.png`, `heroImage` field in product data),
  shown with `object-fit: contain` + drop shadow over the
  black/white split — no more rectangular photos on the home page
- Full responsive pass on all 8 pages (360–1440px, zero horizontal
  overflow): mobile hamburger menu on every page (`js/nav.js`),
  2-column shop grid on phones, product/cart/checkout stacking,
  tap-friendly buttons, 16px form inputs (no iOS zoom),
  hero copy/image/vertical label no longer overlap on mobile
- Home header nav uses difference blend so links stay readable
  over both the black and white halves

## v1.0.0 — 2026-12-21

First production-ready release.

### Phase 4 — Production polish
- SEO: unique title/description per page, canonical + Open Graph +
  Twitter cards, robots meta (cart/checkout/wishlist/orders noindex),
  WebSite JSON-LD (home), ItemList JSON-LD (shop), Product JSON-LD
  with per-product meta/OG/canonical (product page)
- `sitemap.xml`, `robots.txt`, `manifest.json`, theme-color,
  apple-touch-icon
- Performance: deferred scripts, preconnect to font/image hosts,
  lazy + async-decoded below-fold images, sized image URLs per
  context (200/600/700/900px), fetchpriority on hero/gallery,
  width/height + aspect-ratio against layout shift
- Accessibility: skip-to-content link, landmarks, aria-current nav,
  checkout autocomplete attributes, WCAG AA gray-text contrast fixes,
  focus-visible, reduced-motion support, modal focus trap
- Robustness: branded `404.html`, noscript notice, safe storage
  wrapper with in-memory fallback (`js/storage.js`), image error
  fallback to `assets/placeholder.svg`
- Docs: customization guide, licence template, this changelog

### Phase 3 — Features
- Wishlist with header count and wishlist page
- Promo codes (WELCOME10, Y3VIP20, FREESHIP) on cart + checkout
- Quick view modal with focus trap
- Recently viewed row on shop + product pages
- Order history page; toast queue with variants

### Phase 2 — Pages
- Shop (filter/search/sort), product details (gallery/size/qty),
  cart (totals, free-shipping logic), checkout (validation, success)

### Phase 1 — Structure
- Editorial black/white split hero slider (arrows/dots/01–05,
  keyboard, swipe), split CSS/JS modules, localStorage cart
