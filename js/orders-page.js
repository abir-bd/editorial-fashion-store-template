/**
 * Order history page: past orders from localStorage (newest first),
 * each expandable to show items and totals. Empty state included.
 */
(function () {
  function $(id) { return document.getElementById(id); }
  var esc = window.Cards.escapeHtml;
  var fmt = window.Cart.format;

  function formatDate(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) +
      ' · ' + date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  }

  function orderHtml(order) {
    var itemCount = (order.items || []).reduce(function (sum, i) { return sum + (i.qty || 0); }, 0);
    var items = (order.items || []).map(function (item) {
      return '<div class="summary-item">' +
        '<span>' + esc(item.sub) + ' <span class="meta">(' + esc(item.size) + ' × ' + item.qty + ')</span></span>' +
        '<span>' + fmt(item.lineTotal) + '</span>' +
      '</div>';
    }).join('');

    var discountRow = order.discount
      ? '<div class="summary-row discount"><span>Discount' +
          (order.promoCode ? ' (' + esc(order.promoCode) + ')' : '') +
          '</span><span>−' + fmt(order.discount) + '</span></div>'
      : '';

    return '' +
      '<article class="order-card">' +
        '<button class="order-head" type="button" aria-expanded="false" data-order-toggle>' +
          '<span class="order-head-main">' +
            '<span class="order-head-id">' + esc(order.id) + '</span>' +
            '<span class="order-head-meta">' + esc(formatDate(order.date)) + ' · ' +
              itemCount + (itemCount === 1 ? ' item' : ' items') +
              (order.customer && order.customer.name ? ' · ' + esc(order.customer.name) : '') +
            '</span>' +
          '</span>' +
          '<span class="order-head-total">' + fmt(order.total) + '</span>' +
          '<span class="order-chevron" aria-hidden="true">▾</span>' +
        '</button>' +
        '<div class="order-details" hidden>' +
          '<div class="summary-items">' + items + '</div>' +
          '<div class="summary-row"><span>Subtotal</span><span>' + fmt(order.subtotal) + '</span></div>' +
          discountRow +
          '<div class="summary-row"><span>Shipping</span><span>' +
            (order.shipping === 0 ? 'FREE' : fmt(order.shipping)) + '</span></div>' +
          '<div class="summary-row grand"><span>Total</span><span>' + fmt(order.total) + '</span></div>' +
          '<p class="order-meta">Payment: ' +
            (order.payment === 'cod' ? 'Cash on Delivery' : 'Card (demo)') +
            (order.customer && order.customer.city ? ' · Delivery city: ' + esc(order.customer.city) : '') +
          '</p>' +
        '</div>' +
      '</article>';
  }

  function render() {
    var orders = window.Orders.list();
    var isEmpty = orders.length === 0;
    $('ordersList').hidden = isEmpty;
    $('ordersEmpty').hidden = !isEmpty;
    $('ordersCount').textContent = isEmpty
      ? ''
      : orders.length + (orders.length === 1 ? ' order' : ' orders');
    window.Cart.renderBadge();
    if (window.Wishlist) window.Wishlist.renderBadge();
    if (isEmpty) return;

    var list = $('ordersList');
    list.innerHTML = orders.map(orderHtml).join('');
    list.querySelectorAll('[data-order-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var details = btn.parentElement.querySelector('.order-details');
        var open = details.hidden;
        details.hidden = !open;
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.classList.toggle('open', open);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', render);
  } else {
    render();
  }
})();
