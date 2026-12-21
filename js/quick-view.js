/**
 * Quick view modal for shop cards.
 * Builds its DOM once, reuses it for every product.
 * Close: backdrop click, Esc, close button. Focus moves into the
 * dialog on open, is trapped while open, and returns to the
 * triggering button on close.
 */
(function () {
  var backdrop = null;
  var lastTrigger = null;
  var currentProduct = null;
  var selectedSize = null;

  function esc(text) {
    return window.Cards ? window.Cards.escapeHtml(text) : String(text || '');
  }

  function build() {
    backdrop = document.createElement('div');
    backdrop.className = 'qv-backdrop';
    backdrop.hidden = true;
    backdrop.innerHTML =
      '<div class="qv-dialog" role="dialog" aria-modal="true" aria-labelledby="qvTitle">' +
        '<button class="qv-close" type="button" aria-label="Close quick view">×</button>' +
        '<div class="qv-media"><img id="qvImg" src="" alt="" width="600" height="800" decoding="async"></div>' +
        '<div class="qv-body">' +
          '<p class="card-cat" id="qvCat"></p>' +
          '<h2 id="qvTitle"></h2>' +
          '<p class="qv-sub" id="qvSub"></p>' +
          '<p class="qv-price" id="qvPrice"></p>' +
          '<p class="qv-desc" id="qvDesc"></p>' +
          '<span class="field-label" id="qvSizeLabel">Select size</span>' +
          '<div class="sizes" id="qvSizes" role="group" aria-labelledby="qvSizeLabel"></div>' +
          '<p class="field-error" id="qvSizeError" role="alert">Please select a size first.</p>' +
          '<div class="qv-actions">' +
            '<button class="btn" id="qvAdd" type="button">ADD TO CART</button>' +
            '<button class="heart-btn qv-heart" id="qvHeart" type="button" aria-pressed="false" aria-label="Add to wishlist">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>' +
            '</button>' +
          '</div>' +
          '<a class="qv-full" id="qvFull" href="#">View full details →</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(backdrop);

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) close();
    });
    backdrop.querySelector('.qv-close').addEventListener('click', close);
    backdrop.querySelector('#qvAdd').addEventListener('click', function () {
      if (!currentProduct) return;
      if (!selectedSize) {
        backdrop.querySelector('#qvSizes').classList.add('error');
        backdrop.querySelector('#qvSizeError').classList.add('show');
        var first = backdrop.querySelector('.size-btn');
        if (first) first.focus();
        return;
      }
      window.Cart.add(currentProduct, selectedSize, 1);
      close();
    });
    backdrop.querySelector('#qvHeart').addEventListener('click', function () {
      if (currentProduct && window.Wishlist) {
        window.Wishlist.toggle(currentProduct);
        syncHeart();
      }
    });
    document.addEventListener('keydown', function (e) {
      if (backdrop.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') trapTab(e);
    });
  }

  function trapTab(e) {
    var focusables = backdrop.querySelectorAll(
      'button:not([disabled]), a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function syncHeart() {
    var heart = backdrop.querySelector('#qvHeart');
    if (!currentProduct || !window.Wishlist) return;
    var active = window.Wishlist.has(currentProduct.id);
    heart.classList.toggle('active', active);
    heart.setAttribute('aria-pressed', active ? 'true' : 'false');
    heart.setAttribute('aria-label',
      (active ? 'Remove ' : 'Add ') + currentProduct.sub + (active ? ' from wishlist' : ' to wishlist'));
  }

  function open(product, trigger) {
    if (!product) return;
    if (!backdrop) build();
    currentProduct = product;
    selectedSize = null;
    lastTrigger = trigger || document.activeElement;

    var img = backdrop.querySelector('#qvImg');
    img.src = window.imgUrl(product.image, 700);
    img.alt = product.alt || product.sub;
    backdrop.querySelector('#qvCat').textContent = product.category || '';
    backdrop.querySelector('#qvTitle').textContent = product.name;
    backdrop.querySelector('#qvSub').textContent = product.sub;
    backdrop.querySelector('#qvPrice').textContent = window.Cart.format(product.price);
    backdrop.querySelector('#qvDesc').textContent = product.description || '';
    backdrop.querySelector('#qvFull').href = 'product.html?id=' + encodeURIComponent(product.id);
    backdrop.querySelector('#qvSizeError').classList.remove('show');

    var sizesWrap = backdrop.querySelector('#qvSizes');
    sizesWrap.classList.remove('error');
    sizesWrap.innerHTML = '';
    (product.sizes || ['One Size']).forEach(function (size) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'size-btn';
      btn.textContent = size;
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        selectedSize = size;
        sizesWrap.querySelectorAll('.size-btn').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        sizesWrap.classList.remove('error');
        backdrop.querySelector('#qvSizeError').classList.remove('show');
      });
      sizesWrap.appendChild(btn);
    });
    if ((product.sizes || []).length === 1) {
      sizesWrap.querySelector('.size-btn').click();
    }

    syncHeart();
    backdrop.hidden = false;
    document.body.classList.add('qv-open');
    backdrop.querySelector('.qv-close').focus();
  }

  function close() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.classList.remove('qv-open');
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
    lastTrigger = null;
  }

  window.QuickView = { open: open, close: close };
})();
