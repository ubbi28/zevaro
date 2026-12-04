/*
  ZEVARO STUDIO - business settings
  Yahan se hi WhatsApp number, address, maps link, social links wagaira badalne hain.
  Baaki website code ko chhedne ki zaroorat nahi.
*/
window.ZEVARO_CONFIG = {
  brandName: 'ZEVARO STUDIO',
  tagline: 'Elegance, Stitched to Perfection.',

  // Live website ka address. Canonical / sitemap / OG tags tools/build-pages.py se banti hain,
  // isliye URL badalna ho to wahan bhi SITE_URL badalna (README me likha hai).
  siteUrl: 'https://zaryan408.github.io/ZEVARO-STUDIO.PK/',

  currency: { code: 'PKR', symbol: 'Rs.' },

  whatsapp: {
    display: '+92 332 3760314',
    number: '923323760314',            // wa.me ke liye: sirf digits, + ke baghair
    baseUrl: 'https://wa.me/'
  },

  store: {
    name: 'ZEVARO STUDIO',
    addressLines: [
      'Shop No. 23, Near Tehmoria Masjid,',
      'Hyderi Gold Mark, Nazimabad,',
      'Karachi, Pakistan.'
    ],
    fullAddress: 'Shop No. 23, Near Tehmoria Masjid, Hyderi Gold Mark, Nazimabad, Karachi, Pakistan.',

    /*
      Abhi address-based search map use ho raha hai (koi paid API nahi, koi invented coordinates nahi).
      Jab exact Google Maps pin verify ho jaye:
        Google Maps -> shop search -> Share -> Embed a map -> sirf src="..." wala link yahan paste karo.
      Khali ('') chhodoge to address se map banega.
    */
    mapsEmbedUrl: '',
    mapsOpenUrl: '',        // khali = address search link
    directionsUrl: ''       // khali = address directions link
  },

  delivery: {
    coverage: 'Karachi only',
    chargesText: 'To be confirmed by the store',
    note: 'Delivery is available within Karachi only. Delivery charges, payment method and estimated delivery time are confirmed directly by the store on WhatsApp.'
  },

  // Sirf asli account URLs daalna. Khali rakho to koi social icon nahi dikhega.
  social: {
    instagram: '',
    facebook: '',
    tiktok: '',
    youtube: ''
  },

  // Product photos ka format. Abhi demo SVG hain; real photos aayen to 'webp' (ya 'jpg') kar do.
  images: { format: 'svg' },

  maxQuantityPerItem: 10,

  karachiAreas: [
    'Nazimabad', 'North Nazimabad', 'Hyderi', 'Liaquatabad', 'Federal B Area', 'Gulberg', 'Gulshan-e-Iqbal',
    'Gulistan-e-Jauhar', 'North Karachi', 'New Karachi', 'Buffer Zone', 'Orangi Town', 'Saddar', 'Clifton',
    'DHA', 'PECHS', 'Bahadurabad', 'Malir', 'Korangi', 'Landhi', 'Surjani Town', 'Other (write in address)'
  ]
};
