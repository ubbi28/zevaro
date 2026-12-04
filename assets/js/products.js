/*
  ZEVARO STUDIO - product data (poora catalog yahin hai)

  SAB SAMPLE DATA HAI: naam, prices, sizes, fabrics aur availability owner ne confirm nahi kiye.
  Owner ke liye:
    - Naya product: neeche kisi product ka block copy karo aur naya unique id/sku do.
    - Product hatana: uska block delete kar do.
    - Price badalna: price: ...  (PKR, sirf number)
    - Photos badalna: assets/images/products/ me zs-001-front / -alt / -detail naam se files rakho
      aur config.js me images.format badal do. Ya neeche images: [...] me seedha path likho.
    - originalPrice sirf tab likho jab asli sale ho (varna null).
*/
window.ZEVARO_CATEGORIES = [
  {
    id: 'everyday-elegance',
    name: 'Everyday Elegance',
    blurb: 'Easy, graceful ready-to-wear for every day.',
    image: 'assets/images/collections/everyday-elegance.svg'
  },
  {
    id: 'embroidered-collection',
    name: 'Embroidered Collection',
    blurb: 'Refined embroidery on beautifully stitched suits.',
    image: 'assets/images/collections/embroidered-collection.svg'
  },
  {
    id: 'luxury-pret',
    name: 'Luxury Pret',
    blurb: 'Considered silhouettes with a polished finish.',
    image: 'assets/images/collections/luxury-pret.svg'
  },
  {
    id: 'festive-collection',
    name: 'Festive Collection',
    blurb: 'Statement pieces for celebrations and gatherings.',
    image: 'assets/images/collections/festive-collection.svg'
  }
];

(function buildProducts() {
  var ext = (window.ZEVARO_CONFIG && window.ZEVARO_CONFIG.images.format) || 'svg';

  function gallery(sku, name) {
    var base = 'assets/images/products/' + sku.toLowerCase();
    return [
      { src: base + '-front.' + ext, alt: name + ' - front view' },
      { src: base + '-alt.' + ext, alt: name + ' - alternate angle' },
      { src: base + '-detail.' + ext, alt: name + ' - embroidery and fabric close-up' }
    ];
  }

  function make(p) {
    p.sku = p.id;
    p.images = p.images || gallery(p.id, p.name);
    p.originalPrice = p.originalPrice || null;
    p.availability = p.availability || 'available';   // 'available' ya 'unavailable'
    p.isSample = true;
    return p;
  }

  var ALL = ['XS', 'S', 'M', 'L', 'XL'];

  window.ZEVARO_PRODUCTS = [
    make({
      id: 'ZS-001', name: 'Emerald Embroidered Suit', category: 'embroidered-collection', price: 12500,
      description: 'A deep emerald three-piece with fine tonal embroidery at the neckline and hem, finished with a soft ivory dupatta.',
      fabric: 'Embroidered cotton net, chiffon dupatta', pieces: 3, pieceDetails: 'Shirt, trouser, dupatta',
      sizes: ALL, featured: true, newArrival: true, addedOn: '2026-11-28'
    }),
    make({
      id: 'ZS-002', name: 'Ivory Luxury Pret', category: 'luxury-pret', price: 9800,
      description: 'A clean ivory two-piece with a tailored line and subtle woven texture. Easy to dress up or keep simple.',
      fabric: 'Jacquard', pieces: 2, pieceDetails: 'Shirt, trouser',
      sizes: ['S', 'M', 'L', 'XL'], featured: true, newArrival: true, addedOn: '2026-11-27'
    }),
    make({
      id: 'ZS-003', name: 'Sage Everyday Lawn', category: 'everyday-elegance', price: 4500,
      description: 'A calm sage two-piece cut for comfort. Light, breathable and easy to wear all day.',
      fabric: 'Premium lawn', pieces: 2, pieceDetails: 'Shirt, trouser',
      sizes: ALL, featured: false, newArrival: false, addedOn: '2026-10-20'
    }),
    make({
      id: 'ZS-004', name: 'Blush Chikankari Set', category: 'embroidered-collection', price: 8900,
      description: 'Soft blush tones with delicate chikankari-style embroidery and a flowing ivory dupatta.',
      fabric: 'Cotton lawn, embroidered', pieces: 3, pieceDetails: 'Shirt, trouser, dupatta',
      sizes: ['XS', 'S', 'M', 'L'], featured: false, newArrival: true, addedOn: '2026-11-26'
    }),
    make({
      id: 'ZS-005', name: 'Midnight Organza Festive', category: 'festive-collection', price: 15500,
      description: 'A deep midnight three-piece with a sheer organza finish, made for evenings and celebrations.',
      fabric: 'Organza', pieces: 3, pieceDetails: 'Shirt, trouser, dupatta',
      sizes: ['S', 'M', 'L'], featured: true, newArrival: true, addedOn: '2026-11-25'
    }),
    make({
      id: 'ZS-006', name: 'Sand Block-Print Co-ord', category: 'everyday-elegance', price: 5200,
      description: 'Warm sand tones with a quiet block-print feel. A relaxed two-piece for daytime.',
      fabric: 'Cambric', pieces: 2, pieceDetails: 'Shirt, trouser',
      sizes: ALL, featured: false, newArrival: false, addedOn: '2026-10-12'
    }),
    make({
      id: 'ZS-007', name: 'Mehndi Green Festive Suit', category: 'festive-collection', price: 13800,
      description: 'A rich mehndi green three-piece with a golden dupatta, ideal for festive gatherings.',
      fabric: 'Raw silk', pieces: 3, pieceDetails: 'Shirt, trouser, dupatta',
      sizes: ['S', 'M', 'L', 'XL'], featured: true, newArrival: false, addedOn: '2026-11-02'
    }),
    make({
      id: 'ZS-008', name: 'Pearl Jacquard Pret', category: 'luxury-pret', price: 10500,
      description: 'Pearl-toned jacquard with a refined, minimal silhouette. Quietly elegant.',
      fabric: 'Jacquard', pieces: 2, pieceDetails: 'Shirt, trouser',
      sizes: ALL, featured: false, newArrival: true, addedOn: '2026-11-24'
    }),
    make({
      id: 'ZS-009', name: 'Terracotta Cotton Everyday', category: 'everyday-elegance', price: 3900,
      description: 'Earthy terracotta in a soft cotton. Simple, comfortable and easy to style.',
      fabric: 'Cotton', pieces: 2, pieceDetails: 'Shirt, trouser',
      sizes: ALL, featured: false, newArrival: false, addedOn: '2026-10-05'
    }),
    make({
      id: 'ZS-010', name: 'Lilac Embroidered Lawn', category: 'embroidered-collection', price: 7800,
      description: 'Dusty lilac lawn with neat embroidery details and a soft ivory dupatta.',
      fabric: 'Embroidered lawn', pieces: 3, pieceDetails: 'Shirt, trouser, dupatta',
      sizes: ['XS', 'S', 'M', 'L', 'XL'], featured: true, newArrival: false, addedOn: '2026-10-30'
    }),
    make({
      id: 'ZS-011', name: 'Gold Zari Raw Silk', category: 'festive-collection', price: 16900,
      description: 'Muted gold raw silk with zari-inspired detailing and a deep emerald dupatta.',
      fabric: 'Raw silk', pieces: 3, pieceDetails: 'Shirt, trouser, dupatta',
      sizes: ['S', 'M', 'L'], featured: true, newArrival: true, addedOn: '2026-11-29'
    }),
    make({
      id: 'ZS-012', name: 'Powder Blue Luxury Pret', category: 'luxury-pret', price: 8400,
      description: 'Soft powder blue with a smooth drape and a clean, modern cut.',
      fabric: 'Cotton satin', pieces: 2, pieceDetails: 'Shirt, trouser',
      sizes: ['XS', 'S', 'M', 'L'], featured: false, newArrival: true, addedOn: '2026-11-23'
    }),
    make({
      id: 'ZS-013', name: 'Mocha Everyday Cambric', category: 'everyday-elegance', price: 4200,
      description: 'A warm mocha two-piece in easy cambric. A dependable everyday staple.',
      fabric: 'Cambric', pieces: 2, pieceDetails: 'Shirt, trouser',
      sizes: ALL, featured: false, newArrival: false, addedOn: '2026-09-28'
    }),
    make({
      id: 'ZS-014', name: 'Maroon Embroidered Chiffon', category: 'embroidered-collection', price: 11200,
      description: 'Deep maroon with embroidered detailing and a golden chiffon dupatta.',
      fabric: 'Embroidered chiffon', pieces: 3, pieceDetails: 'Shirt, trouser, dupatta',
      sizes: ['S', 'M', 'L', 'XL'], featured: false, newArrival: false, addedOn: '2026-11-10'
    })
  ];
})();
