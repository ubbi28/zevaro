/* ZEVARO STUDIO - shop.js : filters, sorting, search, URL params (shop.html) */
(function () {
  'use strict';

  var Z = window.Zevaro;
  var U = Z.utils;
  var $ = U.$, $$ = U.$$, esc = U.escapeHtml, money = U.formatPrice;

  var grid = $('#shopGrid');
  if (!grid) return;

  var PRICE_RANGES = [
    { id: 'all', label: 'All prices', min: 0, max: Infinity },
    { id: 'u5', label: 'Under Rs. 5,000', min: 0, max: 4999 },
    { id: '5-9', label: 'Rs. 5,000 - 9,999', min: 5000, max: 9999 },
    { id: '10-14', label: 'Rs. 10,000 - 14,999', min: 10000, max: 14999 },
    { id: '15p', label: 'Rs. 15,000 and above', min: 15000, max: Infinity }
  ];
  var SIZES = ['XS', 'S', 'M', 'L', 'XL'];
  var SORTS = { newest: 'Newest', 'price-asc': 'Price: Low to High', 'price-desc': 'Price: High to Low' };

  var state = { categories: [], price: 'all', sizes: [], q: '', sort: 'newest', onlyNew: false };

  /* ---------- URL <-> state ---------- */
  function readUrl() {
    var params = new URLSearchParams(window.location.search);
    var cats = (params.get('category') || '').split(',').filter(function (c) { return U.getCategory(c); });
    state.categories = cats;
    state.price = PRICE_RANGES.some(function (r) { return r.id === params.get('price'); }) ? params.get('price') : 'all';
    state.sizes = (params.get('size') || '').split(',').filter(function (s) { return SIZES.indexOf(s) > -1; });
    state.q = (params.get('q') || '').slice(0, 80);
    state.sort = SORTS[params.get('sort')] ? params.get('sort') : 'newest';
    state.onlyNew = params.get('new') === '1';
  }
  function writeUrl() {
    var params = new URLSearchParams();
    if (state.categories.length) params.set('category', state.categories.join(','));
    if (state.price !== 'all') params.set('price', state.price);
    if (state.sizes.length) params.set('size', state.sizes.join(','));
    if (state.q) params.set('q', state.q);
    if (state.sort !== 'newest') params.set('sort', state.sort);
    if (state.onlyNew) params.set('new', '1');
    var qs = params.toString();
    try { history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : '')); } catch (err) {}
  }

  /* ---------- filter UI ---------- */
  function buildFilters() {
    var catHtml = Z.categories.map(function (c) {
      var n = Z.products.filter(function (p) { return p.category === c.id; }).length;
      return '<label class="filter-option"><input type="checkbox" name="category" value="' + esc(c.id) + '"><span>' + esc(c.name) + '</span><small>' + n + '</small></label>';
    }).join('');
    $('#filterCategories').innerHTML = catHtml;

    $('#filterPrice').innerHTML = PRICE_RANGES.map(function (r) {
      return '<label class="filter-option"><input type="radio" name="price" value="' + r.id + '"><span>' + r.label + '</span></label>';
    }).join('');

    $('#filterSizes').innerHTML = SIZES.map(function (s) {
      return '<label class="size-chip"><input type="checkbox" name="size" value="' + s + '"><span>' + s + '</span></label>';
    }).join('');

    var sort = $('#sortSelect');
    sort.innerHTML = Object.keys(SORTS).map(function (k) { return '<option value="' + k + '">' + SORTS[k] + '</option>'; }).join('');
  }

  function syncControls() {
    $$('#filterCategories input').forEach(function (i) { i.checked = state.categories.indexOf(i.value) > -1; });
    $$('#filterPrice input').forEach(function (i) { i.checked = i.value === state.price; });
    $$('#filterSizes input').forEach(function (i) { i.checked = state.sizes.indexOf(i.value) > -1; });
    $('#sortSelect').value = state.sort;
    $('#shopSearchInput').value = state.q;
  }

  /* ---------- filtering ---------- */
  function apply() {
    var range = PRICE_RANGES.filter(function (r) { return r.id === state.price; })[0];
    var list = Z.products.filter(function (p) {
      if (state.categories.length && state.categories.indexOf(p.category) === -1) return false;
      if (p.price < range.min || p.price > range.max) return false;
      if (state.sizes.length && !state.sizes.some(function (s) { return p.sizes.indexOf(s) > -1; })) return false;
      if (state.onlyNew && !p.newArrival) return false;
      return true;
    });
    if (state.q) {
      var matches = Z.search.find(state.q).map(function (p) { return p.id; });
      list = list.filter(function (p) { return matches.indexOf(p.id) > -1; });
    }
    list.sort(function (a, b) {
      if (state.sort === 'price-asc') return a.price - b.price;
      if (state.sort === 'price-desc') return b.price - a.price;
      return b.addedOn.localeCompare(a.addedOn);
    });
    return list;
  }

  function activeChips() {
    var chips = [];
    state.categories.forEach(function (c) { chips.push({ type: 'category', value: c, label: U.categoryName(c) }); });
    if (state.price !== 'all') chips.push({ type: 'price', value: state.price, label: PRICE_RANGES.filter(function (r) { return r.id === state.price; })[0].label });
    state.sizes.forEach(function (s) { chips.push({ type: 'size', value: s, label: 'Size ' + s }); });
    if (state.onlyNew) chips.push({ type: 'new', value: '1', label: 'New arrivals' });
    if (state.q) chips.push({ type: 'q', value: state.q, label: 'Search: ' + state.q });
    return chips;
  }

  function render(animate) {
    var list = apply();
    var chips = activeChips();
    var total = Z.products.length;

    $('#resultCount').textContent = list.length === total && !chips.length
      ? total + ' pieces'
      : 'Showing ' + list.length + ' of ' + total + (total === 1 ? ' piece' : ' pieces');
    $$('[data-filter-count]').forEach(function (el) { el.textContent = chips.length ? '(' + chips.length + ')' : ''; });
    $$('[data-show-results]').forEach(function (el) { el.textContent = 'Show ' + list.length + (list.length === 1 ? ' piece' : ' pieces'); });

    var af = $('#activeFilters');
    af.innerHTML = chips.length
      ? chips.map(function (c) {
          return '<button type="button" class="chip chip--remove" data-remove-type="' + c.type + '" data-remove-value="' + esc(c.value) + '" aria-label="Remove filter: ' + esc(c.label) + '">' + esc(c.label) + ' <span aria-hidden="true">&times;</span></button>';
        }).join('') + '<button type="button" class="clear-link" data-clear-filters>Clear all</button>'
      : '';

    var empty = $('#shopEmpty');
    if (!list.length) {
      grid.innerHTML = '';
      grid.hidden = true;
      empty.hidden = false;
      $('#shopEmptyText').textContent = state.q ? 'No pieces match “' + state.q + '” with your current filters.' : 'No pieces match your current filters.';
    } else {
      grid.hidden = false;
      empty.hidden = true;
      grid.innerHTML = list.map(function (p, i) { return Z.ui.productCard(p, i); }).join('');
      grid.classList.remove('is-filtering');
      if (animate && !Z.reducedMotion) { void grid.offsetWidth; grid.classList.add('is-filtering'); }
    }
    writeUrl();
    updateHeading();
  }

  function updateHeading() {
    var title = $('#shopTitle'), crumb = $('#crumbCurrent');
    var text = 'Shop All';
    if (state.onlyNew && !state.categories.length) text = 'New Arrivals';
    else if (state.categories.length === 1) text = U.categoryName(state.categories[0]);
    title.textContent = text;
    if (crumb) crumb.textContent = text;
    document.title = text + ' | ZEVARO STUDIO - Women’s Stitched Suits, Karachi';
  }

  /* ---------- events ---------- */
  function readControls() {
    state.categories = $$('#filterCategories input:checked').map(function (i) { return i.value; });
    var price = $('#filterPrice input:checked');
    state.price = price ? price.value : 'all';
    state.sizes = $$('#filterSizes input:checked').map(function (i) { return i.value; });
  }

  document.addEventListener('change', function (e) {
    if (e.target.closest('#filterCategories, #filterPrice, #filterSizes')) {
      readControls();
      render(true);
    }
    if (e.target.id === 'sortSelect') { state.sort = e.target.value; render(true); }
  });

  $('#shopSearchInput').addEventListener('input', U.debounce(function (e) {
    state.q = e.target.value.trim();
    render(true);
  }, 150));
  $('#shopSearchForm').addEventListener('submit', function (e) { e.preventDefault(); });

  function clearAll() {
    state = { categories: [], price: 'all', sizes: [], q: '', sort: state.sort, onlyNew: false };
    syncControls();
    render(true);
  }

  document.addEventListener('click', function (e) {
    var rm = e.target.closest('[data-remove-type]');
    if (rm) {
      var type = rm.getAttribute('data-remove-type'), val = rm.getAttribute('data-remove-value');
      if (type === 'category') state.categories = state.categories.filter(function (c) { return c !== val; });
      if (type === 'price') state.price = 'all';
      if (type === 'size') state.sizes = state.sizes.filter(function (s) { return s !== val; });
      if (type === 'new') state.onlyNew = false;
      if (type === 'q') state.q = '';
      syncControls(); render(true);
      return;
    }
    if (e.target.closest('[data-clear-filters]')) { clearAll(); }
    var openF = e.target.closest('[data-open-filters]');
    if (openF) Z.overlay.open($('#filters'), { returnFocus: openF });
  });

  /* ---------- boot ---------- */
  buildFilters();
  readUrl();
  syncControls();
  render(false);
})();
