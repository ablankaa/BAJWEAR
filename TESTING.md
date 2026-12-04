# BAJ WEAR Test Record

## Automated checks

Run these checks before publishing:

```bash
npm run build
npm run test:styling
npm run lint
```

The wardrobe validator also confirms that all 90 catalog entries map to unique, local JPEG files.

Styling tests cover:

- Style and text preference ranking
- Three distinct recommendations with no repeated garments when enough choices exist
- Rain-specific outerwear and footwear selection
- Description- and image-palette-assisted wardrobe matching
- Local image-color classification
- Encoded retailer search URLs

## Browser checks

Exercise the inspiration flow with a JPG, PNG and WebP; try both file-picker and drag-and-drop upload, then confirm the palette, three recommendations, wardrobe matches and missing-item search links. Verify invalid file types and files above 8 MB are rejected. Test occasion/style/weather/temperature changes, save outfits, and confirm existing wardrobe, saved outfit, planner and profile data remains in local storage.

The uploaded image is sampled locally for dominant colors. Garment recognition and aesthetic inference are not automatic; the user supplies garment details and selects an aesthetic. Retailer links are searches, not product listings, and live inventory, price and availability are not asserted by the app.
