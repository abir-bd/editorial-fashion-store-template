/**
 * Wishlist page: grid of saved products with move-to-cart and remove.
 * Move to cart adds the first size and removes the item from wishlist.
 */
(function () {
  function $(id) { return document.getElementById(id); }
  var esc = window.Cards.escapeHtml;

  function itemHtml(p) {
    var url = 'product.html?id=' + encodeURIComponent(p.id);
    return '' +
      '<article class="card" data-wishlist-item="' + esc(p.id) + '">' +
        '<div class="card-media-wrap">' +
          '<a class="card-media" href="' + url + '" aria-label="View ' + esc(p.sub) + '">' +
            '<img src="' + esc(window.imgUrl(p.image, 600)) + '" alt="' + esc(p.alt || p.sub) + '" loading="lazy" decoding="async" width="600" height="800">' +
          '</a>' +
          '<button class="heart-btn card-heart active" type="button" data-remove-wishlist="' + esc(p.id) + '" ' +
            'aria-pressed="true" aria-label="Remove ' + esc(p.sub) + ' from wishlist">' +
            window.Cards.HEART_SVG +
          '</button>' +
        '</div>' +
        '<div class="card-body">' +
          '<p class="card-cat">' + esc(p.category || '') + '</p>' +
          '<a class="card-name" href="' + url + '">' + esc(p.name) + '</a>' +
          '<p class="card-sub">' + esc(p.sub) + '</p>' +
          '<div class="card-row">' +
            '<span class="card-price">' + window.Cart.format(p.price) + '</span>' +
          '</div>' +
          '<div class="wishlist-actions">' +
            '<button class="btn small" type="button" data-move-to-cart="' + esc(p.id) + '">MOVE TO CART</button>' +
            '<button class="remove-btn" type="button" data-remove-wishlist="' + esc(p.id) + '">REMOVE</button>' +
          '</div>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var products = window.Wishlist.detailed();
    var isEmpty = products.length === 0;
    $('wishlistGrid').hidden = isEmpty;
    $('wishlistEmpty').hidden = !isEmpty;
    $('wishlistCount').textContent = isEmpty
      ? ''
      : products.length + (products.length === 1 ? ' saved product' : ' saved products');
    window.Cart.renderBadge();
    window.Wishlist.renderBadge();
    if (isEmpty) return;

    var grid = $('wishlistGrid');
    grid.innerHTML = products.map(itemHtml).join('');

    grid.querySelectorAll('[data-move-to-cart]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var product = window.Cart.findProduct(btn.getAttribute('data-move-to-cart'));
        if (!product) return;
        window.Cart.add(product);
        window.Wishlist.remove(product.id);
        render();
      });
    });
    grid.querySelectorAll('[data-remove-wishlist]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var product = window.Cart.findProduct(btn.getAttribute('data-remove-wishlist'));
        window.Wishlist.remove(btn.getAttribute('data-remove-wishlist'));
        window.Cart.toast('Removed from wishlist' + (product ? ' — ' + product.sub : ''), 'info');
        render();
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
