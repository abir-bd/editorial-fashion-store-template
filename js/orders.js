/**
 * Order history — orders placed at checkout, newest first.
 * Storage shape under "y3-store-orders":
 * [{ id, date, customer: {name, phone, email, address, city},
 *    payment, items: [{id, sub, size, qty, price, lineTotal}],
 *    subtotal, discount, promoCode, shipping, total }]
 * Front-end only demo storage; a real store reads orders from a backend.
 */
(function () {
  var STORAGE_KEY = 'y3-store-orders';

  function read() {
    try {
      var raw = window.Store.get(STORAGE_KEY);
      var orders = raw ? JSON.parse(raw) : [];
      return Array.isArray(orders) ? orders : [];
    } catch (e) {
      return [];
    }
  }

  function save(order) {
    var orders = read();
    orders.unshift(order);
    try { window.Store.set(STORAGE_KEY, JSON.stringify(orders)); } catch (e) { /* storage unavailable */ }
    return order;
  }

  function list() { return read(); }
  function count() { return read().length; }

  window.Orders = { save: save, list: list, count: count, STORAGE_KEY: STORAGE_KEY };
})();
