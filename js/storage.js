/**
 * Safe storage + image helpers. Loaded before every other feature
 * script on every page.
 *
 * window.Store — localStorage wrapper. Some browsers/contexts block
 * localStorage (private mode, disabled cookies, sandboxed iframes);
 * instead of crashing, we fall back to an in-memory map so cart /
 * wishlist / promo still work for the current page session.
 *
 * window.imgUrl(url, width) — request an appropriately sized image
 * (Unsplash-style `w=` param). Cards ask for 600px, thumbs 200px,
 * hero/gallery 900px, instead of shipping one size everywhere.
 *
 * Image fallback — any <img> that fails to load is swapped for the
 * local placeholder, once, so a dead CDN link never breaks layout.
 */
(function () {
  var memory = {};
  var available = false;
  try {
    var probe = '__y3_store_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    available = true;
  } catch (e) {
    available = false;
  }

  window.Store = {
    available: available,
    get: function (key) {
      if (available) {
        try { return window.localStorage.getItem(key); } catch (e) { /* fall through */ }
      }
      return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null;
    },
    set: function (key, value) {
      memory[key] = String(value);
      if (available) {
        try { window.localStorage.setItem(key, String(value)); } catch (e) { /* quota/blocked: memory copy kept */ }
      }
    },
    remove: function (key) {
      delete memory[key];
      if (available) {
        try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
      }
    }
  };

  window.imgUrl = function (url, width) {
    if (!url) return url;
    if (/[?&]w=\d+/.test(url)) return url.replace(/([?&]w=)\d+/, '$1' + width);
    return url + (url.indexOf('?') === -1 ? '?' : '&') + 'w=' + width;
  };

  var PLACEHOLDER = 'assets/placeholder.svg';
  document.addEventListener('error', function (e) {
    var el = e.target;
    if (el && el.tagName === 'IMG' && !el.dataset.fallbackApplied) {
      el.dataset.fallbackApplied = '1';
      el.src = PLACEHOLDER;
    }
  }, true); // capture: img error events do not bubble
})();
