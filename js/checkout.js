/**
 * Checkout page: order summary from cart, customer form with
 * client-side validation + inline errors, payment method radio
 * (COD / card placeholder), place order -> success state with
 * order id and cart cleared. Empty cart shows a redirect state.
 */
(function () {
  function $(id) { return document.getElementById(id); }
  var esc = window.Cards.escapeHtml;

  function renderSummary() {
    var lines = window.Cart.detailed();
    var totals = window.Cart.totals();
    $('summaryItems').innerHTML = lines.map(function (line) {
      return '<div class="summary-item">' +
        '<span>' + esc(line.product.sub) +
          ' <span class="meta">(' + esc(line.size) + ' × ' + line.qty + ')</span></span>' +
        '<span>' + window.Cart.format(line.lineTotal) + '</span>' +
      '</div>';
    }).join('');
    $('sumSubtotal').textContent = window.Cart.format(totals.subtotal);
    $('discountRow').hidden = !totals.discount;
    if (totals.discount) {
      $('discountLabel').textContent = 'Discount' + (totals.promoCode ? ' (' + totals.promoCode + ')' : '');
      $('sumDiscount').textContent = '−' + window.Cart.format(totals.discount);
    }
    $('sumShipping').textContent = totals.shipping === 0 ? 'FREE' : window.Cart.format(totals.shipping);
    $('sumTotal').textContent = window.Cart.format(totals.total);
    return totals;
  }

  // Validation rules per field id. Return an error string or ''.
  var rules = {
    fName: function (v) { return v.trim().length >= 3 ? '' : 'Please enter your full name.'; },
    fPhone: function (v) {
      return /^[+\d][\d\s-]{6,}$/.test(v.trim()) ? '' : 'Please enter a valid phone number.';
    },
    fEmail: function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Please enter a valid email address.';
    },
    fAddress: function (v) { return v.trim().length >= 8 ? '' : 'Please enter your full address.'; },
    fCity: function (v) { return v.trim().length >= 2 ? '' : 'Please enter your city.'; }
  };

  function validateField(id) {
    var input = $(id);
    var errorEl = document.querySelector('[data-error-for="' + id + '"]');
    var message = rules[id](input.value);
    input.classList.toggle('invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.toggle('show', Boolean(message));
    }
    return !message;
  }

  function makeOrderId() {
    var stamp = Date.now().toString(36).toUpperCase();
    var rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return 'Y3-' + stamp + '-' + rand;
  }

  function init() {
    window.Cart.renderBadge();
    if (window.Wishlist) window.Wishlist.renderBadge();
    var lines = window.Cart.detailed();

    if (lines.length === 0) {
      $('checkoutLayout').hidden = true;
      $('checkoutEmpty').hidden = false;
      return;
    }

    var totals = renderSummary();
    if (window.PromoUI) {
      window.PromoUI.init($('promoBox'), function () { totals = renderSummary(); });
    }

    // Live re-validation once a field has been touched.
    Object.keys(rules).forEach(function (id) {
      $(id).addEventListener('blur', function () { validateField(id); });
      $(id).addEventListener('input', function () {
        if ($(id).classList.contains('invalid')) validateField(id);
      });
    });

    $('checkoutForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var firstInvalid = null;
      Object.keys(rules).forEach(function (id) {
        if (!validateField(id) && !firstInvalid) firstInvalid = $(id);
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      var payment = document.querySelector('input[name="payment"]:checked').value;
      var orderId = makeOrderId();
      var name = $('fName').value.trim();

      // Save to order history (localStorage demo storage).
      // In production, POST the order to a backend and only clear
      // the cart after the server confirms.
      if (window.Orders) {
        window.Orders.save({
          id: orderId,
          date: new Date().toISOString(),
          customer: {
            name: name,
            phone: $('fPhone').value.trim(),
            email: $('fEmail').value.trim(),
            address: $('fAddress').value.trim(),
            city: $('fCity').value.trim()
          },
          payment: payment,
          items: window.Cart.detailed().map(function (line) {
            return {
              id: line.id,
              sub: line.product.sub,
              size: line.size,
              qty: line.qty,
              price: line.product.price,
              lineTotal: line.lineTotal
            };
          }),
          subtotal: totals.subtotal,
          discount: totals.discount || 0,
          promoCode: totals.discount ? totals.promoCode : null,
          shipping: totals.shipping,
          total: totals.total
        });
      }
      if (window.Promo) window.Promo.remove();
      window.Cart.clear();

      $('checkoutLayout').hidden = true;
      $('orderSuccess').hidden = false;
      $('orderId').textContent = 'ORDER ID: ' + orderId;
      $('successText').textContent =
        'Thank you, ' + name + '. Your order of ' + window.Cart.format(totals.total) +
        ' has been received' +
        (payment === 'cod'
          ? ' — please keep the amount ready for cash on delivery.'
          : ' — card payment is a demo placeholder in this template.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
