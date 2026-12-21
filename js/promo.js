/**
 * Promo codes.
 * Applied code persists in localStorage under "y3-store-promo".
 * Cart.totals() calls Promo.compute() so cart + checkout always agree.
 *
 * Codes:
 *   WELCOME10  10% off, no minimum
 *   Y3VIP20    20% off, subtotal must be at least $300
 *   FREESHIP   free shipping, no minimum
 */
(function () {
  var STORAGE_KEY = 'y3-store-promo';

  var CODES = {
    WELCOME10: { type: 'percent', value: 10, minSubtotal: 0, label: '10% off' },
    Y3VIP20: { type: 'percent', value: 20, minSubtotal: 300, label: '20% off orders $300+' },
    FREESHIP: { type: 'free-shipping', value: 0, minSubtotal: 0, label: 'Free shipping' }
  };

  function normalize(code) {
    return String(code || '').trim().toUpperCase();
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  function current() {
    try {
      var code = normalize(window.Store.get(STORAGE_KEY));
      return CODES[code] ? code : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Validate a code against a subtotal without applying it.
   * Returns { ok, code, error, discount, freeShipping, label }.
   */
  function validate(code, subtotal) {
    var normalized = normalize(code);
    var def = CODES[normalized];
    if (!normalized) {
      return { ok: false, code: normalized, error: 'Enter a promo code.', discount: 0, freeShipping: false };
    }
    if (!def) {
      return { ok: false, code: normalized, error: 'This promo code is not valid.', discount: 0, freeShipping: false };
    }
    if (subtotal < def.minSubtotal) {
      return {
        ok: false,
        code: normalized,
        error: normalized + ' needs a subtotal of at least $' + def.minSubtotal + '.',
        discount: 0,
        freeShipping: false,
        label: def.label
      };
    }
    return {
      ok: true,
      code: normalized,
      error: '',
      discount: def.type === 'percent' ? round2(subtotal * def.value / 100) : 0,
      freeShipping: def.type === 'free-shipping',
      label: def.label
    };
  }

  /** Apply a code if valid for the given subtotal. Returns validate() result. */
  function apply(code, subtotal) {
    var result = validate(code, subtotal);
    if (result.ok) {
      try { window.Store.set(STORAGE_KEY, result.code); } catch (e) { /* storage unavailable */ }
    }
    return result;
  }

  function remove() {
    try { window.Store.remove(STORAGE_KEY); } catch (e) { /* storage unavailable */ }
  }

  /**
   * Money math for the currently applied code.
   * baseShipping is the shipping fee before any promo.
   * If the cart dropped below the code minimum, the discount is 0 and
   * eligible=false so the UI can warn instead of silently charging full.
   */
  function compute(subtotal, baseShipping) {
    var code = current();
    if (!code || subtotal <= 0) {
      return { code: code, discount: 0, shipping: baseShipping, eligible: !code, error: '' };
    }
    var result = validate(code, subtotal);
    if (!result.ok) {
      return { code: code, discount: 0, shipping: baseShipping, eligible: false, error: result.error };
    }
    return {
      code: code,
      discount: result.discount,
      shipping: result.freeShipping ? 0 : baseShipping,
      eligible: true,
      error: '',
      label: result.label
    };
  }

  window.Promo = {
    CODES: CODES,
    current: current,
    validate: validate,
    apply: apply,
    remove: remove,
    compute: compute,
    STORAGE_KEY: STORAGE_KEY
  };
})();
