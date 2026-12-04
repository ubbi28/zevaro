# ZEVARO STUDIO - luxury women's ready-to-wear website

Static website (HTML + CSS + vanilla JS). Koi backend, database, login, payment gateway ya build step nahi.
Orders WhatsApp par jaate hain (`https://wa.me/923323760314`).

## Folder ka naqsha
- 12 pages: `index, shop, collections, product, cart, about, store, contact, size-guide, delivery, privacy, 404` (.html)
- `assets/js/config.js` - business info (WhatsApp, address, maps, social, image format)
- `assets/js/products.js` - **poora catalog** (products + collections)
- `assets/css/` - `main`, `components`, `animations`, `responsive`
- `assets/logo/` - SVG logo (horizontal / stacked / monogram, 5 colour versions, transparent)
- `assets/icons/` - favicon (SVG + PNG), apple-touch-icon
- `assets/fonts/` - Cormorant Garamond + Jost (self-hosted, OFL license)
- `tools/` - optional generators (page builder, placeholder images)
- `IMAGE-PROMPTS.md` - har image ka AI prompt, `TESTING.md` - test report

## Owner kya badal sakta hai
| Kaam | Kahan |
|---|---|
| WhatsApp number, address, maps link, social links | `assets/js/config.js` |
| Product add / remove / price | `assets/js/products.js` (block copy karo, naya unique `id` do) |
| Product photos | `assets/images/products/zs-001-front / -alt / -detail` naam se rakho, phir `config.js` me `images.format` ko `'webp'` karo |
| Hero / collection / campaign photos | `assets/images/...` me replace, phir page ke `src` ya `tools/build-pages.py` me `HERO_EXT`/`IMG_EXT` |
| Exact Google Maps pin | Google Maps -> Share -> Embed a map -> `src` link `config.js` ke `store.mapsEmbedUrl` me |
| Header/footer/SEO text, website URL | `tools/build-pages.py` (`SITE_URL` wagaira), phir `python3 tools/build-pages.py` |

Header/footer har page me baked hain (SEO aur no-JS ke liye). Inhe badalna ho to `build-pages.py` use karo ya 12 files me edit karo.
WhatsApp number/address `config.js` badalne se links aur order message turant update ho jaate hain, lekin footer ka static text aur structured data ke liye `build-pages.py` dobara chalao.

## GitHub Pages par deploy (existing site ko overwrite nahi karna jab tak approval na ho)
1. Naya repo ya naya branch banao (e.g. `zevaro-redesign`), poora folder wahan upload karo.
2. Settings -> Pages -> Source: us branch ka `/ (root)`.
3. Preview URL par test karo (`https://<user>.github.io/<repo>/`). Sab paths relative hain, subfolder hosting chalti hai.
4. Jab owner approve kare, tab hi purane live repo (`ZEVARO-STUDIO.PK`) me replace karo.
5. `404.html` GitHub Pages par khud kaam karta hai (isme base-path script hai).
6. Local preview: `python3 -m http.server` phir `http://localhost:8000`. (`file://` par bhi pages khulte hain.)

## Owner se confirm karwane wali cheezein
- Brand tagline final? Real collection categories, product names, **prices, sizes, fabrics, availability** (sab sample hain)
- Real product photography (AI photos approve hone tak demo content)
- Delivery charges, payment methods, delivery time, exchange/return policy
- Opening hours (abhi koi nahi likhe)
- Exact Google Maps pin / embed link
- Real social account URLs (abhi koi nahi)
- Size chart (generic reference hai, apne measurements se badlo)
- Website ka final URL / custom domain
- Privacy Policy ko owner/legal advisor se review karwana (yeh sirf simple draft hai)
- Real store photo (agar chahiye)

## Zaroori notes
- Sample data aur demo images clearly label kiye hain. Fake reviews, discounts, stock counters, opening hours nahi hain.
- Bag sirf `localStorage` me hai (id, size, qty). Customer ki details kabhi save nahi hoti.
- WhatsApp khulne ka matlab order confirm hona nahi; website bhi yahi bolti hai.
- Product pages sitemap me nahi hain kyunki abhi sample data hai. Real products aane par `tools/build-pages.py` me unke URLs add karo.
