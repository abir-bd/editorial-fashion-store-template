/**
 * Wishlist — localStorage backed list of product ids.
 * Storage shape: ["y3-runner", ...] under key "y3-store-wishlist".
 * Heart buttons anywhere use [data-wishlist="<product-id>"] and are
 * kept in sync (class + aria-pressed) by syncButtons().
 */
(function () {
  var STORAGE_KEY = 'y3-store-wishlist';

  function read() {
    try {
      var raw = window.Store.get(STORAGE_KEY);
      var ids = raw ? JSON.parse(raw) : [];
      return Array.isArray(ids) ? ids.filter(function (id) { return typeof id === 'string'; }) : [];
    } catch (e) {
      return [];
    }
  }

  function write(ids) {
    try { window.Store.set(STORAGE_KEY, JSON.stringify(ids)); } catch (e) { /* storage unavailable */ }
    renderBadge();
    syncButtons();
  }

  function has(id) { return read().indexOf(id) !== -1; }
  function count() { return read().length; }
  function ids() { return read(); }

  function renderBadge() {
    document.querySelectorAll('.wishlist-count').forEach(function (el) {
      el.textContent = String(count());
    });
  }

  /** Reflect wishlist state on every heart button currently in the DOM. */
  function syncButtons() {
    var current = read();
    document.querySelectorAll('[data-wishlist]').forEach(function (btn) {
      var active = current.indexOf(btn.getAttribute('data-wishlist')) !== -1;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      var label = btn.getAttribute('data-wishlist-label');
      if (label) {
        btn.setAttribute('aria-label', (active ? 'Remove ' : 'Add ') + label + (active ? ' from wishlist' : ' to wishlist'));
      }
    });
  }

  /** Toggle a product; returns true if it is now wishlisted. */
  function toggle(product) {
    var id = typeof product === 'string' ? product : product.id;
    var list = read();
    var index = list.indexOf(id);
    var added = index === -1;
    if (added) list.push(id); else list.splice(index, 1);
    write(list);
    var name = (product && product.sub) || id;
    if (window.Cart && window.Cart.toast) {
      window.Cart.toast(
        added ? 'Saved to wishlist — ' + name : 'Removed from wishlist — ' + name,
        added ? 'success' : 'info'
      );
    }
    return added;
  }

  function remove(id) {
    write(read().filter(function (item) { return item !== id; }));
  }

  /** Wishlisted products joined with catalogue data; unknown ids dropped. */
  function detailed() {
    return read().map(function (id) {
      return window.Cart ? window.Cart.findProduct(id) : null;
    }).filter(Boolean);
  }

  window.Wishlist = {
    has: has,
    count: count,
    ids: ids,
    toggle: toggle,
    remove: remove,
    detailed: detailed,
    renderBadge: renderBadge,
    syncButtons: syncButtons,
    STORAGE_KEY: STORAGE_KEY
  };
})();
