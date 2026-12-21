/**
 * Cart page: line items from localStorage, quantity +/-,
 * remove, subtotal / shipping / total, empty state.
 * Shipping: free over $500, otherwise flat $15 (see cart.js).
 */
(function () {
  function $(id) { return document.getElementById(id); }
  var esc = window.Cards.escapeHtml;

  function lineHtml(line) {
    var p = line.product;
    var url = 'product.html?id=' + encodeURIComponent(p.id);
    return '' +
      '<article class="cart-line">' +
        '<a href="' + url + '"><img class="cart-thumb" src="' + esc(window.imgUrl(p.image, 200)) + '" alt="' + esc(p.alt || p.sub) + '" width="192" height="256" loading="lazy" decoding="async"></a>' +
        '<div>' +
          '<p class="cart-line-name"><a href="' + url + '">' + esc(p.name) + ' — ' + esc(p.sub) + '</a></p>' +
          '<p class="cart-line-meta">Size: ' + esc(line.size) + ' · Code: ' + esc(p.code) + '</p>' +
          '<div class="cart-line-actions">' +
            '<div class="qty-control" role="group" aria-label="Quantity for ' + esc(p.sub) + '">' +
              '<button type="button" data-dec aria-label="Decrease quantity">−</button>' +
              '<output aria-live="polite">' + line.qty + '</output>' +
              '<button type="button" data-inc aria-label="Increase quantity">+</button>' +
            '</div>' +
            '<button class="remove-btn" type="button" data-remove>REMOVE</button>' +
          '</div>' +
        '</div>' +
        '<div class="line-total-wrap">' +
          '<p class="line-total">' + window.Cart.format(line.lineTotal) + '</p>' +
          '<p class="line-unit">' + window.Cart.format(p.price) + ' each</p>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var lines = window.Cart.detailed();
    var totals = window.Cart.totals();
    var isEmpty = lines.length === 0;

    $('cartLayout').hidden = isEmpty;
    $('cartEmpty').hidden = !isEmpty;
    window.Cart.renderBadge();
    if (window.Wishlist) window.Wishlist.renderBadge();
    if (isEmpty) return;

    var wrap = $('cartLines');
    wrap.innerHTML = lines.map(lineHtml).join('');

    // Wire quantity / remove per line (index matches lines array).
    wrap.querySelectorAll('.cart-line').forEach(function (el, i) {
      var line = lines[i];
      el.querySelector('[data-inc]').addEventListener('click', function () {
        window.Cart.setQty(line.id, line.size, Math.min(99, line.qty + 1));
        render();
      });
      el.querySelector('[data-dec]').addEventListener('click', function () {
        window.Cart.setQty(line.id, line.size, line.qty - 1); // 0 removes the line
        render();
      });
      el.querySelector('[data-remove]').addEventListener('click', function () {
        window.Cart.remove(line.id, line.size);
        window.Cart.toast('Removed — ' + line.product.sub);
        render();
      });
    });

    $('sumSubtotal').textContent = window.Cart.format(totals.subtotal);
    $('discountRow').hidden = !totals.discount;
    if (totals.discount) {
      $('discountLabel').textContent = 'Discount' + (totals.promoCode ? ' (' + totals.promoCode + ')' : '');
      $('sumDiscount').textContent = '−' + window.Cart.format(totals.discount);
    }
    $('sumShipping').textContent = totals.shipping === 0 ? 'FREE' : window.Cart.format(totals.shipping);
    $('sumTotal').textContent = window.Cart.format(totals.total);

    var remaining = window.Cart.FREE_SHIPPING_OVER - totals.subtotal;
    $('shippingNote').textContent = totals.shipping === 0
      ? 'You unlocked free shipping (orders over $500).'
      : 'Add ' + window.Cart.format(remaining + 1) + ' more to unlock free shipping (orders over $500).';

    var btn = $('checkoutBtn');
    btn.classList.toggle('disabled', isEmpty);
    btn.setAttribute('aria-disabled', isEmpty ? 'true' : 'false');
  }

  var promoUI = null;
  function init() {
    if (window.PromoUI) {
      promoUI = window.PromoUI.init($('promoBox'), render);
    }
    render();
    // Keep the promo box warning in sync after quantity changes.
    var baseRender = render;
    render = function () {
      baseRender();
      if (promoUI) promoUI.refresh();
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
