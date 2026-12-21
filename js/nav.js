/**
 * Mobile navigation toggle.
 * Works on the home hero burger and the inner-page burger:
 * toggles #mobileMenu, keeps aria-expanded in sync, closes on
 * link click, Escape, or tapping outside the menu.
 */
(function () {
  function init() {
    var menu = document.getElementById('mobileMenu');
    var burgers = document.querySelectorAll('.burger[aria-controls="mobileMenu"]');
    if (!menu || !burgers.length) return;

    function setOpen(open) {
      menu.hidden = !open;
      Array.prototype.forEach.call(burgers, function (b) {
        b.setAttribute('aria-expanded', open ? 'true' : 'false');
        b.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
    }
    function isOpen() { return !menu.hidden; }

    Array.prototype.forEach.call(burgers, function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(!isOpen());
      });
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('click', function (e) {
      if (isOpen() && !menu.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820 && isOpen()) setOpen(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
