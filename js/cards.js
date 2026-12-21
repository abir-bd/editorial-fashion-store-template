/**
 * Shared product-card renderer (shop grid, related, recently viewed,
 * wishlist). Card links to product.html?id=..., has a wishlist heart,
 * a quick-view button, and an add-to-cart button (first size; size
 * choice happens on the product page or in quick view).
 */
(function () {
  var HEART_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

  function escapeHtml(text) {
    return String(text || '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cardHtml(p) {
    var url = 'product.html?id=' + encodeURIComponent(p.id);
    var wishlisted = window.Wishlist && window.Wishlist.has(p.id);
    return '' +
      '<article class="card">' +
        '<div class="card-media-wrap">' +
          '<a class="card-media" href="' + url + '" aria-label="View ' + escapeHtml(p.sub) + '">' +
            '<img src="' + escapeHtml(window.imgUrl(p.image, 600)) + '" alt="' + escapeHtml(p.alt || p.sub) + '" loading="lazy" decoding="async" width="600" height="800">' +
          '</a>' +
          '<button class="heart-btn card-heart' + (wishlisted ? ' active' : '') + '" type="button" ' +
            'data-wishlist="' + escapeHtml(p.id) + '" data-wishlist-label="' + escapeHtml(p.sub) + '" ' +
            'aria-pressed="' + (wishlisted ? 'true' : 'false') + '" ' +
            'aria-label="' + (wishlisted ? 'Remove ' : 'Add ') + escapeHtml(p.sub) + (wishlisted ? ' from wishlist' : ' to wishlist') + '">' +
            HEART_SVG +
          '</button>' +
          '<button class="quick-view-btn" type="button" data-quick-view="' + escapeHtml(p.id) + '">QUICK VIEW</button>' +
        '</div>' +
        '<div class="card-body">' +
          '<p class="card-cat">' + escapeHtml(p.category || '') + '</p>' +
          '<a class="card-name" href="' + url + '">' + escapeHtml(p.name) + '</a>' +
          '<p class="card-sub">' + escapeHtml(p.sub) + '</p>' +
          '<div class="card-row">' +
            '<span class="card-price">' + window.Cart.format(p.price) + '</span>' +
            '<button class="btn small" type="button" data-add="' + escapeHtml(p.id) + '">ADD TO CART</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  /** Render cards into a container and wire add / wishlist / quick view. */
  function render(container, products) {
    container.innerHTML = products.map(cardHtml).join('');
    container.querySelectorAll('[data-add]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var product = window.Cart.findProduct(btn.getAttribute('data-add'));
        if (product) window.Cart.add(product);
      });
    });
    container.querySelectorAll('[data-wishlist]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var product = window.Cart.findProduct(btn.getAttribute('data-wishlist'));
        if (product && window.Wishlist) window.Wishlist.toggle(product);
      });
    });
    container.querySelectorAll('[data-quick-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var product = window.Cart.findProduct(btn.getAttribute('data-quick-view'));
        if (product && window.QuickView) window.QuickView.open(product, btn);
      });
    });
    if (window.Wishlist) window.Wishlist.syncButtons();
  }

  window.Cards = { render: render, escapeHtml: escapeHtml, HEART_SVG: HEART_SVG };
})();
