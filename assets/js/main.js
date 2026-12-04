/* ZEVARO STUDIO - main.js : shared helpers, overlays, header, toast, product card, quick view, home renders */
(function () {
  'use strict';

  var Z = (window.Zevaro = window.Zevaro || {});
  var CONFIG = window.ZEVARO_CONFIG;
  var PRODUCTS = window.ZEVARO_PRODUCTS || [];
  var CATEGORIES = window.ZEVARO_CATEGORIES || [];
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  Z.config = CONFIG;
  Z.products = PRODUCTS;
  Z.categories = CATEGORIES;
  Z.reducedMotion = REDUCED;

  /* ---------- helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function formatPrice(amount) {
    return CONFIG.currency.symbol + ' ' + Number(amount).toLocaleString('en-US');
  }

  function getProduct(id) {
    if (!id) return null;
    var wanted = String(id).trim().toUpperCase();
    for (var i = 0; i < PRODUCTS.length; i++) {
      if (PRODUCTS[i].id.toUpperCase() === wanted) return PRODUCTS[i];
    }
    return null;
  }

  function getCategory(id) {
    for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].id === id) return CATEGORIES[i];
    return null;
  }

  function categoryName(id) {
    var c = getCategory(id);
    return c ? c.name : '';
  }

  function debounce(fn, wait) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  function productUrl(p) { return 'product.html?id=' + encodeURIComponent(p.id); }

  Z.utils = { $: $, $$: $$, escapeHtml: escapeHtml, formatPrice: formatPrice, getProduct: getProduct,
    getCategory: getCategory, categoryName: categoryName, debounce: debounce, productUrl: productUrl };

  var ICONS = {
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m7.8 12.3 2.8 2.8 5.6-6"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>'
  };
  Z.icons = ICONS;

  /* ---------- config hydrate: links jo config.js se control hote hain ---------- */
  function mapsLinks() {
    var q = encodeURIComponent(CONFIG.store.fullAddress);
    return {
      embed: CONFIG.store.mapsEmbedUrl || ('https://www.google.com/maps?q=' + q + '&output=embed'),
      open: CONFIG.store.mapsOpenUrl || ('https://www.google.com/maps/search/?api=1&query=' + q),
      directions: CONFIG.store.directionsUrl || ('https://www.google.com/maps/dir/?api=1&destination=' + q)
    };
  }

  Z.whatsappUrl = function (message) {
    var url = CONFIG.whatsapp.baseUrl + CONFIG.whatsapp.number;
    return message ? url + '?text=' + encodeURIComponent(message) : url;
  };

  function hydrateFromConfig() {
    var maps = mapsLinks();
    $$('[data-wa-link]').forEach(function (a) { a.href = Z.whatsappUrl(a.getAttribute('data-wa-text') || ''); });
    $$('[data-tel-link]').forEach(function (a) { a.href = 'tel:+' + CONFIG.whatsapp.number; });
    $$('[data-wa-display]').forEach(function (el) { el.textContent = CONFIG.whatsapp.display; });
    $$('[data-directions-link]').forEach(function (a) { a.href = maps.directions; });
    $$('[data-maps-open-link]').forEach(function (a) { a.href = maps.open; });
    $$('[data-map-embed]').forEach(function (f) {
      var load = function () { f.src = maps.embed; };
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { load(); io.disconnect(); }
        }, { rootMargin: '300px' });
        io.observe(f);
      } else { load(); }
    });
    $$('[data-social-list]').forEach(function (ul) {
      var html = '';
      Object.keys(CONFIG.social || {}).forEach(function (key) {
        var url = CONFIG.social[key];
        if (url) html += '<li><a href="' + escapeHtml(url) + '" target="_blank" rel="noopener" aria-label="' + key + '">' + key.slice(0, 2) + '</a></li>';
      });
      ul.innerHTML = html;
      ul.hidden = !html;
    });
  }

  /* copy address button */
  function setupCopyAddress() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-copy-address]');
      if (!btn) return;
      copyText(CONFIG.store.fullAddress).then(function (ok) {
        Z.toast(ok ? 'Address copied to clipboard.' : 'Could not copy automatically. Please copy the address manually.', { type: ok ? '' : 'error' });
      });
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:-100px;opacity:0';
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (err) { return false; }
  }
  Z.copyText = copyText;

  /* ---------- overlay manager (drawer / modal / search / lightbox) ---------- */
  var stack = [];
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

  function focusables(root) {
    return $$(FOCUSABLE, root).filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
  }

  Z.overlay = {
    open: function (el, opts) {
      if (!el || el.classList.contains('is-open')) return;
      opts = opts || {};
      el._returnFocus = opts.returnFocus || document.activeElement;
      el._onClose = opts.onClose || null;
      clearTimeout(el._hideTimer);
      el.hidden = false;
      void el.offsetWidth;
      el.classList.add('is-open');
      stack.push(el);
      document.body.classList.add('is-locked');
      var target = (opts.focus && $(opts.focus, el)) || $('[data-autofocus]', el) || focusables(el)[0] || el;
      setTimeout(function () { try { target.focus({ preventScroll: true }); } catch (e) {} }, 60);
    },
    close: function (el) {
      if (!el || !el.classList.contains('is-open')) return;
      el.classList.remove('is-open');
      var idx = stack.indexOf(el);
      if (idx > -1) stack.splice(idx, 1);
      el._hideTimer = setTimeout(function () { el.hidden = true; }, REDUCED ? 0 : 520);
      if (!stack.length) document.body.classList.remove('is-locked');
      var back = el._returnFocus;
      if (back && document.contains(back) && back.focus) { try { back.focus({ preventScroll: true }); } catch (e) {} }
      if (typeof el._onClose === 'function') el._onClose();
    },
    top: function () { return stack[stack.length - 1]; },
    closeAll: function () { stack.slice().forEach(Z.overlay.close); }
  };

  document.addEventListener('keydown', function (e) {
    var top = Z.overlay.top();
    if (!top) return;
    if (e.key === 'Escape') { e.preventDefault(); Z.overlay.close(top); return; }
    if (e.key === 'Tab') {
      var items = focusables(top);
      if (!items.length) { e.preventDefault(); return; }
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !top.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !top.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    }
  });

  document.addEventListener('click', function (e) {
    var closer = e.target.closest('[data-overlay-close]');
    if (closer) {
      var host = closer.closest('.drawer,.modal,.search-overlay,.lightbox,.filters');
      if (host) Z.overlay.close(host);
      return;
    }
    var nav = e.target.closest('[data-open-nav]');
    if (nav) { Z.overlay.open($('#navDrawer'), { returnFocus: nav }); return; }
    var cartBtn = e.target.closest('[data-open-cart]');
    if (cartBtn) { e.preventDefault(); if (Z.cart) Z.cart.openDrawer(cartBtn); return; }
    var searchBtn = e.target.closest('[data-open-search]');
    if (searchBtn) { e.preventDefault(); if (Z.search) Z.search.open(searchBtn); return; }
    // drawer ke andar kisi link par click = drawer band
    var link = e.target.closest('#navDrawer a[href]');
    if (link) Z.overlay.close($('#navDrawer'));
  });

  /* ---------- toast ---------- */
  Z.toast = function (message, opts) {
    opts = opts || {};
    var host = $('#toasts');
    if (!host) return;
    var el = document.createElement('div');
    el.className = 'toast' + (opts.type === 'error' ? ' toast--error' : '');
    var icon = opts.type === 'error' ? '' : ICONS.check;
    var action = '';
    if (opts.actionLabel) {
      action = opts.actionHref
        ? '<a class="toast__action" href="' + escapeHtml(opts.actionHref) + '">' + escapeHtml(opts.actionLabel) + '</a>'
        : '<button type="button" class="toast__action">' + escapeHtml(opts.actionLabel) + '</button>';
    }
    el.innerHTML = icon + '<span class="toast__msg">' + escapeHtml(message) + '</span>' + action;
    if (opts.onAction) {
      var b = $('.toast__action', el);
      if (b) b.addEventListener('click', function () { opts.onAction(); dismiss(); });
    }
    host.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-in'); }); });
    var timer = setTimeout(dismiss, opts.duration || 4200);
    function dismiss() {
      clearTimeout(timer);
      el.classList.remove('is-in');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, REDUCED ? 0 : 500);
    }
    return dismiss;
  };

  /* ---------- header, back-to-top ---------- */
  function setupHeader() {
    var header = $('#siteHeader');
    var toTop = $('#toTop');
    var overlayMode = header && header.getAttribute('data-overlay') === 'true';
    var ticking = false;

    function update() {
      var y = window.pageYOffset || document.documentElement.scrollTop;
      if (header) {
        header.classList.toggle('is-solid', !overlayMode || y > 40);
        header.classList.toggle('is-scrolled', y > 40);
      }
      if (toTop) toTop.classList.toggle('is-visible', y > 900);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();

    if (toTop) toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: REDUCED ? 'auto' : 'smooth' });
    });
  }

  /* ---------- UI builders (product card, sizes, qty) ---------- */
  var CART_ICON_EYE = ICONS.eye;

  Z.ui = {};

  Z.ui.priceHtml = function (p) {
    return (p.originalPrice && p.originalPrice > p.price ? '<s>' + formatPrice(p.originalPrice) + '</s>' : '') + formatPrice(p.price);
  };

  Z.ui.productCard = function (p, index) {
    var secondary = p.images[1] || p.images[0];
    var unavailable = p.availability !== 'available';
    return '' +
      '<article class="product-card' + (unavailable ? ' is-unavailable' : '') + '" data-product-id="' + escapeHtml(p.id) + '" style="--i:' + (index || 0) + '">' +
        '<div class="product-card__media">' +
          '<a href="' + productUrl(p) + '" class="product-card__link" tabindex="-1" aria-hidden="true" style="position:absolute;inset:0;z-index:1"></a>' +
          '<img class="product-card__img product-card__img--primary" src="' + escapeHtml(p.images[0].src) + '" alt="' + escapeHtml(p.images[0].alt) + '" width="1000" height="1333" loading="lazy" decoding="async">' +
          '<img class="product-card__img product-card__img--secondary" src="' + escapeHtml(secondary.src) + '" alt="" aria-hidden="true" width="1000" height="1333" loading="lazy" decoding="async">' +
          (p.newArrival ? '<span class="product-card__badge" style="z-index:2">New Arrival</span>' : '') +
          '<button type="button" class="product-card__qv" data-quick-view="' + escapeHtml(p.id) + '" aria-label="Quick view: ' + escapeHtml(p.name) + '">' + CART_ICON_EYE + '</button>' +
          '<button type="button" class="product-card__qv-bar" data-quick-view="' + escapeHtml(p.id) + '" tabindex="-1" aria-hidden="true">Quick View</button>' +
        '</div>' +
        '<div class="product-card__body">' +
          '<p class="product-card__cat">' + escapeHtml(categoryName(p.category)) + '</p>' +
          '<h3 class="product-card__name"><a href="' + productUrl(p) + '">' + escapeHtml(p.name) + '</a></h3>' +
          '<p class="product-card__price">' + Z.ui.priceHtml(p) + '</p>' +
          '<p class="product-card__sizes" aria-label="Available sizes">' + p.sizes.join(' · ') + '</p>' +
          '<button type="button" class="product-card__add" data-quick-view="' + escapeHtml(p.id) + '" data-need-size="1"' + (unavailable ? ' disabled' : '') + '>Add to Bag</button>' +
        '</div>' +
      '</article>';
  };

  Z.ui.sizePicker = function (p, group) {
    var chips = p.sizes.map(function (s, i) {
      return '<label class="size-chip"><input type="radio" name="' + group + '" value="' + s + '"' + (p.availability !== 'available' ? ' disabled' : '') + '><span>' + s + '</span></label>';
    }).join('');
    return '<fieldset class="size-picker" data-size-picker><legend>Size</legend><div class="size-picker__options">' + chips + '</div></fieldset>';
  };

  Z.ui.qty = function (value) {
    var max = CONFIG.maxQuantityPerItem;
    return '<div class="qty" data-qty data-max="' + max + '">' +
      '<button type="button" data-qty-minus aria-label="Decrease quantity">&minus;</button>' +
      '<input type="text" inputmode="numeric" pattern="[0-9]*" value="' + (value || 1) + '" aria-label="Quantity" data-qty-input>' +
      '<button type="button" data-qty-plus aria-label="Increase quantity">+</button></div>';
  };

  // simple (non-cart) quantity control
  function readQty(box) {
    var input = $('[data-qty-input]', box);
    var max = Number(box.getAttribute('data-max')) || 10;
    var n = parseInt(input.value, 10);
    if (isNaN(n) || n < 1) n = 1;
    if (n > max) n = max;
    return n;
  }
  function paintQty(box, n) {
    var max = Number(box.getAttribute('data-max')) || 10;
    $('[data-qty-input]', box).value = n;
    $('[data-qty-minus]', box).disabled = n <= 1;
    $('[data-qty-plus]', box).disabled = n >= max;
  }
  Z.ui.getQty = function (box) { return readQty(box); };
  Z.ui.initQty = function (box) { paintQty(box, readQty(box)); };

  document.addEventListener('click', function (e) {
    var minus = e.target.closest('[data-qty-minus]');
    var plus = e.target.closest('[data-qty-plus]');
    var btn = minus || plus;
    if (!btn) return;
    var box = btn.closest('[data-qty]');
    if (!box || box.hasAttribute('data-cart-qty')) return;
    paintQty(box, readQty(box) + (plus ? 1 : -1));
  });
  document.addEventListener('change', function (e) {
    var input = e.target.closest && e.target.closest('[data-qty-input]');
    if (!input) return;
    var box = input.closest('[data-qty]');
    if (box && !box.hasAttribute('data-cart-qty')) paintQty(box, readQty(box));
  });

  /* selected size ya null */
  Z.ui.selectedSize = function (root) {
    var checked = $('input[type=radio]:checked', root);
    return checked ? checked.value : null;
  };

  /* ---------- quick view ---------- */
  var qvState = { product: null };

  function renderQuickView(p, needSize) {
    var panel = $('#quickViewPanel');
    var img = p.images[0];
    panel.innerHTML =
      '<button type="button" class="modal__close icon-btn" data-overlay-close aria-label="Close quick view">' + ICONS.close + '</button>' +
      '<div class="qv">' +
        '<div class="qv__media"><img src="' + escapeHtml(img.src) + '" alt="' + escapeHtml(img.alt) + '" width="1000" height="1333"></div>' +
        '<div class="qv__info">' +
          '<div><span class="eyebrow">' + escapeHtml(categoryName(p.category)) + '</span>' +
          '<h2 id="qvTitle">' + escapeHtml(p.name) + '</h2>' +
          '<p class="qv__price" style="margin-top:8px">' + Z.ui.priceHtml(p) + '</p></div>' +
          Z.ui.sizePicker(p, 'qv-size') +
          '<p class="field__error" id="qvError" role="alert"></p>' +
          '<div class="qv__row"><span class="sr-only" id="qvQtyLabel">Quantity</span>' + Z.ui.qty(1) + '</div>' +
          '<button type="button" class="btn btn--solid btn--block" data-qv-add' + (p.availability !== 'available' ? ' disabled' : '') + '>Add to Bag</button>' +
          '<a class="link-underline" style="justify-self:start" href="' + productUrl(p) + '">View Full Details</a>' +
        '</div>' +
      '</div>';
    Z.ui.initQty($('[data-qty]', panel));
    if (needSize) {
      var err = $('#qvError');
      err.textContent = 'Please select a size to add this piece to your bag.';
    }
  }

  Z.quickView = {
    open: function (id, trigger, needSize) {
      var p = getProduct(id);
      if (!p) return;
      qvState.product = p;
      renderQuickView(p, needSize);
      Z.overlay.open($('#quickView'), { returnFocus: trigger, focus: '[data-size-picker] input' });
    }
  };

  document.addEventListener('click', function (e) {
    var qv = e.target.closest('[data-quick-view]');
    if (qv) { e.preventDefault(); Z.quickView.open(qv.getAttribute('data-quick-view'), qv, qv.hasAttribute('data-need-size')); return; }
    var add = e.target.closest('[data-qv-add]');
    if (add) {
      var panel = $('#quickViewPanel');
      var size = Z.ui.selectedSize(panel);
      var err = $('#qvError');
      var picker = $('[data-size-picker]', panel);
      if (!size) {
        err.textContent = 'Please select a size before adding to bag.';
        picker.classList.add('has-error');
        var first = $('input[type=radio]', picker);
        if (first) first.focus();
        return;
      }
      var qty = Z.ui.getQty($('[data-qty]', panel));
      var result = Z.cart.add(qvState.product.id, size, qty);
      if (result.ok) {
        Z.overlay.close($('#quickView'));
        Z.cart.announceAdded(qvState.product, size, qty);
      } else { err.textContent = result.message; }
    }
  });
  document.addEventListener('change', function (e) {
    if (e.target.matches && e.target.matches('[data-size-picker] input')) {
      var picker = e.target.closest('[data-size-picker]');
      picker.classList.remove('has-error');
      var scope = picker.closest('#quickViewPanel,.pdp__buy,.pdp__info');
      var err = scope && ($('#qvError', scope) || $('#pdpError', scope));
      if (err) err.textContent = '';
    }
  });

  /* ---------- page renders (home + collections) ---------- */
  function renderGrid(target, list) {
    target.innerHTML = list.map(function (p, i) { return Z.ui.productCard(p, i); }).join('');
  }

  function renderHomeAndCollections() {
    var newBox = $('[data-render="new-arrivals"]');
    if (newBox) {
      var fresh = PRODUCTS.filter(function (p) { return p.newArrival; })
        .sort(function (a, b) { return b.addedOn.localeCompare(a.addedOn); }).slice(0, 8);
      renderGrid(newBox, fresh);
    }
    var featBox = $('[data-render="featured"]');
    if (featBox) {
      featBox.innerHTML = PRODUCTS.filter(function (p) { return p.featured; })
        .map(function (p, i) { return Z.ui.productCard(p, i); }).join('');
    }
    $$('[data-render="collection-products"]').forEach(function (box) {
      var cat = box.getAttribute('data-category');
      renderGrid(box, PRODUCTS.filter(function (p) { return p.category === cat; }).slice(0, 4));
    });
    $$('[data-collection-count]').forEach(function (el) {
      var cat = el.getAttribute('data-collection-count');
      var n = PRODUCTS.filter(function (p) { return p.category === cat; }).length;
      el.textContent = n + (n === 1 ? ' piece' : ' pieces');
    });
    $$('[data-render="related"]').forEach(function () {}); // product.js sambhalta hai
  }

  /* ---------- contact form -> WhatsApp ---------- */
  function setupContactForm() {
    var form = $('#contactForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.cName.value.trim();
      var msg = form.elements.cMessage.value.trim();
      var bad = [];
      [['cName', name, 'Please enter your name.'], ['cMessage', msg, 'Please write your message.']].forEach(function (row) {
        var input = form.elements[row[0]], out = $('#err-' + row[0]);
        var wrong = row[1].length < 2;
        input.setAttribute('aria-invalid', wrong ? 'true' : 'false');
        out.textContent = wrong ? row[2] : '';
        if (wrong) bad.push(input);
      });
      if (bad.length) { bad[0].focus(); return; }
      var text = 'Assalamualaikum ' + CONFIG.brandName + '!\n\nMy name is ' + name + '.\n\n' + msg;
      var url = Z.whatsappUrl(text);
      var win = window.open(url, '_blank');
      if (win) { try { win.opener = null; } catch (err) {} } else { window.location.href = url; }
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    hydrateFromConfig();
    setupCopyAddress();
    setupContactForm();
    setupHeader();
    renderHomeAndCollections();
    var yr = $('[data-year]');
    if (yr) yr.textContent = new Date().getFullYear();
    document.dispatchEvent(new CustomEvent('zevaro:ready'));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
