import assert from 'node:assert/strict'
import test from 'node:test'
import { colorNameFromRgb, dominantColors, inspirationShoppingQuery, matchInspiration, pickItems, recommendOutfits, retailerSearchUrl, shoppingAlternatives, wardrobeShoppingQuery } from '../src/data/styling.ts'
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

test('outfit selection favors balanced silhouettes and harmonious colors', () => {
  const fittedTop = item('fitted-top', 'Tops', {
    name: 'Fitted green cotton top',
    color: 'Green',
    fit: 'fitted',
  })
  const wideLeg = item('wide-leg', 'Bottoms', {
    name: 'Cream wide-leg trousers',
    color: 'Cream',
    fit: 'wide-leg',
  })
  const clashingBottom = item('red-bottom', 'Bottoms', {
    name: 'Bright red skinny trousers',
    color: 'Red',
    fit: 'skinny',
  })

  const outfit = pickItems([fittedTop, wideLeg, clashingBottom], 'Casual day', 'Trendy', 18, 1)
  assert.ok(outfit.includes(wideLeg))
  assert.ok(!outfit.includes(clashingBottom))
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

  const beachShorts = item('beach-shorts', 'Bottoms', { name: 'Light linen shorts', material: 'linen' })
  const beachJeans = item('beach-jeans', 'Bottoms', { name: 'Dark denim jeans', material: 'denim' })
  const sandals = item('sandals', 'Shoes', { name: 'Leather flat sandals', material: 'leather' })
  const closedShoes = item('closed-shoes', 'Shoes', { name: 'Leather ankle boots', material: 'leather' })
  const beachLook = pickItems([beachShorts, beachJeans, sandals, closedShoes], 'Beach', 'Casual', 30)
  assert.ok(beachLook.includes(beachShorts))
  assert.ok(beachLook.includes(sandals))

  const warmBlouse = item('silk-blouse', 'Tops', { name: 'Silk button-front blouse', material: 'silk', occasions: ['Work'] })
  const casualTee = item('graphic-tee', 'Tops', { name: 'Graphic cotton tee', occasions: ['Work'] })
  const tailoredTrousers = item('tailored-trousers', 'Bottoms', { name: 'Tailored wool trousers', material: 'wool', occasions: ['Work'] })
  const workJeans = item('work-jeans', 'Bottoms', { name: 'Blue denim jeans', material: 'denim', occasions: ['Work'] })
  const loafers = item('work-loafers', 'Shoes', { name: 'Black leather loafers', material: 'leather', occasions: ['Work'] })
  const casualTrainers = item('work-trainers', 'Shoes', { name: 'White canvas sneakers', material: 'canvas', occasions: ['Work'] })
  const workLook = pickItems(
    [warmBlouse, casualTee, tailoredTrousers, workJeans, loafers, casualTrainers],
    'Business meeting',
    'Business chic',
    18,
  )
  assert.ok(workLook.includes(warmBlouse))
  assert.ok(workLook.includes(tailoredTrousers))
  assert.ok(workLook.includes(loafers))

  const winterDress = item('winter-dress', 'Dresses', { name: 'Black velvet evening dress', style: 'Evening Glamour' })
  const winterCoat = item('winter-coat', 'Outerwear', { name: 'Long wool winter coat', material: 'wool' })
  const winterKnit = item('winter-knit', 'Knitwear', { name: 'Cream wool sweater', material: 'wool' })
  const snowBoots = item('snow-boots', 'Shoes', { name: 'Black leather snow boots', material: 'leather' })
  const eveningHeels = item('evening-heels', 'Shoes', { name: 'Ivory pointed heels', style: 'Evening Glamour' })
  const warmScarf = item('warm-scarf', 'Accessories', { name: 'Cream wool scarf', material: 'wool' })
  const winterLook = pickItems(
    [winterDress, winterCoat, winterKnit, snowBoots, eveningHeels, warmScarf],
    'Dinner',
    'Evening glamour',
    2,
    1,
    '',
    'Snowy',
  )
  assert.ok(winterLook.includes(winterCoat))
  assert.ok(winterLook.includes(winterKnit))
  assert.ok(winterLook.includes(snowBoots))
  assert.ok(winterLook.includes(warmScarf))
  assert.ok(!winterLook.includes(eveningHeels))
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

test('inspiration parser keeps garment details with the correct item and ignores top-handle bags as tops', () => {
  const result = matchInspiration(
    'An oversized black blazer over a white fitted tee with wide-leg cream trousers and brown top-handle bag',
    [],
  )

  assert.deepEqual(result.matches.map(({ category, query }) => [category, query]), [
    ['Outerwear', 'oversized black blazer'],
    ['Tops', 'white fitted tee'],
    ['Bottoms', 'wide-leg cream trousers'],
    ['Bags', 'brown top-handle bag'],
  ])

  const trimDetail = matchInspiration('White blouse with lace trim and black jeans', []).matches
  assert.deepEqual(trimDetail.map(({ query }) => query), ['White blouse with lace trim', 'black jeans'])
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

test('color matching does not treat the end of tailored as the color red', () => {
  const blueBlazer = item('blue-blazer', 'Outerwear', {
    name: 'Tailored blue blazer',
    color: 'Blue',
    fit: 'tailored',
  })
  const match = matchInspiration('tailored blazer', [blueBlazer], ['red']).matches[0]

  assert.equal(match.best, blueBlazer)
  assert.equal(match.closeMatch, false)
  assert.equal(inspirationShoppingQuery(match, 'Elegant'), 'elegant tailored blazer')
})

test('image palettes guide outfits while explicit garment colors guide specific shopping queries', () => {
  const blackTop = item('black-top', 'Tops', { name: 'Black relaxed tee', color: 'Black' })
  const blueJeans = item('blue-jeans', 'Bottoms', { name: 'Blue straight jeans', color: 'Blue' })
  const beigeShoes = item('beige-shoes', 'Shoes', { name: 'Beige trainers', color: 'Beige' })
  const blackBag = item('black-bag', 'Bags', { name: 'Black tote', color: 'Black' })
  assert.deepEqual(matchInspiration('', [blackTop, blueJeans, beigeShoes, blackBag], ['black', 'blue', 'beige']), {
    matches: [],
    hasTargets: false,
  })
  assert.equal(colorNameFromRgb(12, 12, 12), 'black')
  assert.equal(colorNameFromRgb(250, 250, 250), 'white')
  assert.deepEqual(dominantColors([[0, 0, 0], [1, 1, 1], [255, 255, 255]]), ['black', 'white'])

  const blackBlazer = item('black-blazer', 'Outerwear', {
    name: 'Black tailored silk blazer',
    color: 'Black',
    material: 'silk',
    fit: 'tailored',
  })
  const creamBlazer = item('cream-blazer', 'Outerwear', {
    name: 'Cream tailored silk blazer',
    color: 'Cream',
    material: 'silk',
    fit: 'tailored',
  })
  const darkPhotoColors = dominantColors([[12, 12, 12], [20, 20, 20]])
  const lightPhotoColors = dominantColors([[240, 230, 215], [245, 236, 220]])
  const darkPhoto = matchInspiration('black tailored silk blazer', [blackBlazer, creamBlazer], darkPhotoColors, 'Elegant').matches[0]
  const lightPhoto = matchInspiration('cream tailored silk blazer', [blackBlazer, creamBlazer], lightPhotoColors, 'Elegant').matches[0]
  const darkQuery = inspirationShoppingQuery(darkPhoto, 'Elegant')
  const lightQuery = inspirationShoppingQuery(lightPhoto, 'Elegant')
  assert.equal(darkPhoto.best, blackBlazer)
  assert.equal(lightPhoto.best, creamBlazer)
  assert.equal(darkQuery, 'elegant black tailored silk blazer')
  assert.equal(lightQuery, 'elegant cream tailored silk blazer')
  assert.notEqual(shoppingAlternatives(darkQuery)[0].url, shoppingAlternatives(lightQuery)[0].url)
  assert.equal(
    inspirationShoppingQuery(matchInspiration('tailored silk blazer', [blackBlazer, creamBlazer], darkPhotoColors, 'Elegant').matches[0], 'Elegant'),
    'elegant tailored silk blazer',
  )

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

test('shopping search queries change with each unowned item and retain its details', () => {
  const jacket = item('needed-jacket', 'Outerwear', {
    name: 'Cropped leather jacket',
    color: 'Red',
    material: 'Leather',
    fit: 'Cropped',
    style: 'Streetwear',
    owned: false,
  })
  const trousers = item('needed-trousers', 'Bottoms', {
    name: 'Wide-leg trousers',
    color: 'Cream',
    material: 'Linen',
    fit: 'High-rise wide-leg',
    style: 'Elegant',
    owned: false,
  })
  const jacketQuery = wardrobeShoppingQuery(jacket)
  const trousersQuery = wardrobeShoppingQuery(trousers)
  const jacketLinks = shoppingAlternatives(jacketQuery)
  const trousersLinks = shoppingAlternatives(trousersQuery)

  assert.equal(jacketQuery, 'red leather cropped streetwear jacket')
  assert.equal(trousersQuery, 'cream linen high-rise wide-leg elegant trousers')
  assert.deepEqual(jacketLinks.map(({ retailer }) => retailer), ['Target', 'Old Navy', 'Nordstrom'])
  assert.deepEqual(trousersLinks.map(({ retailer }) => retailer), ['Target', 'Old Navy', 'Nordstrom'])
  assert.notDeepEqual(jacketLinks.map(({ url }) => url), trousersLinks.map(({ url }) => url))
  assert.ok(jacketLinks.every(({ url }) => url.includes(encodeURIComponent(jacketQuery))))
  assert.ok(trousersLinks.every(({ url }) => url.includes(encodeURIComponent(trousersQuery))))

  const missingBoot = matchInspiration('a pair of black leather boots', [], [], 'Streetwear').matches[0]
  assert.equal(inspirationShoppingQuery(missingBoot, 'Streetwear'), 'streetwear black leather boots')
})

test('inspiration shopping links change for different missing garments and colors', () => {
  const jacket = matchInspiration('cropped red leather moto jacket', [], [], 'Streetwear').matches[0]
  const trousers = matchInspiration('cream linen wide-leg trousers', [], [], 'Elegant').matches[0]
  const jacketQuery = inspirationShoppingQuery(jacket, 'Streetwear')
  const trousersQuery = inspirationShoppingQuery(trousers, 'Elegant')

  assert.equal(jacketQuery, 'streetwear cropped red leather moto jacket')
  assert.equal(trousersQuery, 'elegant cream linen wide-leg trousers')
  assert.notDeepEqual(
    shoppingAlternatives(jacketQuery).map(({ url }) => url),
    shoppingAlternatives(trousersQuery).map(({ url }) => url),
  )
})
