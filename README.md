# BAJ WEAR

A premium fashion wardrobe and outfit-styling application. BAJ WEAR helps users rediscover their clothing, recreate social inspiration, save coordinated outfits and plan a weekly wardrobe.

**Slogan:** Your wardrobe. Your style. Thoughtfully styled.

## Main features

- 104-item photographic wardrobe with categories, search and favorites
- Add and manage wardrobe pieces, mark ownership and build a persistent shopping list
- Three distinct outfit recommendations with different core clothing combinations, tuned for occasion, aesthetic, temperature and weather
- Style profiles for Streetwear, Old Money, Clean Girl, Y2K, Scandinavian, Casual, Elegant and Luxury, with optional text preferences
- Inspiration recreation flow with on-device image-palette sampling and garment/style-assisted matching
- Editorial discovery collections
- Saved outfits and weekly planner
- Personal style profile
- Clickable, item-specific retailer search links for garments missing from an inspiration look
- Open-Meteo location weather with an explicit fallback state
- Local persistence for wardrobe, outfits, planner and preferences

## Run locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
npm run preview
```

## GitHub Pages deployment

The Vite base path is `/BAJWEAR/`. Push to `main` to run `.github/workflows/deploy.yml`; enable GitHub Pages with the **GitHub Actions** source in repository settings.

The public URL is:

`https://ablankaa.github.io/BAJWEAR/`

## Weather integration

The home page requests browser geolocation only after the browser prompts for it. It then calls Open-Meteo for current temperature, apparent temperature, humidity, wind and rain. If permission or the request fails, the interface clearly states that live location weather is unavailable.

## AI configuration

The public frontend uses a documented rule-based styling engine and does not require paid services. Genuine generative AI requires a backend so API credentials remain server-side. Configure the optional variables in `.env.example` only in a secure server environment. Never prefix secrets with `VITE_`.

The frontend should validate every AI garment ID against the current in-memory wardrobe before rendering.

## Make webhook

Make automation is not enabled by default because no webhook is configured. A secure backend may receive validated feedback and POST it to `MAKE_WEBHOOK_URL`, then return a success response. Only a unique feedback ID, outfit ID, garment IDs, occasion, style, weather, rating and feedback text should be sent.

## Knowledge base

Recommendation behavior is grounded in the local wardrobe records and the styling rules documented in `src/knowledge/`. The NotebookLM URL in the project specification is not directly connected and is not claimed as an active integration.

## Security limitations

- The application stores only non-secret local demo data in browser storage.
- Uploaded screenshots are limited to 8 MB and checked for supported image MIME types.
- Direct image URLs are fetched by the browser only when the image host allows cross-origin access; social post pages must be downloaded and uploaded as screenshots.
- Uploaded content is treated as untrusted and no hidden instructions are executed.
- The starter wardrobe contains 104 unbranded sample pieces with local Shopify Burst and Unsplash photographs. The sample descriptions are editorial labels, not verified product listings or brand endorsements. Photo source slugs are recorded in `src/data/wardrobe-catalog.json`; Shopify describes its stock photos as free for commercial use at [shopify.com/stock-photos](https://www.shopify.com/stock-photos), and Unsplash's license is available at [unsplash.com/license](https://unsplash.com/license).
- Public GitHub Pages hosting cannot securely keep API secrets. Use a backend for paid AI or private integrations.

## Implemented and simulated features

Implemented: responsive UI, 104 unique local sample photographs, wardrobe controls, local persistence, three outfit recommendations with varied core garments and color/silhouette coordination, occasion/style/temperature/weather matching, description-assisted recreation, local palette sampling for inspiration uploads, discovery, saved outfits, planner, profile, weather loading and retailer search links. Uploads are analyzed on-device for a whole-image color palette; colors are not assigned to specific garments, and garment, cut, proportion, accessory and aesthetic recognition are not automatic. Describe these details and choose the matching aesthetic. The image is not sent to a service.

Retail links are specific searches rather than exact product pages. Inspiration-matched missing items link to Target, Old Navy and Nordstrom search results with the described garment details; the static demo has no live product feed, so product photos, prices and stock status must be confirmed on each retailer site. Sample wardrobe photographs are not retailer listings.

Simulated/assisted: generative AI text analysis, automatic garment recognition and live retailer inventory are not active. The inspiration flow combines locally sampled image colors with the user's garment description and aesthetic selection; no image or API credentials leave the browser.
