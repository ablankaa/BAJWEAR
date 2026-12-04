import type { WardrobeCategory, WardrobeItem } from '../types'

export type WeatherCondition = 'Clear' | 'Rainy' | 'Windy' | 'Snowy'

const styleKeywords: Record<string, string[]> = {
  streetwear: ['oversized', 'relaxed', 'hoodie', 'sneaker', 'graphic', 'cargo', 'denim', 'jogger', 'cap', 'streetwear'],
  'old money': ['tailored', 'classic', 'loafers', 'wool', 'cashmere', 'cream', 'navy', 'beige', 'brown', 'pearl', 'button-front'],
  'clean girl': ['minimal', 'white', 'cream', 'beige', 'simple', 'sleek', 'gold', 'cotton', 'clean girl'],
  y2k: ['low-rise', 'cargo', 'mini', 'denim', 'pink', 'silver', 'metallic', 'graphic', 'platform', 'baggy', 'y2k'],
  scandinavian: ['minimal', 'neutral', 'stripe', 'relaxed', 'straight', 'wool', 'cream', 'grey', 'white', 'scandinavian'],
  casual: ['relaxed', 'cotton', 'denim', 'sneaker', 'tee', 'hoodie', 'flat', 'casual'],
  elegant: ['evening', 'satin', 'lace', 'silk', 'pearl', 'heel', 'blazer', 'dress', 'gold', 'tailored', 'elegant'],
  luxury: ['leather', 'cashmere', 'wool', 'silk', 'tailored', 'structured', 'gold', 'satin', 'luxury', 'quiet luxury'],
  'quiet luxury': ['tailored', 'wool', 'silk', 'leather', 'cream', 'beige', 'brown', 'structured'],
  minimalist: ['minimal', 'simple', 'neutral', 'white', 'black', 'clean'],
  'smart casual': ['tailored', 'button-front', 'blazer', 'loafers', 'classic', 'casual'],
  'business chic': ['tailored', 'blazer', 'trouser', 'classic', 'structured'],
  'evening glamour': ['evening', 'satin', 'lace', 'sequin', 'heel', 'dress', 'jewelry'],
  feminine: ['feminine', 'ruffle', 'floral', 'pink', 'dress', 'heel'],
  classic: ['classic', 'tailored', 'neutral', 'loafers', 'trench'],
  sporty: ['sporty', 'athletic', 'sneaker', 'jogger', 'mesh'],
  trendy: ['graphic', 'platform', 'denim', 'bold', 'modern'],
  'parisian chic': ['classic', 'feminine', 'stripe', 'blazer', 'loafers'],
}

const occasionKeywords: Record<string, string[]> = {
  work: ['tailored', 'blazer', 'trouser', 'loafers', 'classic', 'structured'],
  'business meeting': ['tailored', 'blazer', 'trouser', 'loafers', 'classic', 'structured'],
  wedding: ['gown', 'evening', 'satin', 'lace', 'heel', 'pearl', 'dress'],
  dinner: ['evening', 'satin', 'lace', 'heel', 'dress', 'tailored'],
  'romantic date': ['feminine', 'floral', 'pink', 'dress', 'heel', 'satin'],
  party: ['evening', 'satin', 'sequin', 'heel', 'dress', 'bold'],
  beach: ['summer', 'sandals', 'lightweight', 'linen', 'sunglasses', 'relaxed'],
  airport: ['relaxed', 'sneaker', 'jogger', 'cotton', 'comfortable'],
  'city sightseeing': ['sneaker', 'comfortable', 'relaxed', 'denim', 'crossbody'],
}

const dressOccasions = new Set(['Wedding', 'Dinner', 'Formal event', 'Romantic date', 'Party'])
const formalOccasions = new Set(['Work', 'Business meeting', 'Formal event', 'Dinner', 'Romantic date'])
const requestStopWords = new Set(['want', 'with', 'that', 'this', 'something', 'please', 'look', 'wear', 'outfit', 'for', 'and', 'but'])

function hash(value: string) {
  return [...value].reduce((result, char) => (result * 31 + char.charCodeAt(0)) >>> 0, 7)
}

function containsColor(itemText: string, color: string) {
  const colorAliases: Record<string, string[]> = {
    beige: ['khaki', 'tan', 'cream'], cream: ['ivory', 'beige'], white: ['ivory', 'cream'],
    black: ['charcoal'], grey: ['gray', 'charcoal'], gray: ['grey', 'charcoal'],
    blue: ['navy', 'indigo'], navy: ['blue'], pink: ['blush'], brown: ['chocolate', 'cognac'],
    olive: ['green'], burgundy: ['red'], yellow: ['butter yellow', 'champagne'],
  }
  return itemText.includes(color)
    || (colorAliases[color] ?? []).some((alias) => itemText.includes(alias))
}

export function pickItems(
  wardrobe: WardrobeItem[],
  occasion: string,
  style: string,
  temp: number,
  seed = 0,
  request = '',
  weather: WeatherCondition = 'Clear',
  excludedIds: ReadonlySet<string> = new Set(),
  preferredColors: string[] = [],
) {
  const normalize = (value: string) => value.toLowerCase()
  const normalizeStyle = normalize(style).trim()
  const selectedStyleTerms = styleKeywords[normalizeStyle] ?? [normalizeStyle]
  const selectedOccasionTerms = occasionKeywords[normalize(occasion)] ?? []
  const requestTerms = [...new Set(request.toLowerCase().match(/[a-z]{3,}/g) ?? [])]
    .filter((term) => !requestStopWords.has(term))
  const choose = (category: WardrobeCategory, offset = 0, filter?: (item: WardrobeItem) => boolean) => {
    const candidates = wardrobe.filter((item) => item.category === category && item.owned && (!filter || filter(item)))
    if (!candidates.length) return undefined
    const ranked = candidates.map((item) => {
      const itemText = normalize(`${item.name} ${item.color} ${item.material} ${item.fit} ${item.style} ${item.subcategory}`)
      const directStyleMatch = normalize(item.style) === normalizeStyle
      const styleAffinity = selectedStyleTerms.filter((term) => itemText.includes(term)).length
      const requestAffinity = requestTerms.filter((term) => itemText.includes(term)).length
      const occasionMatch = item.occasions.some((value) => normalize(value) === normalize(occasion))
      const occasionAffinity = selectedOccasionTerms.filter((term) => itemText.includes(term)).length
      const colorAffinity = preferredColors.filter((color) => containsColor(itemText, color.toLowerCase())).length
      const temperatureMatch = temp >= item.minTemp && temp <= item.maxTemp
      const textHas = (terms: string[]) => terms.some((term) => itemText.includes(term))
      let weatherAffinity = 0
      if (weather === 'Rainy') {
        if (category === 'Outerwear' && textHas(['coat', 'trench', 'jacket'])) weatherAffinity += 3
        if (category === 'Shoes' && textHas(['boot', 'leather'])) weatherAffinity += 2
      } else if (weather === 'Windy') {
        if (category === 'Outerwear' && textHas(['coat', 'jacket', 'trench'])) weatherAffinity += 3
        if (category === 'Shoes' && textHas(['boot', 'sneaker', 'closed'])) weatherAffinity += 1
      } else if (weather === 'Snowy') {
        if (category === 'Outerwear' && textHas(['coat', 'wool', 'puffer'])) weatherAffinity += 4
        if (category === 'Shoes' && textHas(['boot'])) weatherAffinity += 4
        if (category === 'Knitwear' && textHas(['wool', 'knit', 'sweater'])) weatherAffinity += 3
        if (category === 'Accessories' && textHas(['scarf', 'glove', 'hat'])) weatherAffinity += 3
      }
      let score = (directStyleMatch ? 6 : 0) + styleAffinity * 1.5 + requestAffinity * 2
        + occasionAffinity * 1.5 + (occasionMatch ? 1 : 0) + colorAffinity * 5
        + weatherAffinity + (temperatureMatch ? 2 : -5)
      if (temp > 27 && textHas(['wool', 'knit', 'coat', 'sweater'])) score -= 4
      score += ((hash(item.id) + seed * 97 + offset * 43) % 997) / 997
      return { item, score }
    }).sort((a, b) => b.score - a.score)

    return (ranked.find(({ item }) => !excludedIds.has(item.id)) ?? ranked[0]).item
  }

  const needsDress = dressOccasions.has(occasion)
  const needsWeatherLayer = weather === 'Rainy' || weather === 'Windy' || weather === 'Snowy'
  const items = needsDress
    ? [
      choose('Dresses', 0),
      temp < 17 || needsWeatherLayer ? choose('Outerwear', 1, (item) => temp <= item.maxTemp || weather !== 'Clear') : undefined,
      choose('Shoes', 2),
      choose('Bags', 3),
      choose('Jewelry', 4),
      weather === 'Snowy' ? choose('Accessories', 5, (item) => /scarf|glove|hat|cap|beret/i.test(item.name)) : undefined,
    ]
    : [
      choose('Tops', 0),
      choose('Bottoms', 1),
      temp < 17 || needsWeatherLayer ? choose('Outerwear', 2, (item) => temp <= item.maxTemp || weather !== 'Clear') : undefined,
      temp < 12 || weather === 'Snowy' ? choose('Knitwear', 3) : undefined,
      choose('Shoes', 4),
      occasion === 'Beach' ? undefined : choose('Bags', 5),
      formalOccasions.has(occasion) ? choose('Jewelry', 6) : undefined,
      temp < 5 || weather === 'Snowy'
        ? choose('Accessories', 7, (item) => /scarf|glove|hat|cap|beret/i.test(item.name))
        : temp > 25
          ? choose('Accessories', 7, (item) => /sunglasses|scarf/i.test(item.name))
          : undefined,
    ]
  return items.filter((item): item is WardrobeItem => Boolean(item))
}

export function recommendOutfits(
  wardrobe: WardrobeItem[],
  occasion: string,
  style: string,
  temp: number,
  weather: WeatherCondition,
  request = '',
  preferredColors: string[] = [],
) {
  const usedItems = new Set<string>()
  return Array.from({ length: 3 }, (_, index) => {
    const outfit = pickItems(
      wardrobe, occasion, style, temp, Date.now() + index * 101, request, weather, usedItems, preferredColors,
    )
    outfit.forEach((item) => usedItems.add(item.id))
    return outfit
  })
}

const inspirationCategories: { category: WardrobeCategory; terms: RegExp }[] = [
  { category: 'Tops', terms: /\b(top|blouse|shirt|tee|t-shirt|tank|bodysuit|polo)\b/i },
  { category: 'Bottoms', terms: /\b(trouser|pants|jeans|skirt|shorts|joggers?)\b/i },
  { category: 'Dresses', terms: /\b(dress|gown|jumpsuit)\b/i },
  { category: 'Knitwear', terms: /\b(sweater|cardigan|hoodie|tracksuit|sweatshirt|sweatpants|knitwear|turtleneck|knit)\b/i },
  { category: 'Outerwear', terms: /\b(blazer|coat|jacket|trench|outerwear|bomber|windbreaker)\b/i },
  { category: 'Shoes', terms: /\b(shoes?|sneakers?|trainers?|loafers?|flats?|boots?|heels?|slingbacks?|sandals?)\b/i },
  { category: 'Bags', terms: /\b(bag|handbag|purse|tote|clutch|crossbody|bucket bag|duffle)\b/i },
  { category: 'Jewelry', terms: /\b(jewelry|jewellery|earrings?|necklace|bracelet|rings?|watch)\b/i },
  { category: 'Accessories', terms: /\b(accessories|sunglasses|belt|scarf|hat|cap|gloves?|hair clip|pin)\b/i },
]

const inspirationColors = ['chocolate brown', 'light blue', 'butter yellow', 'olive green', 'soft pink', 'burgundy', 'champagne', 'cream', 'beige', 'black', 'white', 'navy', 'grey', 'gray', 'silver', 'gold', 'red', 'brown', 'pink', 'blue', 'green']
const inspirationStopWords = new Set(['with', 'from', 'this', 'that', 'look', 'wearing', 'wear', 'outfit', 'the', 'and', 'for', 'has', 'have', 'pair', 'piece', 'pieces', 'style'])

export type InspirationMatch = {
  category: WardrobeCategory
  query: string
  best?: WardrobeItem
  alternatives: WardrobeItem[]
  closeMatch: boolean
}

export function matchInspiration(
  description: string,
  wardrobe: WardrobeItem[],
  imageColors: string[] = [],
  style = '',
): { matches: InspirationMatch[]; hasTargets: boolean } {
  const targets = inspirationCategories.flatMap(({ category, terms }) => {
    const match = terms.exec(description)
    if (!match) return []
    const before = description.slice(0, match.index).search(/[,;.!?\n][^,;.!?\n]*$/)
    const start = before < 0 ? 0 : before + 1
    const rest = description.slice(match.index + match[0].length)
    const delimiter = rest.search(/[,;.!?\n]/)
    const end = delimiter < 0 ? description.length : match.index + match[0].length + delimiter
    const segment = description.slice(start, end).trim()
    const lowerSegment = segment.toLowerCase()
    const color = inspirationColors.find((candidate) => lowerSegment.includes(candidate))
    const tokens = lowerSegment.match(/[a-z]{3,}/g)?.filter((token) => !inspirationStopWords.has(token)) ?? []
    return [{ category, color, query: segment || category, tokens }]
  })

  if (!targets.length && imageColors.length) {
    const paletteCategories: WardrobeCategory[] = ['Tops', 'Bottoms', 'Shoes', 'Bags']
    targets.push(...paletteCategories.map((category, index) => {
      const color = imageColors[index % imageColors.length]
      return { category, color, query: `${color} ${category.toLowerCase()}`, tokens: [] as string[] }
    }))
  }

  const selectedStyleTerms = styleKeywords[style.toLowerCase()] ?? (style ? [style.toLowerCase()] : [])
  const matches = targets.map((target): InspirationMatch => {
    const candidates = wardrobe.filter((item) => item.owned && item.category === target.category)
    const colors = target.color ? [target.color] : imageColors
    const ranked = candidates.map((item) => {
      const itemText = `${item.name} ${item.color} ${item.material} ${item.fit} ${item.subcategory} ${item.style}`.toLowerCase()
      const colorMatch = colors.some((color) => containsColor(itemText, color.toLowerCase()))
      const sharedTerms = target.tokens.filter((token) => itemText.includes(token))
      const styleAffinity = selectedStyleTerms.filter((term) => itemText.includes(term)).length
      const score = (colorMatch ? 5 : 0) + sharedTerms.length * 2 + styleAffinity * 1.5
      return { item, score, colorMatch, sharedTerms: sharedTerms.length }
    }).sort((left, right) => right.score - left.score)
    const best = ranked[0]
    const closeMatch = Boolean(best && (best.colorMatch && (best.sharedTerms >= 1 || !target.tokens.length) || best.sharedTerms >= 2))
    return {
      category: target.category,
      query: target.query,
      best: best?.item,
      alternatives: ranked.slice(best && closeMatch ? 1 : 0, best && closeMatch ? 4 : 3).map(({ item }) => item),
      closeMatch,
    }
  })
  return { matches, hasTargets: targets.length > 0 }
}

export function colorNameFromRgb(red: number, green: number, blue: number) {
  const max = Math.max(red, green, blue)
  const min = Math.min(red, green, blue)
  const brightness = (red + green + blue) / 3
  const saturation = max === 0 ? 0 : (max - min) / max

  if (brightness < 45) return 'black'
  if (saturation < 0.18) {
    if (brightness > 210 && red > blue * 1.03) return 'cream'
    if (brightness > 226) return 'white'
    return 'grey'
  }

  const hue = Math.atan2(Math.sqrt(3) * (green - blue), 2 * red - green - blue) * 180 / Math.PI
  const normalizedHue = (hue + 360) % 360
  if (normalizedHue < 15 || normalizedHue >= 345) return brightness < 105 ? 'burgundy' : 'red'
  if (normalizedHue < 40) return brightness < 130 ? 'brown' : saturation < 0.5 ? 'beige' : 'orange'
  if (normalizedHue < 65) return 'yellow'
  if (normalizedHue < 165) return brightness < 135 ? 'olive' : 'green'
  if (normalizedHue < 205) return 'teal'
  if (normalizedHue < 260) return brightness < 100 ? 'navy' : 'blue'
  if (normalizedHue < 300) return 'purple'
  return 'pink'
}

export function dominantColors(samples: Array<[number, number, number]>) {
  const counts = new Map<string, number>()
  for (const [red, green, blue] of samples) {
    const color = colorNameFromRgb(red, green, blue)
    counts.set(color, (counts.get(color) ?? 0) + 1)
  }
  return [...counts.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, 3)
    .map(([color]) => color)
}

export function retailerSearchUrl(retailer: 'Amazon' | 'Nordstrom' | 'Zara' | 'Mytheresa', query: string) {
  const search = encodeURIComponent(query)
  if (retailer === 'Amazon') return `https://www.amazon.com/s?k=${search}`
  if (retailer === 'Zara') return `https://www.zara.com/us/en/search?searchTerm=${search}`
  if (retailer === 'Mytheresa') return `https://www.mytheresa.com/us/en/search?query=${search}`
  return `https://www.nordstrom.com/sr?keyword=${search}`
}
