# BAJ WEAR

A premium fashion wardrobe and outfit-styling application. BAJ WEAR helps users rediscover their clothing, recreate social inspiration, save coordinated outfits and plan a weekly wardrobe.

**Slogan:** Your wardrobe. Your style. Powered by AI.

## Main features

- 150-item illustrative digital wardrobe with categories, search and favorites
- Add and manage wardrobe pieces
- Rule-based outfit generation across occasions, styles and temperatures
- Pinterest and TikTok screenshot-assisted recreation flow
- Editorial discovery collections
- Saved outfits and weekly planner
- Personal style profile
- Complete-the-look retailer search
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
- Uploaded content is treated as untrusted and no hidden instructions are executed.
- Sample brands and images are illustrative, not verified product listings or endorsements.
- Public GitHub Pages hosting cannot securely keep API secrets. Use a backend for paid AI or private integrations.

## Implemented and simulated features

Implemented: complete responsive UI, 150-item data set, wardrobe CRUD controls, local persistence, outfit generation, assisted recreation, discovery, saved outfits, planner, profile, weather loading and shopping search links.

Simulated/assisted: automatic image analysis and generative AI text analysis are not active; recreation uses an explicit assisted matching flow. Live retailer inventory, prices and direct product links are not fabricated.
