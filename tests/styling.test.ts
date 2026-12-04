import assert from 'node:assert/strict'
import test from 'node:test'
import { colorNameFromRgb, dominantColors, matchInspiration, pickItems, recommendOutfits, retailerSearchUrl, shoppingAlternatives } from '../src/data/styling.ts'
import { migrateSavedOutfits, migrateWardrobe } from '../src/data/wardrobe-migration.ts'
import type { WardrobeCategory, WardrobeItem } from '../src/types.ts'

function item(
  id: string,
  category: WardrobeCategory,
  details: Partial<WardrobeItem> = {},
): WardrobeItem {
  return {
    id,
    name: 'Item',
    brand: '',
    category,
    subcategory: '',
    color: 'black',
    material: 'cotton',
    fit: 'regular',
    style: 'Casual',
    occasions: ['Casual day'],
    seasons: ['Spring'],
    minTemp: 0,
    maxTemp: 40,
    image: '',
    owned: true,
    favorite: false,
    ...details,
  }
}

test('outfit selection favors the chosen style and requested garment details', () => {
  const streetwearHoodie = item('streetwear', 'Tops', {
    name: 'Oversized Graphic Hoodie',
    fit: 'oversized',
    style: 'Streetwear',
  })
  const elegantBlouse = item('elegant', 'Tops', {
    name: 'Silk Blouse',
    material: 'silk',
    style: 'Elegant',
  })
  const matches = pickItems([streetwearHoodie, elegantBlouse], 'University', 'Streetwear', 18, 0)
  assert.equal(matches[0], streetwearHoodie)

  const requestedOversized = item('oversized', 'Tops', {
    name: 'Oversized Tee',
    fit: 'oversized',
  })
  const regularTee = item('regular', 'Tops', { name: 'Regular Tee' })
  const requestedMatches = pickItems(
    [requestedOversized, regularTee],
    'Casual day',
    'Casual',
    18,
    0,
    'oversized tee',
  )
  assert.equal(requestedMatches[0], requestedOversized)

  const workLoafers = item('work-loafers', 'Shoes', { name: 'Black leather loafers', occasions: ['Work'] })
  const casualSneakers = item('casual-sneakers', 'Shoes', { name: 'White canvas sneakers' })
  assert.equal(pickItems([workLoafers, casualSneakers], 'Work', 'Casual', 18)[0], workLoafers)
})

test('three recommendations use different owned clothing combinations', () => {
  const wardrobe = (['Tops', 'Bottoms', 'Shoes', 'Bags'] as const).flatMap((category) =>
    [1, 2, 3].map((number) => item(`${category}-${number}`, category, {
      name: `${category} option ${number}`,
      style: 'Casual',
    })),
  )

  const outfits = recommendOutfits(wardrobe, 'Casual day', 'Casual', 18, 'Clear')
  assert.equal(outfits.length, 3)
  assert.ok(outfits.every((outfit) => outfit.length === 4))
  for (let left = 0; left < outfits.length; left += 1) {
    for (let right = left + 1; right < outfits.length; right += 1) {
      assert.equal(outfits[left].some((piece) => outfits[right].some((other) => other.id === piece.id)), false)
    }
  }
})

test('weather conditions promote practical layers and footwear', () => {
  const casualTop = item('top', 'Tops', { name: 'Cotton tee' })
  const trousers = item('bottoms', 'Bottoms', { name: 'Relaxed trousers' })
  const lightJacket = item('jacket', 'Outerwear', { name: 'Light rain jacket', maxTemp: 35 })
  const blazer = item('blazer', 'Outerwear', { name: 'Tailored blazer', maxTemp: 35 })
  const boots = item('boots', 'Shoes', { name: 'Leather ankle boots' })
  const sneakers = item('sneakers', 'Shoes', { name: 'Canvas sneakers' })
  const wardrobe = [casualTop, trousers, lightJacket, blazer, boots, sneakers]

  const rainy = pickItems(wardrobe, 'Casual day', 'Casual', 18, 1, '', 'Rainy')
  assert.ok(rainy.includes(lightJacket))
  assert.ok(rainy.includes(boots))
})

test('inspiration matching ranks owned close matches and flags missing details', () => {
  const hoodie = item('hoodie', 'Knitwear', {
    name: 'Oversized Hoodie',
    color: 'black',
    fit: 'oversized',
  })
  const jeans = item('jeans', 'Bottoms', {
    name: 'Baggy Jeans',
    color: 'blue',
    fit: 'baggy',
  })
  const unownedHoodie = item('not-owned', 'Knitwear', {
    name: 'Oversized Black Hoodie',
    color: 'black',
    fit: 'oversized',
    owned: false,
  })
  const result = matchInspiration('oversized black hoodie, blue baggy jeans', [
    hoodie,
    jeans,
    unownedHoodie,
  ])
  assert.equal(result.hasTargets, true)
  assert.equal(result.matches.length, 2)
  const hoodieMatch = result.matches.find((match) => match.category === 'Knitwear')
  const jeansMatch = result.matches.find((match) => match.category === 'Bottoms')
  assert.equal(hoodieMatch?.best, hoodie)
  assert.equal(hoodieMatch?.closeMatch, true)
  assert.notEqual(hoodieMatch?.best, unownedHoodie)
  assert.equal(jeansMatch?.best, jeans)
  assert.equal(jeansMatch?.closeMatch, true)

  const mismatch = matchInspiration('red silk blouse', [
    item('cotton-top', 'Tops', { name: 'Cotton Shirt', color: 'beige' }),
  ])
  assert.equal(mismatch.matches[0].closeMatch, false)
  assert.equal(matchInspiration('just a look', []).hasTargets, false)
})

test('inspiration matching separates multiple garments and same-category pieces', () => {
  const tank = item('white-tank', 'Tops', {
    name: 'White fitted cotton tank top',
    color: 'White',
    material: 'cotton',
    fit: 'fitted sleeveless',
  })
  const tee = item('black-tee', 'Tops', {
    name: 'Black cotton crew-neck tee',
    color: 'Black',
    material: 'cotton',
  })
  const jeans = item('blue-jeans', 'Bottoms', {
    name: 'Blue straight-leg jeans',
    color: 'Blue',
    fit: 'straight-leg',
  })
  const result = matchInspiration('A white tank top and a black cotton tee with straight-leg jeans.', [
    tank,
    tee,
    jeans,
  ])

  assert.deepEqual(result.matches.map((match) => match.category), ['Tops', 'Tops', 'Bottoms'])
  assert.deepEqual(result.matches.map((match) => match.query), [
    'white tank top',
    'black cotton tee',
    'straight-leg jeans',
  ])
  assert.deepEqual(result.matches.map((match) => match.best), [tank, tee, jeans])
  assert.ok(result.matches.every((match) => match.closeMatch))
})

test('inspiration matching does not offer unrelated same-category alternatives', () => {
  const cottonBlouse = item('cotton-blouse', 'Tops', {
    name: 'Red cotton blouse',
    color: 'Red',
    material: 'cotton',
  })
  const match = matchInspiration('red silk blouse', [cottonBlouse]).matches[0]

  assert.equal(match.closeMatch, false)
  assert.deepEqual(match.alternatives, [])
})

test('inspiration color matching recognizes light-blue descriptions against blue pieces', () => {
  const blueShirt = item('blue-shirt', 'Tops', {
    name: 'Blue cotton button-front shirt',
    color: 'Blue',
    material: 'cotton',
  })
  const match = matchInspiration('light blue cotton shirt', [blueShirt]).matches[0]

  assert.equal(match.best, blueShirt)
  assert.equal(match.closeMatch, true)
})

test('image palettes guide matching and color extraction works locally', () => {
  const blackTop = item('black-top', 'Tops', { name: 'Black relaxed tee', color: 'Black' })
  const blueJeans = item('blue-jeans', 'Bottoms', { name: 'Blue straight jeans', color: 'Blue' })
  const beigeShoes = item('beige-shoes', 'Shoes', { name: 'Beige trainers', color: 'Beige' })
  const blackBag = item('black-bag', 'Bags', { name: 'Black tote', color: 'Black' })
  const result = matchInspiration('', [blackTop, blueJeans, beigeShoes, blackBag], ['black', 'blue', 'beige'])

  assert.equal(result.matches.length, 4)
  assert.deepEqual(result.matches.map((match) => match.best), [blackTop, blueJeans, beigeShoes, blackBag])
  assert.ok(result.matches.every((match) => match.closeMatch))
  assert.equal(colorNameFromRgb(12, 12, 12), 'black')
  assert.equal(colorNameFromRgb(250, 250, 250), 'white')
  assert.deepEqual(dominantColors([[0, 0, 0], [1, 1, 1], [255, 255, 255]]), ['black', 'white'])

  const paletteTop = item('palette-top', 'Tops', { name: 'Black cotton tee', color: 'Black' })
  const nonPaletteTop = item('non-palette-top', 'Tops', { name: 'White cotton tee', color: 'White' })
  assert.equal(pickItems([paletteTop, nonPaletteTop], 'Casual day', 'Casual', 18, 0, '', 'Clear', new Set(), ['black'])[0], paletteTop)
})

test('wardrobe updates retain personal pieces, favorites and saved outfit references', () => {
  const blackTop = item('tops-1', 'Tops', { name: 'Black relaxed tee', color: 'Black' })
  const whiteTop = item('tops-2', 'Tops', { name: 'White cotton tee', color: 'White' })
  const previousFavorite = item('tops-101', 'Tops', {
    name: 'Old black sweater',
    color: 'Black',
    favorite: true,
    lastWorn: '2025-01-15',
  })
  const personalBag = item('custom-bag', 'Bags', { name: 'My vintage bag', favorite: true })
  const migratedWardrobe = migrateWardrobe([previousFavorite, personalBag], [blackTop, whiteTop])
  const migratedOutfits = migrateSavedOutfits([{
    id: 'saved-1',
    title: 'Saved favorites',
    occasion: 'Casual day',
    style: 'Casual',
    itemIds: [previousFavorite.id],
    explanation: '',
    weather: '',
    createdAt: '2025-01-15',
  }], migratedWardrobe, [previousFavorite, personalBag])

  assert.equal(migratedWardrobe.find((piece) => piece.id === blackTop.id)?.favorite, true)
  assert.equal(migratedWardrobe.find((piece) => piece.id === blackTop.id)?.lastWorn, '2025-01-15')
  assert.equal(migratedWardrobe.find((piece) => piece.id === personalBag.id), personalBag)
  assert.deepEqual(migratedOutfits[0].itemIds, [blackTop.id])
})

test('wardrobe migration preserves explicit ownership and defaults new catalog items to owned', () => {
  const updatedTop = item('tops-1', 'Tops', { name: 'White tee', owned: true })
  const newlyAddedBottom = item('bottoms-12', 'Bottoms', { name: 'Straight jeans', owned: true })
  const migrated = migrateWardrobe(
    [item('tops-1', 'Tops', { name: 'White tee', owned: false })],
    [updatedTop, newlyAddedBottom],
  )

  assert.equal(migrated.find((piece) => piece.id === 'tops-1')?.owned, false)
  assert.equal(migrated.find((piece) => piece.id === 'bottoms-12')?.owned, true)
})

test('retailer searches use encoded queries and the correct retailer routes', () => {
  assert.equal(
    retailerSearchUrl('Amazon', 'oversized hoodie & jeans'),
    'https://www.amazon.com/s?k=oversized%20hoodie%20%26%20jeans',
  )
  assert.equal(
    retailerSearchUrl('Nordstrom', 'silk blouse'),
    'https://www.nordstrom.com/sr?keyword=silk%20blouse',
  )
  assert.equal(
    retailerSearchUrl('Zara', 'wide leg trousers'),
    'https://www.zara.com/us/en/search?searchTerm=wide%20leg%20trousers',
  )
  assert.equal(
    retailerSearchUrl('Mytheresa', 'leather bag'),
    'https://www.mytheresa.com/us/en/search?query=leather%20bag',
  )
  assert.equal(
    retailerSearchUrl('Target', 'ivory linen relaxed-fit blazer'),
    'https://www.target.com/s?searchTerm=ivory%20linen%20relaxed-fit%20blazer',
  )
  assert.equal(
    retailerSearchUrl('Old Navy', 'ivory linen relaxed-fit blazer'),
    'https://oldnavy.gap.com/browse/search.do?searchText=ivory%20linen%20relaxed-fit%20blazer',
  )
  const shoppingLinks = shoppingAlternatives('ivory linen relaxed-fit blazer')
  assert.deepEqual(shoppingLinks.map(({ retailer, priceTier }) => [retailer, priceTier]), [
    ['Target', 'Affordable'],
    ['Old Navy', 'Mid-range'],
    ['Nordstrom', 'Premium'],
  ])
  assert.ok(shoppingLinks.every(({ url }) => url.includes(encodeURIComponent('ivory linen relaxed-fit blazer'))))
})
