/**
 * App entry point: initialise features, keyboard + swipe controls.
 */
(function () {
  function init() {
    if (window.Slider) window.Slider.init();
    if (window.Cart) window.Cart.renderBadge();
    if (window.Wishlist) window.Wishlist.renderBadge();

    // Keyboard navigation
    document.addEventListener('keydown', function (e) {
      if (!window.Slider) return;
      if (e.key === 'ArrowRight') window.Slider.next();
      if (e.key === 'ArrowLeft') window.Slider.prev();
    });

    // Touch swipe on the stage
    var stage = document.getElementById('stage');
    var startX = null;
    stage.addEventListener('touchstart', function (e) {
      startX = e.changedTouches[0].clientX;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (startX === null || !window.Slider) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 48) {
        if (dx < 0) window.Slider.next(); else window.Slider.prev();
      }
      startX = null;
    }, { passive: true });

  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
