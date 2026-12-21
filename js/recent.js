/**
 * Recently viewed products — most recent first, max 8 ids.
 * Storage shape: ["y3-runner", ...] under "y3-store-recent".
 */
(function () {
  var STORAGE_KEY = 'y3-store-recent';
  var MAX = 8;

  function read() {
    try {
      var raw = window.Store.get(STORAGE_KEY);
      var ids = raw ? JSON.parse(raw) : [];
      return Array.isArray(ids) ? ids.filter(function (id) { return typeof id === 'string'; }) : [];
    } catch (e) {
      return [];
    }
  }

  function track(id) {
    if (!id) return;
    var list = read().filter(function (item) { return item !== id; });
    list.unshift(id);
    try { window.Store.set(STORAGE_KEY, JSON.stringify(list.slice(0, MAX))); } catch (e) { /* storage unavailable */ }
  }

  /** Recently viewed products, optionally excluding one id (the current page). */
  function list(excludeId, limit) {
    var products = read()
      .filter(function (id) { return id !== excludeId; })
      .map(function (id) { return window.Cart ? window.Cart.findProduct(id) : null; })
      .filter(Boolean);
    return products.slice(0, limit || 4);
  }

  window.Recent = { track: track, list: list, STORAGE_KEY: STORAGE_KEY };
})();
