/**
 * Shop page: category filter + search + sort over window.PRODUCTS.
 * Supports deep links like shop.html?category=Footwear (footer links).
 */
(function () {
  var products = window.PRODUCTS || [];
  var state = { category: 'All', search: '', sort: 'featured' };

  function $(id) { return document.getElementById(id); }

  function categories() {
    var seen = [];
    products.forEach(function (p) {
      if (p.category && seen.indexOf(p.category) === -1) seen.push(p.category);
    });
    return ['All'].concat(seen);
  }

  function buildFilters() {
    var wrap = $('categoryFilters');
    wrap.innerHTML = '';
    categories().forEach(function (cat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'filter-btn' + (cat === state.category ? ' active' : '');
      btn.textContent = cat;
      btn.setAttribute('aria-pressed', cat === state.category ? 'true' : 'false');
      btn.addEventListener('click', function () {
        state.category = cat;
        buildFilters();
        render();
      });
      wrap.appendChild(btn);
    });
  }

  function visibleProducts() {
    var list = products.slice();
    if (state.category !== 'All') {
      list = list.filter(function (p) { return p.category === state.category; });
    }
    if (state.search) {
      var q = state.search.toLowerCase();
      list = list.filter(function (p) {
        return (p.name + ' ' + p.sub + ' ' + (p.category || '') + ' ' + p.brand)
          .toLowerCase().indexOf(q) !== -1;
      });
    }
    if (state.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'name-asc') {
      list.sort(function (a, b) { return a.sub.localeCompare(b.sub); });
    }
    return list;
  }

  function render() {
    var list = visibleProducts();
    window.Cards.render($('productGrid'), list);
    $('shopEmpty').hidden = list.length > 0;
    $('productGrid').hidden = list.length === 0;
    $('resultCount').textContent =
      list.length + (list.length === 1 ? ' product' : ' products') +
      (state.category !== 'All' ? ' in ' + state.category : '');
  }

  function init() {
    // Deep link: shop.html?category=Footwear
    var param = new URLSearchParams(window.location.search).get('category');
    if (param && categories().indexOf(param) !== -1) state.category = param;

    buildFilters();
    render();
    window.Cart.renderBadge();
    if (window.Wishlist) window.Wishlist.renderBadge();

    // Recently viewed row (only when there is history)
    if (window.Recent) {
      var recent = window.Recent.list(null, 4);
      if (recent.length) {
        document.getElementById('recentSection').hidden = false;
        window.Cards.render(document.getElementById('recentGrid'), recent);
      }
    }

    $('searchInput').addEventListener('input', function (e) {
      state.search = e.target.value.trim();
      render();
    });
    $('sortSelect').addEventListener('change', function (e) {
      state.sort = e.target.value;
      render();
    });
    $('clearFilters').addEventListener('click', function () {
      state = { category: 'All', search: '', sort: 'featured' };
      $('searchInput').value = '';
      $('sortSelect').value = 'featured';
      buildFilters();
      render();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
