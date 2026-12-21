/**
 * Cart — localStorage backed.
 * Storage shape: [{ id, size, qty }] under key "y3-store-cart".
 * Used by every page: hero, shop, product, cart and checkout.
 */
(function () {
  var STORAGE_KEY = 'y3-store-cart';
  var FREE_SHIPPING_OVER = 500;
  var SHIPPING_FEE = 15;

  function read() {
    try {
      var raw = window.Store.get(STORAGE_KEY);
      var items = raw ? JSON.parse(raw) : [];
      return Array.isArray(items) ? items : [];
    } catch (e) {
      return [];
    }
  }

  function write(items) {
    try { window.Store.set(STORAGE_KEY, JSON.stringify(items)); } catch (e) { /* storage unavailable */ }
    renderBadge();
  }

  function count() {
    return read().reduce(function (sum, item) { return sum + (item.qty || 0); }, 0);
  }

  function renderBadge() {
    document.querySelectorAll('.cart-count').forEach(function (el) {
      el.textContent = String(count());
    });
  }

  /**
   * Toast feedback, shared by cart / wishlist / promo actions.
   * type: 'success' (default) | 'info' | 'error'. Rapid calls queue
   * instead of overwriting each other.
   */
  var toastQueue = [];
  var toastShowing = false;
  function toast(message, type) {
    toastQueue.push({ message: message, type: type || 'success' });
    if (!toastShowing) showNextToast();
  }
  function showNextToast() {
    var el = document.getElementById('toast');
    var next = toastQueue.shift();
    if (!el || !next) { toastShowing = false; return; }
    toastShowing = true;
    var icon = next.type === 'error' ? '✕' : next.type === 'info' ? '•' : '✓';
    el.innerHTML = '';
    var iconEl = document.createElement('span');
    iconEl.className = 'toast-icon';
    iconEl.setAttribute('aria-hidden', 'true');
    iconEl.textContent = icon;
    el.appendChild(iconEl);
    el.appendChild(document.createTextNode(next.message));
    el.className = 'toast show toast-' + next.type;
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(showNextToast, 320);
    }, 2200);
  }

  function findProduct(id) {
    return (window.PRODUCTS || []).find(function (p) { return p.id === id; }) || null;
  }

  function format(amount) {
    var n = Number(amount || 0);
    return '$' + n.toLocaleString('en-US', {
      minimumFractionDigits: n % 1 ? 2 : 0,
      maximumFractionDigits: 2
    });
  }

  /** Add qty (default 1) of a product in a chosen size. */
  function add(product, size, qty) {
    var items = read();
    var chosenSize = size || (product.sizes && product.sizes[0]) || 'One Size';
    var amount = Math.max(1, parseInt(qty, 10) || 1);
    var existing = items.find(function (item) {
      return item.id === product.id && item.size === chosenSize;
    });
    if (existing) {
      existing.qty += amount;
    } else {
      items.push({ id: product.id, size: chosenSize, qty: amount });
    }
    write(items);
    toast('Added to cart — ' + product.sub + ' (' + chosenSize + ')', 'success');
  }

  /** Set quantity for one line; qty <= 0 removes the line. */
  function setQty(id, size, qty) {
    var items = read();
    var line = items.find(function (item) { return item.id === id && item.size === size; });
    if (!line) return;
    if (qty <= 0) {
      items = items.filter(function (item) { return item !== line; });
    } else {
      line.qty = qty;
    }
    write(items);
  }

  function remove(id, size) {
    write(read().filter(function (item) { return !(item.id === id && item.size === size); }));
  }

  function clear() { write([]); }

  /** Cart lines joined with product data; unknown ids are dropped. */
  function detailed() {
    return read().map(function (item) {
      var product = findProduct(item.id);
      if (!product) return null;
      return {
        id: item.id,
        size: item.size,
        qty: item.qty,
        product: product,
        lineTotal: product.price * item.qty
      };
    }).filter(Boolean);
  }

  /**
   * Money summary. Shipping is free over $500, otherwise a flat $15.
   * Promo (js/promo.js) applies on top: percent discount and/or
   * free shipping. Cart and checkout both read this, so they agree.
   */
  function totals() {
    var subtotal = detailed().reduce(function (sum, line) { return sum + line.lineTotal; }, 0);
    var baseShipping = subtotal === 0 || subtotal > FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
    var promo = window.Promo
      ? window.Promo.compute(subtotal, baseShipping)
      : { code: null, discount: 0, shipping: baseShipping, eligible: true, error: '' };
    return {
      subtotal: subtotal,
      discount: promo.discount,
      promoCode: promo.code,
      promoEligible: promo.eligible,
      promoError: promo.error || '',
      shipping: promo.shipping,
      total: Math.max(0, subtotal - promo.discount + promo.shipping)
    };
  }

  window.Cart = {
    add: add,
    count: count,
    items: read,
    detailed: detailed,
    setQty: setQty,
    remove: remove,
    clear: clear,
    totals: totals,
    format: format,
    findProduct: findProduct,
    renderBadge: renderBadge,
    toast: toast,
    FREE_SHIPPING_OVER: FREE_SHIPPING_OVER,
    SHIPPING_FEE: SHIPPING_FEE
  };
})();
