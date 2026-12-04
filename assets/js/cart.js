/* ZEVARO STUDIO - cart.js : shopping bag (LocalStorage), bag drawer, bag page, WhatsApp checkout */
(function () {
  'use strict';

  var Z = window.Zevaro;
  var CONFIG = Z.config;
  var U = Z.utils;
  var $ = U.$, $$ = U.$$, esc = U.escapeHtml, money = U.formatPrice;
  var STORAGE_KEY = 'zevaro_bag_v1';
  var MAX_QTY = CONFIG.maxQuantityPerItem || 10;

  /* ---------- storage (sirf id + size + qty save hota hai, customer ki koi detail nahi) ---------- */
  var memoryFallback = '[]';

  function readRaw() {
    try { return window.localStorage.getItem(STORAGE_KEY) || '[]'; }
    catch (err) { return memoryFallback; }
  }
  function writeRaw(text) {
    try { window.localStorage.setItem(STORAGE_KEY, text); }
    catch (err) { memoryFallback = text; }
  }

  function clampQty(n) {
    n = parseInt(n, 10);
    if (isNaN(n) || n < 1) return 1;
    return n > MAX_QTY ? MAX_QTY : n;
  }

  function load() {
    var parsed;
    try { parsed = JSON.parse(readRaw()); } catch (err) { parsed = []; }
    if (!Array.isArray(parsed)) return [];
    var seen = {};
    var clean = [];
    parsed.forEach(function (row) {
      if (!row) return;
      var p = U.getProduct(row.id);
      if (!p || p.sizes.indexOf(row.size) === -1) return;      // product hat gaya ya size ghalat
      var key = p.id + '|' + row.size;
      if (seen[key]) { seen[key].qty = clampQty(seen[key].qty + row.qty); return; }
      seen[key] = { id: p.id, size: row.size, qty: clampQty(row.qty) };
      clean.push(seen[key]);
    });
    return clean;
  }

  var items = load();

  function save() { writeRaw(JSON.stringify(items)); }

  function findIndex(key) {
    for (var i = 0; i < items.length; i++) if (items[i].id + '|' + items[i].size === key) return i;
    return -1;
  }

  /* ---------- cart API ---------- */
  var cart = Z.cart = {};

  cart.lines = function () {
    return items.map(function (row) {
      var p = U.getProduct(row.id);
      return { key: row.id + '|' + row.size, product: p, size: row.size, qty: row.qty, lineTotal: p.price * row.qty };
    });
  };
  cart.count = function () { return items.reduce(function (n, r) { return n + r.qty; }, 0); };
  cart.subtotal = function () { return cart.lines().reduce(function (s, l) { return s + l.lineTotal; }, 0); };

  cart.add = function (id, size, qty) {
    var p = U.getProduct(id);
    if (!p) return { ok: false, message: 'This product could not be found.' };
    if (p.availability !== 'available') return { ok: false, message: 'This piece is currently unavailable.' };
    if (!size || p.sizes.indexOf(size) === -1) return { ok: false, message: 'Please select a valid size.' };
    qty = parseInt(qty, 10);
    if (isNaN(qty) || qty < 1) return { ok: false, message: 'Please choose a quantity of at least 1.' };
    var key = p.id + '|' + size;
    var at = findIndex(key);
    if (at > -1) {
      var next = items[at].qty + qty;
      if (next > MAX_QTY) {
        items[at].qty = MAX_QTY;
        save(); changed();
        return { ok: false, message: 'You can order up to ' + MAX_QTY + ' of one size. Your bag has been set to ' + MAX_QTY + '.' };
      }
      items[at].qty = next;
    } else {
      items.push({ id: p.id, size: size, qty: Math.min(qty, MAX_QTY) });
    }
    save(); changed(true);
    return { ok: true };
  };

  cart.setQty = function (key, qty) {
    var at = findIndex(key);
    if (at === -1) return;
    items[at].qty = clampQty(qty);
    save(); changed();
  };
  cart.remove = function (key) {
    var at = findIndex(key);
    if (at === -1) return;
    items.splice(at, 1);
    save(); changed();
  };
  cart.clear = function () { items = []; save(); changed(); };

  cart.announceAdded = function (product, size, qty) {
    Z.toast(product.name + ' (' + size + ') added to your bag.', { actionLabel: 'View Bag', actionHref: 'cart.html' });
  };

  /* ---------- badges + live region ---------- */
  var firstPaint = true;
  function updateBadges() {
    var n = cart.count();
    $$('[data-bag-count]').forEach(function (el) {
      el.textContent = n > 99 ? '99+' : n;
      el.setAttribute('data-count', n);
    });
    $$('[data-bag-btn]').forEach(function (el) {
      el.setAttribute('aria-label', 'Shopping bag, ' + n + (n === 1 ? ' item' : ' items'));
    });
    $$('[data-bag-count-text]').forEach(function (el) { el.textContent = n ? '(' + n + ')' : ''; });
    var live = $('#bagStatus');
    if (live && !firstPaint) live.textContent = 'Shopping bag updated. ' + n + (n === 1 ? ' item' : ' items') + ' in your bag.';
    firstPaint = false;
  }

  /* ---------- line markup ---------- */
  function lineHtml(l) {
    var p = l.product;
    var img = p.images[0];
    return '' +
      '<li class="cart-line" data-cart-line="' + esc(l.key) + '">' +
        '<a class="cart-line__img" href="' + U.productUrl(p) + '"><img src="' + esc(img.src) + '" alt="' + esc(img.alt) + '" width="1000" height="1333" loading="lazy"></a>' +
        '<div class="cart-line__info">' +
          '<h3 class="cart-line__name"><a href="' + U.productUrl(p) + '">' + esc(p.name) + '</a></h3>' +
          '<p class="cart-line__meta">Size ' + esc(l.size) + ' &middot; ' + esc(p.id) + ' &middot; ' + money(p.price) + '</p>' +
          '<div class="cart-line__row">' +
            '<div class="qty" data-qty data-cart-qty data-max="' + MAX_QTY + '">' +
              '<button type="button" data-qty-minus aria-label="Decrease quantity of ' + esc(p.name) + '"' + (l.qty <= 1 ? ' disabled' : '') + '>&minus;</button>' +
              '<input type="text" inputmode="numeric" pattern="[0-9]*" value="' + l.qty + '" aria-label="Quantity of ' + esc(p.name) + ', size ' + esc(l.size) + '" data-qty-input>' +
              '<button type="button" data-qty-plus aria-label="Increase quantity of ' + esc(p.name) + '"' + (l.qty >= MAX_QTY ? ' disabled' : '') + '>+</button>' +
            '</div>' +
            '<span class="cart-line__price">' + money(l.lineTotal) + '</span>' +
          '</div>' +
          '<button type="button" class="cart-line__remove" data-cart-remove aria-label="Remove ' + esc(p.name) + ', size ' + esc(l.size) + ' from bag" style="align-self:flex-start;margin-top:10px">Remove</button>' +
        '</div>' +
      '</li>';
  }

  function emptyHtml(withLink) {
    return '<div class="empty-state">' +
      '<img src="assets/logo/monogram-twotone.svg" alt="" width="64" height="80">' +
      '<h2>Your bag is empty</h2>' +
      '<p>Discover our ready-to-wear suits and add your favourites here.</p>' +
      (withLink ? '<a class="btn btn--solid" href="shop.html">Continue Shopping</a>' : '') +
      '</div>';
  }

  /* ---------- drawer ---------- */
  function renderDrawer() {
    var body = $('#cartDrawerBody'), foot = $('#cartDrawerFoot');
    if (!body) return;
    var lines = cart.lines();
    if (!lines.length) {
      body.innerHTML = emptyHtml(false);
      foot.innerHTML = '<a class="btn btn--solid btn--block" href="shop.html">Continue Shopping</a>';
      return;
    }
    body.innerHTML = '<ul>' + lines.map(lineHtml).join('') + '</ul>';
    foot.innerHTML =
      '<div class="summary-row"><span>Subtotal</span><strong>' + money(cart.subtotal()) + '</strong></div>' +
      '<p class="summary-note">Delivery charges: ' + esc(CONFIG.delivery.chargesText.toLowerCase()) + '. Delivery within Karachi only.</p>' +
      '<div style="display:grid;gap:10px"><a class="btn btn--solid btn--block" href="cart.html#checkout">Checkout</a>' +
      '<a class="btn btn--outline btn--block" href="cart.html">View Bag</a></div>';
  }

  cart.openDrawer = function (trigger) {
    renderDrawer();
    Z.overlay.open($('#cartDrawer'), { returnFocus: trigger });
  };

  /* ---------- bag page ---------- */
  function renderPage() {
    var list = $('#cartPageList');
    if (!list) return;
    var layout = $('#cartLayout'), side = $('#cartSummary');
    var lines = cart.lines();
    if (!lines.length) {
      list.innerHTML = emptyHtml(true);
      if (side) side.hidden = true;
      if (layout) layout.classList.add('is-empty');
      return;
    }
    if (side) side.hidden = false;
    if (layout) layout.classList.remove('is-empty');
    list.innerHTML = '<ul>' + lines.map(lineHtml).join('') + '</ul>';
    $$('[data-summary-items]').forEach(function (el) { el.textContent = cart.count(); });
    $$('[data-summary-subtotal]').forEach(function (el) { el.textContent = money(cart.subtotal()); });
  }

  var rendering = false;   // re-entrancy guard: innerHTML badalte waqt blur/change dobara na chale
  function changed(added) {
    if (rendering) return;
    rendering = true;
    try { repaint(); } finally { rendering = false; }
  }
  function repaint() {
    updateBadges();
    var focusInfo = changed.focus; changed.focus = null;
    renderDrawer();
    renderPage();
    if (focusInfo) {
      var scope = focusInfo.scope === 'drawer' ? $('#cartDrawerBody') : $('#cartPageList');
      var line = scope && $('[data-cart-line="' + focusInfo.key.replace(/"/g, '\\"') + '"]', scope);
      var target = line && $(focusInfo.sel, line);
      if (target && !target.disabled) target.focus();
      else if (scope) { var alt = $('[data-qty-input],button', scope); if (alt) alt.focus(); }
    }
  }

  /* qty + remove events (drawer aur page dono me) */
  document.addEventListener('click', function (e) {
    var lineEl = e.target.closest('[data-cart-line]');
    if (!lineEl) return;
    var key = lineEl.getAttribute('data-cart-line');
    var scope = lineEl.closest('#cartDrawerBody') ? 'drawer' : 'page';
    var at = findIndex(key);
    if (at === -1) return;
    if (e.target.closest('[data-qty-minus]')) { changed.focus = { key: key, scope: scope, sel: '[data-qty-minus]' }; cart.setQty(key, items[at].qty - 1); }
    else if (e.target.closest('[data-qty-plus]')) { changed.focus = { key: key, scope: scope, sel: '[data-qty-plus]' }; cart.setQty(key, items[at].qty + 1); }
    else if (e.target.closest('[data-cart-remove]')) { cart.remove(key); }
  });
  document.addEventListener('change', function (e) {
    var input = e.target.closest && e.target.closest('[data-cart-line] [data-qty-input]');
    if (!input) return;
    var lineEl = input.closest('[data-cart-line]');
    var key = lineEl.getAttribute('data-cart-line');
    var at = findIndex(key);
    if (at === -1) return;
    changed.focus = { key: key, scope: lineEl.closest('#cartDrawerBody') ? 'drawer' : 'page', sel: '[data-qty-input]' };
    cart.setQty(key, input.value);     // galat value (abc, 0, negative) clampQty se 1..max ho jati hai
  });

  /* dusre tab me bag badli to yahan bhi update */
  window.addEventListener('storage', function (e) {
    if (e.key !== STORAGE_KEY) return;
    items = load();
    updateBadges(); renderDrawer(); renderPage();
  });

  /* ---------- WhatsApp checkout ---------- */
  function buildOrderMessage(customer) {
    var lines = cart.lines();
    var out = [];
    out.push('Assalamualaikum ' + CONFIG.brandName + '!', '', 'I would like to place the following order:', '', 'ORDER DETAILS', '');
    lines.forEach(function (l, i) {
      out.push((i + 1) + '. ' + l.product.name);
      out.push('Product Code: ' + l.product.id);
      out.push('Size: ' + l.size);
      out.push('Quantity: ' + l.qty);
      out.push('Unit Price: ' + money(l.product.price));
      out.push('Subtotal: ' + money(l.lineTotal));
      out.push('');
    });
    out.push('Total Items: ' + cart.count());
    out.push('Product Subtotal: ' + money(cart.subtotal()));
    out.push('Delivery Charges: To be confirmed', '');
    out.push('CUSTOMER DETAILS', '');
    out.push('Name: ' + customer.name);
    out.push('Phone: ' + customer.phone);
    out.push('Area: ' + customer.area);
    out.push('Address: ' + customer.address);
    if (customer.notes) out.push('Notes: ' + customer.notes);
    out.push('', 'Please confirm product availability, delivery charges, payment method, and estimated delivery time.', '', 'Thank you!');
    return out.join('\n');
  }
  cart.buildOrderMessage = buildOrderMessage;

  function validatePhone(raw) {
    var v = String(raw || '').replace(/[\s\-()]/g, '');
    return /^(?:\+?92|0)?3\d{9}$/.test(v) || /^(?:\+?92|0)?21\d{7,8}$/.test(v);
  }

  function readForm(form) {
    return {
      name: form.elements.fullName.value.trim(),
      phone: form.elements.phone.value.trim(),
      area: form.elements.area.value.trim(),
      address: form.elements.address.value.trim(),
      notes: form.elements.notes.value.trim()
    };
  }

  function validateForm(form, data) {
    var errors = {};
    if (data.name.length < 2) errors.fullName = 'Please enter your full name.';
    if (!data.phone) errors.phone = 'Please enter your phone number.';
    else if (!validatePhone(data.phone)) errors.phone = 'Enter a valid Pakistani number, for example 0300 1234567.';
    if (!data.area) errors.area = 'Please enter your Karachi area.';
    if (data.address.length < 10) errors.address = 'Please enter your complete delivery address (house / street / landmark).';
    return errors;
  }

  function showErrors(form, errors) {
    ['fullName', 'phone', 'area', 'address'].forEach(function (name) {
      var input = form.elements[name];
      var out = $('#err-' + name);
      var bad = !!errors[name];
      input.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (out) out.textContent = bad ? errors[name] : '';
    });
    var firstBad = ['fullName', 'phone', 'area', 'address'].filter(function (n) { return errors[n]; })[0];
    if (firstBad) form.elements[firstBad].focus();
  }

  function setStatus(text, type) {
    var el = $('#checkoutStatus');
    if (!el) return;
    el.hidden = !text;
    el.textContent = text || '';
    el.setAttribute('data-type', type || '');
  }

  function setupCheckout() {
    var form = $('#checkoutForm');
    if (!form) return;

    var list = $('#karachiAreas');
    if (list) list.innerHTML = CONFIG.karachiAreas.map(function (a) { return '<option value="' + esc(a) + '"></option>'; }).join('');

    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t.getAttribute && t.getAttribute('aria-invalid') === 'true') {
        t.setAttribute('aria-invalid', 'false');
        var out = $('#err-' + t.name);
        if (out) out.textContent = '';
      }
    });

    function prepare() {
      if (!cart.count()) { setStatus('Your bag is empty. Please add a product first.', 'error'); return null; }
      var data = readForm(form);
      var errors = validateForm(form, data);
      if (Object.keys(errors).length) {
        showErrors(form, errors);
        setStatus('Please fix the highlighted fields before ordering.', 'error');
        return null;
      }
      showErrors(form, {});
      return data;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = prepare();
      if (!data) return;
      var message = buildOrderMessage(data);
      var url = Z.whatsappUrl(message);
      var win = window.open(url, '_blank');
      if (win) { try { win.opener = null; } catch (err) {} }
      else { window.location.href = url; }
      setStatus('WhatsApp should now open with your order message. Please press Send there. Your order is not confirmed until ' + CONFIG.brandName + ' replies to you on WhatsApp. Your bag has been kept so you can still make changes.', 'info');
    });

    var copyBtn = $('#copyOrderBtn');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      var data = prepare();
      if (!data) return;
      Z.copyText(buildOrderMessage(data)).then(function (ok) {
        setStatus(ok ? 'Order message copied. You can paste it into WhatsApp chat with ' + CONFIG.whatsapp.display + '.' : 'Could not copy automatically. Please use the Place Order on WhatsApp button.', ok ? 'info' : 'error');
      });
    });
  }

  /* ---------- boot ---------- */
  function boot() {
    updateBadges();
    renderDrawer();
    renderPage();
    setupCheckout();
    if (location.hash === '#checkout' && $('#checkoutForm') && cart.count()) {
      setTimeout(function () { var f = $('#checkoutForm'); if (f) f.scrollIntoView({ behavior: Z.reducedMotion ? 'auto' : 'smooth', block: 'start' }); }, 250);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
