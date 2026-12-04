/* ZEVARO STUDIO - search.js : live product search overlay */
(function () {
  'use strict';

  var Z = window.Zevaro;
  var U = Z.utils;
  var $ = U.$, esc = U.escapeHtml, money = U.formatPrice;

  var overlay, input, results;

  function haystack(p) {
    return [p.name, p.id, p.fabric, U.categoryName(p.category), p.description].join(' ').toLowerCase();
  }

  // Z.search.find shop.js bhi use karta hai
  function find(query) {
    var words = String(query || '').toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return Z.products.filter(function (p) {
      var text = haystack(p);
      return words.every(function (w) { return text.indexOf(w) !== -1; });
    });
  }

  function suggestionsHtml() {
    var chips = Z.categories.map(function (c) {
      return '<a class="chip" href="shop.html?category=' + esc(c.id) + '">' + esc(c.name) + '</a>';
    }).join('');
    return '<p class="search-hint">Search by name, fabric, product code or collection.</p><div class="search-suggest">' + chips + '</div>';
  }

  function render() {
    var q = input.value.trim();
    if (!q) { results.innerHTML = suggestionsHtml(); return; }
    var found = find(q);
    if (!found.length) {
      results.innerHTML =
        '<div class="empty-state" style="padding:36px 0"><h3>No results for &ldquo;' + esc(q) + '&rdquo;</h3>' +
        '<p>Try a different word, or browse a collection below.</p></div>' + suggestionsHtml();
      return;
    }
    var top = found.slice(0, 6);
    results.innerHTML =
      '<p class="search-hint" style="margin-bottom:10px">' + found.length + (found.length === 1 ? ' result' : ' results') + '</p>' +
      '<ul class="search-list">' + top.map(function (p) {
        return '<li><a class="search-item" href="' + U.productUrl(p) + '">' +
          '<img src="' + esc(p.images[0].src) + '" alt="" width="1000" height="1333" loading="lazy">' +
          '<span><span class="search-item__name">' + esc(p.name) + '</span><br><span class="search-item__meta">' + esc(U.categoryName(p.category)) + ' &middot; ' + esc(p.id) + '</span></span>' +
          '<span class="search-item__price">' + money(p.price) + '</span></a></li>';
      }).join('') + '</ul>' +
      '<a class="link-underline search-all" href="shop.html?q=' + encodeURIComponent(q) + '">View all ' + found.length + ' results</a>';
  }

  Z.search = {
    find: find,
    open: function (trigger) {
      Z.overlay.open(overlay, { returnFocus: trigger, focus: '#searchInput' });
      render();
    }
  };

  function boot() {
    overlay = $('#searchOverlay');
    if (!overlay) return;
    input = $('#searchInput');
    results = $('#searchResults');
    input.addEventListener('input', U.debounce(render, 80));
    // Enter dabane par poore results page par jao
    $('#searchForm').addEventListener('submit', function (e) {
      if (!input.value.trim()) e.preventDefault();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
