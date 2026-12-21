/**
 * Hero product slider.
 * Renders the active product into the stage and keeps
 * dots + 01-05 numbers in sync.
 */
(function () {
  var products = (window.PRODUCTS || []).slice(0, 5); // hero shows first 5 (01-05 rail)
  var index = 0;
  var animating = false;

  function $(id) { return document.getElementById(id); }

  function formatPrice(product) {
    return '$' + product.price.toLocaleString('en-US');
  }

  function render() {
    var p = products[index];
    if (!p) return;
    $('brand').textContent = p.brand;
    $('title').textContent = p.name;
    $('price').textContent = formatPrice(p);
    $('productCode').textContent = p.code;
    $('vName').textContent = p.vName;
    $('vSub').textContent = p.sub;
    $('footNote').innerHTML = p.foot;
    var img = $('productImg');
    // Home hero uses local transparent PNG cutouts; fall back to photo if missing.
    img.src = p.heroImage || window.imgUrl(p.image, 900);
    img.alt = p.alt || p.sub;

    Array.prototype.forEach.call($('dots').children, function (dot, n) {
      dot.classList.toggle('active', n === index);
      dot.setAttribute('aria-current', n === index ? 'true' : 'false');
    });
    Array.prototype.forEach.call($('nums').children, function (num, n) {
      num.classList.toggle('active', n === index);
      num.setAttribute('aria-current', n === index ? 'true' : 'false');
    });
  }

  function go(next) {
    if (!products.length || animating) return;
    var target = ((next % products.length) + products.length) % products.length;
    if (target === index) return;
    index = target;
    animating = true;
    $('product').classList.add('switching');
    $('copy').classList.add('out');
    $('vertical').classList.add('out');
    setTimeout(function () {
      render();
      $('product').classList.remove('switching');
      $('copy').classList.remove('out');
      $('vertical').classList.remove('out');
      animating = false;
    }, 320);
  }

  function buildControls() {
    var dots = $('dots');
    var nums = $('nums');
    products.forEach(function (p, n) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Show ' + p.sub);
      dot.addEventListener('click', function () { go(n); });
      dots.appendChild(dot);

      var num = document.createElement('button');
      num.type = 'button';
      num.textContent = String(n + 1).padStart(2, '0');
      num.setAttribute('aria-label', 'Show ' + p.sub);
      num.addEventListener('click', function () { go(n); });
      nums.appendChild(num);
    });
  }

  function init() {
    buildControls();
    render();
    $('nextBtn').addEventListener('click', function () { go(index + 1); });
    $('prevBtn').addEventListener('click', function () { go(index - 1); });
    $('buyBtn').addEventListener('click', function () {
      if (window.Cart && products[index]) window.Cart.add(products[index]);
    });
  }

  window.Slider = {
    init: init,
    next: function () { go(index + 1); },
    prev: function () { go(index - 1); },
    current: function () { return products[index]; }
  };
})();
