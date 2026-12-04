# Testing report

Tested with Playwright + Google Chrome against a local static server (`python3 -m http.server`), 4 Dec 2026.
Script: 79 checks, **79 passed** in the final run. Yeh jo chala wahi likha hai; jo nahi chala woh neeche "Not tested" me hai.

## Executed and passed
- All 12 pages open; no broken images on any page; every internal link target file exists.
- No horizontal overflow at 320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920 px (home, shop, collections, cart, store, contact, about).
- Shop: category / price / size filters, active chips, clear filters, sort (low-high, high-low), search, empty state, result count, `?new=1`.
- Header search overlay: live results, no-results state, Esc closes and returns focus.
- Quick View: opens from Add to Bag, size validation, quantity, add, closes, toast, bag count.
- Product page: details, size validation, add to bag, different sizes as separate lines, gallery thumbs, fullscreen preview with arrow keys and Esc, invalid / missing id handled.
- Bag: qty +/-, invalid qty -> 1, max 10, subtotal update, persistence across reload and pages, remove, empty state, empty drawer.
- Checkout: required-field validation, bad phone rejected, WhatsApp URL = `https://wa.me/923323760314?text=...` (encoded), message contents verified, bag not cleared, status text does not claim order is placed, no customer data in localStorage.
- Store page: directions URL, map iframe src. Contact form validation.
- Mobile (375px touch): nav drawer, bottom nav, filter drawer + live "Show N pieces", sticky Add to Bag + size validation.
- No console errors / page errors in the final run.
- Visual check (screenshots) of home desktop/mobile, product, cart, shop.

## Not tested / limitations
- **Google Maps iframe content** did not load (sandbox has no internet); only the generated URLs were checked. Map pin accuracy depends on Google's address search.
- **Real WhatsApp** (app / WhatsApp Web) not opened; only the outgoing URL was verified.
- **Lighthouse scores not measured.** Performance/accessibility/SEO/best-practices targets (90/95/95/95) are targets only. Run Lighthouse on the deployed site.
- No automated screen-reader or full WCAG audit. Semantic HTML, labels, focus trap, focus-visible, reduced-motion are implemented.
- Only Chrome tested (no Safari/Firefox/real phones). Low-power mode (`lite-motion`) and `prefers-reduced-motion` are implemented but not exercised.
- **AI photography was not generated** (no image tool used). Site uses clearly labelled demo SVGs; see `IMAGE-PROMPTS.md`.
- 404 base-path script is for GitHub Pages sub-paths; verified present, not run on a real github.io host.
