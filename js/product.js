/**
 * Product details page: reads ?id= from the URL.
 * Gallery (image variants via Unsplash crop params), required size
 * selector, quantity, add to cart, related products.
 * Invalid or missing id shows a graceful not-found state.
 */
(function () {
  function $(id) { return document.getElementById(id); }

  /** Same photo, different crops — stands in for a real gallery. */
  function galleryImages(product) {
    var base = product.image.split('?')[0];
    return [
      base + '?w=900&q=80&auto=format&fit=crop',
      base + '?w=900&h=1200&q=80&auto=format&fit=crop&crop=top',
      base + '?w=900&h=1200&q=80&auto=format&fit=crop&crop=bottom',
      base + '?w=900&h=1200&q=80&auto=format&fit=crop&crop=entropy'
    ];
  }

  function init() {
    window.Cart.renderBadge();
    if (window.Wishlist) window.Wishlist.renderBadge();
    var id = new URLSearchParams(window.location.search).get('id');
    var product = id ? window.Cart.findProduct(id) : null;

    if (!product) {
      $('productMain').hidden = true;
      $('productMissing').hidden = false;
      document.title = 'Product not found — Y-3 Store';
      return;
    }

    document.title = product.sub + ' — Y-3 Store';
    if (window.Seo) window.Seo.product(product); // Product JSON-LD + per-product meta/OG/canonical
    if (window.Recent) window.Recent.track(product.id);
    $('crumbName').textContent = product.sub;
    $('pBrand').textContent = product.brand;
    $('pName').textContent = product.name;
    $('pSub').textContent = product.sub;
    $('pCode').textContent = product.code + ' · ' + (product.category || '');
    $('pPrice').textContent = window.Cart.format(product.price);
    $('pDesc').textContent = product.description || '';

    // Gallery + thumbnails
    var images = galleryImages(product);
    var mainImg = $('galleryImg');
    mainImg.src = images[0];
    mainImg.alt = product.alt || product.sub;
    var thumbs = $('thumbs');
    images.forEach(function (src, n) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'thumb' + (n === 0 ? ' active' : '');
      btn.setAttribute('aria-label', 'View image ' + (n + 1) + ' of ' + product.sub);
      btn.innerHTML = '<img src="' + window.imgUrl(src, 200) + '" alt="" loading="lazy" decoding="async" width="200" height="267">';
      btn.addEventListener('click', function () {
        mainImg.src = src;
        thumbs.querySelectorAll('.thumb').forEach(function (t, i) {
          t.classList.toggle('active', i === n);
        });
      });
      thumbs.appendChild(btn);
    });

    // Size selector (required)
    var selectedSize = null;
    var sizesWrap = $('sizes');
    (product.sizes || ['One Size']).forEach(function (size) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'size-btn';
      btn.textContent = size;
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        selectedSize = size;
        sizesWrap.querySelectorAll('.size-btn').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        sizesWrap.classList.remove('error');
        $('sizeError').classList.remove('show');
      });
      sizesWrap.appendChild(btn);
    });
    // Single-size products are pre-selected, no choice needed.
    if ((product.sizes || []).length === 1) {
      sizesWrap.querySelector('.size-btn').click();
    }

    // Quantity selector
    var qty = 1;
    function renderQty() { $('qtyValue').textContent = String(qty); }
    $('qtyMinus').addEventListener('click', function () {
      qty = Math.max(1, qty - 1);
      renderQty();
    });
    $('qtyPlus').addEventListener('click', function () {
      qty = Math.min(99, qty + 1);
      renderQty();
    });
    renderQty();

    $('addToCart').addEventListener('click', function () {
      if (!selectedSize) {
        sizesWrap.classList.add('error');
        $('sizeError').classList.add('show');
        var first = sizesWrap.querySelector('.size-btn');
        if (first) first.focus();
        return;
      }
      window.Cart.add(product, selectedSize, qty);
    });

    // Wishlist heart next to add-to-cart
    var wishlistBtn = $('wishlistBtn');
    function syncWishlistBtn() {
      var active = window.Wishlist && window.Wishlist.has(product.id);
      wishlistBtn.classList.toggle('active', Boolean(active));
      wishlistBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      wishlistBtn.setAttribute('aria-label',
        (active ? 'Remove ' : 'Add ') + product.sub + (active ? ' from wishlist' : ' to wishlist'));
    }
    wishlistBtn.addEventListener('click', function () {
      if (window.Wishlist) window.Wishlist.toggle(product);
      syncWishlistBtn();
    });
    syncWishlistBtn();

    // Related: same category first, then others, max 4.
    var related = (window.PRODUCTS || []).filter(function (p) { return p.id !== product.id; });
    related.sort(function (a, b) {
      var aSame = a.category === product.category ? 0 : 1;
      var bSame = b.category === product.category ? 0 : 1;
      return aSame - bSame;
    });
    window.Cards.render($('relatedGrid'), related.slice(0, 4));

    // Recently viewed (excluding this product)
    if (window.Recent) {
      var recent = window.Recent.list(product.id, 4);
      if (recent.length) {
        $('recentSection').hidden = false;
        window.Cards.render($('recentGrid'), recent);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
