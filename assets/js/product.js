/* ZEVARO STUDIO - product.js : product details page (product.html?id=ZS-001) */
(function () {
  'use strict';

  var Z = window.Zevaro;
  var U = Z.utils;
  var $ = U.$, $$ = U.$$, esc = U.escapeHtml;

  var mount = $('#productMount');
  if (!mount) return;

  var params = new URLSearchParams(window.location.search);
  var product = U.getProduct(params.get('id'));

  var ICON_EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var ICON_ARROW_L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  var ICON_ARROW_R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>';

  /* ---------- invalid id ---------- */
  function renderNotFound() {
    document.title = 'Product not found | ZEVARO STUDIO';
    var robots = document.createElement('meta');
    robots.name = 'robots'; robots.content = 'noindex';
    document.head.appendChild(robots);
    var crumb = $('#crumbCurrent'); if (crumb) crumb.textContent = 'Not found';
    mount.innerHTML =
      '<div class="empty-state" style="padding-block:72px">' +
      '<img src="assets/logo/monogram-twotone.svg" alt="" width="64" height="80">' +
      '<h1 class="h2" style="font-size:2.2rem">We couldn’t find that piece</h1>' +
      '<p>The product link may be incorrect or the piece is no longer listed. Browse the collection to find something you love.</p>' +
      '<a class="btn btn--solid" href="shop.html">Browse All Pieces</a></div>';
    document.body.classList.remove('page-product');
    var sticky = $('#stickyBuy'); if (sticky) sticky.remove();
    var rel = $('#relatedSection'); if (rel) rel.hidden = true;
  }

  if (!product) { renderNotFound(); return; }

  /* ---------- head/meta ---------- */
  var catName = U.categoryName(product.category);
  document.title = product.name + ' | ZEVARO STUDIO - ' + catName;
  function setMeta(sel, attr, value) { var el = $(sel); if (el) el.setAttribute(attr, value); }
  var desc = product.name + ' - ' + product.description + ' Stitched ' + product.pieces + '-piece suit from ZEVARO STUDIO, Karachi. Order on WhatsApp.';
  setMeta('meta[name="description"]', 'content', desc);
  setMeta('meta[property="og:title"]', 'content', document.title);
  setMeta('meta[property="og:description"]', 'content', desc);
  var base = Z.config.siteUrl + 'product.html?id=' + encodeURIComponent(product.id);
  setMeta('link[rel="canonical"]', 'href', base);
  setMeta('meta[property="og:url"]', 'content', base);

  var crumbCat = $('#crumbCategory');
  if (crumbCat) { crumbCat.textContent = catName; crumbCat.href = 'shop.html?category=' + encodeURIComponent(product.category); }
  var crumbNow = $('#crumbCurrent'); if (crumbNow) crumbNow.textContent = product.name;

  /* ---------- markup ---------- */
  var unavailable = product.availability !== 'available';
  var thumbs = product.images.map(function (img, i) {
    return '<button type="button" class="gallery__thumb" data-thumb="' + i + '" aria-label="Show image ' + (i + 1) + ' of ' + product.images.length + '"' + (i === 0 ? ' aria-current="true"' : '') + '>' +
      '<img src="' + esc(img.src) + '" alt="" width="1000" height="1333" loading="lazy"></button>';
  }).join('');

  mount.innerHTML =
    '<div class="pdp">' +
      '<div class="gallery">' +
        '<div class="gallery__main" id="galleryMain">' +
          '<img id="galleryImg" src="' + esc(product.images[0].src) + '" alt="' + esc(product.images[0].alt) + '" width="1000" height="1333" fetchpriority="high">' +
          '<button type="button" class="gallery__expand" id="galleryExpand" aria-label="View image fullscreen">' + ICON_EXPAND + '</button>' +
        '</div>' +
        '<div class="gallery__thumbs" role="group" aria-label="Product images">' + thumbs + '</div>' +
      '</div>' +
      '<div class="pdp__info">' +
        '<p class="pdp__code">Product Code: ' + esc(product.id) + '</p>' +
        '<h1 class="pdp__title">' + esc(product.name) + '</h1>' +
        '<p class="pdp__price">' + Z.ui.priceHtml(product) + '</p>' +
        '<p class="pdp__demo">Sample listing: price, sizes and availability are confirmed by the store on WhatsApp.</p>' +
        '<p class="pdp__desc">' + esc(product.description) + '</p>' +
        '<dl class="pdp__meta">' +
          '<div><dt>Fabric</dt><dd>' + esc(product.fabric) + '</dd></div>' +
          '<div><dt>Pieces</dt><dd>' + product.pieces + '-piece: ' + esc(product.pieceDetails) + '</dd></div>' +
          '<div><dt>Category</dt><dd><a href="shop.html?category=' + esc(product.category) + '" class="link-underline" style="font-size:.92rem;letter-spacing:0;text-transform:none">' + esc(catName) + '</a></dd></div>' +
          '<div><dt>Availability</dt><dd>' + (unavailable ? 'Currently unavailable' : 'Available to order') + '</dd></div>' +
        '</dl>' +
        '<form class="pdp__buy" id="pdpForm" novalidate>' +
          '<div>' +
            '<div class="pdp__sizehead"><span class="sr-only">Choose size</span><span></span><a class="link-underline" href="size-guide.html">Size Guide</a></div>' +
            Z.ui.sizePicker(product, 'pdp-size') +
            '<p class="field__error" id="pdpError" role="alert" style="margin-top:8px"></p>' +
          '</div>' +
          '<div class="pdp__buyrow">' + Z.ui.qty(1) +
            '<button type="submit" class="btn btn--solid" id="pdpAdd"' + (unavailable ? ' disabled' : '') + '>Add to Bag</button></div>' +
        '</form>' +
        '<div class="delivery-note"><strong>Karachi delivery</strong>Delivery is available within Karachi only. Delivery charges are confirmed by the store on WhatsApp. Prefer to see it first? <a href="store.html">Visit our store in Hyderi</a>.</div>' +
      '</div>' +
    '</div>';

  Z.ui.initQty($('[data-qty]', mount));

  /* ---------- gallery ---------- */
  var current = 0;
  var main = $('#galleryMain'), mainImg = $('#galleryImg');

  function showImage(i) {
    current = (i + product.images.length) % product.images.length;
    mainImg.src = product.images[current].src;
    mainImg.alt = product.images[current].alt;
    $$('.gallery__thumb', mount).forEach(function (t, idx) {
      if (idx === current) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
  }
  mount.addEventListener('click', function (e) {
    var t = e.target.closest('[data-thumb]');
    if (t) showImage(Number(t.getAttribute('data-thumb')));
  });

  // hover zoom (mouse wale devices par)
  var canHover = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (canHover && !Z.reducedMotion) {
    main.addEventListener('mouseenter', function () { main.classList.add('is-zoomed'); });
    main.addEventListener('mouseleave', function () { main.classList.remove('is-zoomed'); });
    main.addEventListener('mousemove', function (e) {
      var r = main.getBoundingClientRect();
      main.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      main.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
  }

  /* ---------- fullscreen lightbox ---------- */
  var box = $('#lightbox'), stage = $('#lightboxStage'), lbImg = $('#lightboxImg'), count = $('#lightboxCount');
  function paintLightbox() {
    lbImg.src = product.images[current].src;
    lbImg.alt = product.images[current].alt;
    count.textContent = (current + 1) + ' / ' + product.images.length;
    stage.classList.remove('is-zoomed');
  }
  function openLightbox(trigger) {
    paintLightbox();
    Z.overlay.open(box, { returnFocus: trigger, focus: '.lightbox__close' });
  }
  main.addEventListener('click', function (e) { openLightbox(e.target.closest('.gallery__expand') || main); });
  $('#galleryExpand').addEventListener('click', function (e) { e.stopPropagation(); openLightbox(e.currentTarget); });
  $('#lightboxPrev').addEventListener('click', function () { showImage(current - 1); paintLightbox(); });
  $('#lightboxNext').addEventListener('click', function () { showImage(current + 1); paintLightbox(); });
  lbImg.addEventListener('click', function () { stage.classList.toggle('is-zoomed'); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('is-open')) return;
    if (e.key === 'ArrowLeft') { showImage(current - 1); paintLightbox(); }
    if (e.key === 'ArrowRight') { showImage(current + 1); paintLightbox(); }
  });

  /* ---------- add to bag (size zaroori) ---------- */
  var form = $('#pdpForm');
  var errBox = $('#pdpError');
  var picker = $('[data-size-picker]', form);

  function tryAdd() {
    var size = Z.ui.selectedSize(form);
    if (!size) {
      errBox.textContent = 'Please select a size before adding to bag.';
      picker.classList.add('has-error');
      picker.scrollIntoView({ behavior: Z.reducedMotion ? 'auto' : 'smooth', block: 'center' });
      var first = $('input[type=radio]', picker); if (first) first.focus({ preventScroll: true });
      return;
    }
    var qty = Z.ui.getQty($('[data-qty]', form));
    var result = Z.cart.add(product.id, size, qty);
    if (result.ok) { errBox.textContent = ''; Z.cart.announceAdded(product, size, qty); }
    else { errBox.textContent = result.message; }
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); tryAdd(); });

  /* mobile sticky bar */
  var sticky = $('#stickyBuy');
  if (sticky) {
    $('[data-sticky-price]', sticky).innerHTML = Z.ui.priceHtml(product);
    $('[data-sticky-add]', sticky).addEventListener('click', tryAdd);
    if (unavailable) $('[data-sticky-add]', sticky).disabled = true;
    var addBtn = $('#pdpAdd');
    if ('IntersectionObserver' in window) {
      // jab asli Add to Bag button screen se bahar ho tab sticky bar dikhao
      new IntersectionObserver(function (entries) {
        sticky.classList.toggle('is-visible', !entries[0].isIntersecting);
      }).observe(addBtn);
    } else { sticky.classList.add('is-visible'); }
  }

  /* ---------- related products ---------- */
  var relBox = $('#relatedGrid');
  if (relBox) {
    var same = Z.products.filter(function (p) { return p.id !== product.id && p.category === product.category; });
    var rest = Z.products.filter(function (p) { return p.id !== product.id && p.category !== product.category; });
    var related = same.concat(rest).slice(0, 4);
    relBox.innerHTML = related.map(function (p, i) { return Z.ui.productCard(p, i); }).join('');
  }
})();
