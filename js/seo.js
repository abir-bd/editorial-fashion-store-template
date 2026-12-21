/**
 * Structured data (JSON-LD) generated from the product catalogue.
 * - Shop page: ItemList of all products.
 * - Product page: window.Seo.product(p) is called by product.js and
 *   also refreshes title/meta/OG/canonical for the specific product.
 * Replace https://example.com with the real domain before launch.
 */
(function () {
  var SITE = 'https://example.com';

  function inject(data) {
    var script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }

  function setMeta(selector, attr, value) {
    var el = document.querySelector(selector);
    if (el && value) el.setAttribute(attr, value);
  }

  window.Seo = {
    product: function (p) {
      var url = SITE + '/product.html?id=' + encodeURIComponent(p.id);
      var name = (p.brand ? p.brand + ' ' : '') + p.sub;
      inject({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: name,
        description: p.description || '',
        image: p.image,
        sku: p.code || p.id,
        category: p.category || '',
        brand: { '@type': 'Brand', name: p.brand || 'Y-3 Store' },
        offers: {
          '@type': 'Offer',
          url: url,
          priceCurrency: p.currency || 'USD',
          price: p.price,
          availability: 'https://schema.org/InStock'
        }
      });
      var title = p.sub + ' — Y-3 Store';
      document.title = title;
      setMeta('meta[name="description"]', 'content', p.description || title);
      setMeta('meta[property="og:title"]', 'content', title);
      setMeta('meta[property="og:description"]', 'content', p.description || title);
      setMeta('meta[property="og:image"]', 'content', p.image);
      setMeta('meta[property="og:url"]', 'content', url);
      setMeta('meta[property="og:type"]', 'content', 'product');
      setMeta('meta[name="twitter:title"]', 'content', title);
      setMeta('meta[name="twitter:description"]', 'content', p.description || title);
      setMeta('meta[name="twitter:image"]', 'content', p.image);
      setMeta('link[rel="canonical"]', 'href', url);
    }
  };

  // Shop page: ItemList schema for the whole catalogue.
  if (/shop\.html$/.test(window.location.pathname) && window.PRODUCTS) {
    inject({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Y-3 Store collection',
      itemListElement: window.PRODUCTS.map(function (p, i) {
        return {
          '@type': 'ListItem',
          position: i + 1,
          url: SITE + '/product.html?id=' + encodeURIComponent(p.id),
          name: p.sub
        };
      })
    });
  }
})();
