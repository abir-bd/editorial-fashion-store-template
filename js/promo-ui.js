/**
 * Shared promo-code box used on cart + checkout summaries.
 * Usage: PromoUI.init(containerEl, onChange)
 * Renders either an apply form or the applied-code chip with remove.
 * onChange() is called after apply/remove so the page re-renders totals.
 */
(function () {
  function esc(text) {
    return window.Cards ? window.Cards.escapeHtml(text) : String(text || '');
  }

  function init(container, onChange) {
    if (!container || !window.Promo) return;

    function render(message, isError) {
      var code = window.Promo.current();
      var totals = window.Cart.totals();

      if (code) {
        var warning = totals.promoEligible === false
          ? '<p class="promo-error" role="alert">' + esc(totals.promoError) + ' Discount paused until the minimum is met.</p>'
          : '';
        container.innerHTML =
          '<div class="promo-applied">' +
            '<span class="promo-chip">' + esc(code) + '</span>' +
            '<span class="promo-label">' + esc((window.Promo.CODES[code] || {}).label || '') + '</span>' +
            '<button class="promo-remove" type="button" data-promo-remove>REMOVE</button>' +
          '</div>' + warning;
        container.querySelector('[data-promo-remove]').addEventListener('click', function () {
          window.Promo.remove();
          window.Cart.toast('Promo code removed — ' + code, 'info');
          render();
          if (onChange) onChange();
        });
        return;
      }

      container.innerHTML =
        '<form class="promo-form" novalidate>' +
          '<label class="visually-hidden" for="' + container.id + 'Input">Promo code</label>' +
          '<input id="' + container.id + 'Input" type="text" placeholder="Promo code (try WELCOME10)" autocomplete="off" spellcheck="false">' +
          '<button class="btn small secondary" type="submit">APPLY</button>' +
        '</form>' +
        (message ? '<p class="promo-error" role="alert">' + esc(message) + '</p>' : '');

      container.querySelector('.promo-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var input = container.querySelector('input');
        var subtotal = window.Cart.totals().subtotal;
        var result = window.Promo.apply(input.value, subtotal);
        if (!result.ok) {
          render(result.error, true);
          var fresh = container.querySelector('input');
          fresh.value = input.value;
          fresh.focus();
          fresh.setAttribute('aria-invalid', 'true');
          return;
        }
        window.Cart.toast('Promo applied — ' + result.code + ' (' + result.label + ')', 'success');
        render();
        if (onChange) onChange();
      });
    }

    render();
    return { refresh: render };
  }

  window.PromoUI = { init: init };
})();
