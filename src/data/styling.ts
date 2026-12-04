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
  trendy: ['modern', 'contemporary', 'relaxed', 'wide-leg', 'cropped', 'structured', 'statement', 'platform', 'cargo', 'denim'],
  'surprise me': ['modern', 'relaxed', 'classic', 'statement', 'streetwear', 'minimal'],
  'parisian chic': ['classic', 'feminine', 'stripe', 'blazer', 'loafers'],
}

const occasionKeywords: Record<string, string[]> = {
  'casual day': ['relaxed', 'cotton', 'denim', 'sneaker', 'comfortable'],
  university: ['comfortable', 'denim', 'sneaker', 'backpack', 'relaxed'],
  shopping: ['comfortable', 'sneaker', 'crossbody', 'relaxed', 'denim'],
  weekend: ['relaxed', 'cotton', 'denim', 'sneaker', 'comfortable'],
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
const formalOccasions = new Set(['Work', 'Business meeting', 'Formal event', 'Wedding', 'Dinner', 'Romantic date'])
const requestStopWords = new Set(['want', 'with', 'that', 'this', 'something', 'please', 'look', 'wear', 'outfit', 'for', 'and', 'but'])
const neutralColors = new Set(['black', 'white', 'cream', 'ivory', 'beige', 'khaki', 'tan', 'brown', 'grey', 'gray', 'navy'])
const colorVocabulary = ['light blue', 'powder blue', 'olive green', 'burgundy', 'chocolate brown', 'black', 'white', 'cream', 'ivory', 'beige', 'khaki', 'tan', 'brown', 'grey', 'gray', 'navy', 'blue', 'red', 'pink', 'green', 'olive', 'yellow', 'orange', 'purple', 'silver', 'gold']
const harmoniousColorPairs = new Set(['blue:brown', 'blue:orange', 'blue:red', 'brown:green', 'burgundy:navy', 'cream:olive', 'green:pink', 'navy:red', 'pink:red', 'purple:yellow'])
const coreOutfitCategories = new Set<WardrobeCategory>(['Tops', 'Bottoms', 'Dresses'])

function hash(value: string) {
  return [...value].reduce((result, char) => (result * 31 + char.charCodeAt(0)) >>> 0, 7)
}

function containsColor(itemText: string, color: string) {
  const colorAliases: Record<string, string[]> = {
    beige: ['khaki', 'tan', 'cream'], cream: ['ivory', 'beige'], white: ['ivory', 'cream'],
    black: ['charcoal'], grey: ['gray', 'charcoal'], gray: ['grey', 'charcoal'],
    blue: ['navy', 'indigo', 'light blue', 'powder blue'], 'light blue': ['blue', 'powder blue', 'sky blue'],
    'powder blue': ['light blue', 'blue'], navy: ['blue'], pink: ['blush'], 'soft pink': ['pink', 'blush'],
    brown: ['chocolate', 'cognac'], 'chocolate brown': ['brown', 'cognac'],
    olive: ['green'], 'olive green': ['olive', 'green'], burgundy: ['red'],
    yellow: ['butter yellow', 'champagne'], champagne: ['cream', 'beige', 'gold'],
    'off-white': ['white', 'ivory', 'cream'], charcoal: ['black', 'grey'], camel: ['tan', 'beige', 'brown'],
    taupe: ['beige', 'brown'], teal: ['blue', 'green'], rust: ['orange', 'brown'],
  }
  const normalizedText = ` ${itemText.toLowerCase().replace(/[^a-z]+/g, ' ').trim()} `
  const includesColor = (candidate: string) => {
    const normalizedColor = candidate.toLowerCase().replace(/[^a-z]+/g, ' ').trim()
    return normalizedText.includes(` ${normalizedColor} `)
  }
  return includesColor(color) || (colorAliases[color] ?? []).some(includesColor)
}

function itemColorNames(item: WardrobeItem) {
  return colorVocabulary.filter((color) => containsColor(item.color.toLowerCase(), color))
}

function colorHarmony(left: WardrobeItem, right: WardrobeItem) {
  const leftColors = itemColorNames(left)
  const rightColors = itemColorNames(right)
  if (!leftColors.length || !rightColors.length) return 0
  if (leftColors.some((color) => rightColors.some((other) => color === other || containsColor(color, other)))) return 2.5
  const leftNeutral = leftColors.every((color) => neutralColors.has(color))
  const rightNeutral = rightColors.every((color) => neutralColors.has(color))
  if (leftNeutral && rightNeutral) return 2
  if (leftNeutral || rightNeutral) return 1.25
  const pair = [leftColors[0], rightColors[0]].sort().join(':')
  return harmoniousColorPairs.has(pair) ? 1.5 : -1.5
}

function silhouetteBalance(item: WardrobeItem, selected: WardrobeItem[], style: string) {
  const outfitTop = item.category === 'Tops' ? item : selected.find((piece) => piece.category === 'Tops')
  const outfitBottom = item.category === 'Bottoms' ? item : selected.find((piece) => piece.category === 'Bottoms')
  if (!outfitTop || !outfitBottom) return 0

  const topFit = `${outfitTop.fit} ${outfitTop.name}`.toLowerCase()
  const bottomFit = `${outfitBottom.fit} ${outfitBottom.name}`.toLowerCase()
  const relaxedTop = /\b(oversized|boxy|relaxed|loose)\b/.test(topFit)
  const fittedTop = /\b(fitted|slim|cropped|tucked)\b/.test(topFit)
  const wideBottom = /\b(wide[- ]leg|baggy|flare|palazzo)\b/.test(bottomFit)
  const fittedBottom = /\b(fitted|slim|skinny|straight[- ]leg)\b/.test(bottomFit)
  const relaxedStyle = ['streetwear', 'y2k'].includes(style.toLowerCase())

  if (relaxedTop && wideBottom) return relaxedStyle ? 1 : -1.5
  if ((fittedTop && wideBottom) || (relaxedTop && fittedBottom)) return 2.5
  return 0
}

function occasionAliases(occasion: string) {
  const normalized = occasion.toLowerCase()
  if (normalized === 'business meeting') return ['work', 'business meeting']
  if (normalized === 'work') return ['work', 'business meeting']
  if (normalized === 'dinner') return ['dinner', 'evening']
  if (normalized === 'beach') return ['beach', 'holiday']
  if (normalized === 'holiday') return ['holiday', 'travel']
  if (['university', 'shopping', 'weekend', 'city sightseeing', 'airport'].includes(normalized)) {
    return [normalized, 'casual day', 'casual']
  }
  if (['wedding', 'formal event'].includes(normalized)) return [normalized, 'dinner', 'evening']
  if (['romantic date', 'coffee date'].includes(normalized)) return [normalized, 'dinner', 'casual day']
  return [normalized]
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
  const occasionNames = occasionAliases(occasion)
  const requestTerms = [...new Set(request.toLowerCase().match(/[a-z]{3,}/g) ?? [])]
    .filter((term) => !requestStopWords.has(term))
  const selected: WardrobeItem[] = []
  const choose = (category: WardrobeCategory, offset = 0, filter?: (item: WardrobeItem) => boolean) => {
    const categoryCandidates = wardrobe.filter((item) => item.category === category && item.owned && (!filter || filter(item)))
    const unusedDressCandidates = category === 'Dresses'
      ? categoryCandidates.filter((item) => !excludedIds.has(item.id))
      : []
    const candidates = unusedDressCandidates.length ? unusedDressCandidates : categoryCandidates
    if (!candidates.length) return undefined
    const ranked = candidates.map((item) => {
      const itemText = normalize(`${item.name} ${item.color} ${item.material} ${item.fit} ${item.style} ${item.subcategory}`)
      const directStyleMatch = normalize(item.style) === normalizeStyle
      const styleAffinity = selectedStyleTerms.filter((term) => itemText.includes(term)).length
      const requestAffinity = requestTerms.filter((term) => itemText.includes(term)).length
      const occasionMatch = item.occasions.some((value) => occasionNames.includes(normalize(value)))
      const occasionAffinity = selectedOccasionTerms.filter((term) => itemText.includes(term)).length
      const colorAffinity = preferredColors.filter((color) => containsColor(itemText, color.toLowerCase())).length
      const temperatureDistance = temp < item.minTemp ? item.minTemp - temp : temp > item.maxTemp ? temp - item.maxTemp : 0
      const temperatureScore = temperatureDistance === 0 ? 3 : -Math.min(8, temperatureDistance * 0.75)
      const textHas = (terms: string[]) => terms.some((term) => itemText.includes(term))
      let weatherAffinity = 0
      if (weather === 'Rainy') {
        if (category === 'Outerwear' && textHas(['rain', 'waterproof', 'trench', 'coat', 'windbreaker'])) weatherAffinity += 5
        if (category === 'Shoes' && textHas(['boot', 'leather', 'closed'])) weatherAffinity += 6
        if (category === 'Shoes' && textHas(['sandal', 'flip-flop', 'open-toe'])) weatherAffinity -= 5
      } else if (weather === 'Windy') {
        if (category === 'Outerwear' && textHas(['coat', 'jacket', 'trench', 'windbreaker'])) weatherAffinity += 4
        if (category === 'Shoes' && textHas(['boot', 'sneaker', 'closed'])) weatherAffinity += 1
        if (category === 'Shoes' && textHas(['sandal', 'flip-flop', 'open-toe'])) weatherAffinity -= 3
      } else if (weather === 'Snowy') {
        if (category === 'Outerwear' && textHas(['coat', 'wool', 'puffer'])) weatherAffinity += 5
        if (category === 'Shoes' && textHas(['boot'])) weatherAffinity += 8
        if (category === 'Shoes' && textHas(['heel', 'pump', 'dress shoes'])) weatherAffinity -= 18
        if (category === 'Shoes' && !textHas(['boot', 'winter', 'insulated'])) weatherAffinity -= 7
        if (category === 'Shoes' && textHas(['sandal', 'flip-flop', 'open-toe'])) weatherAffinity -= 8
        if (category === 'Knitwear' && textHas(['wool', 'knit', 'sweater'])) weatherAffinity += 4
        if (category === 'Accessories' && textHas(['scarf', 'glove', 'hat'])) weatherAffinity += 4
        if (category === 'Accessories' && textHas(['wool', 'knit', 'glove', 'scarf', 'beanie'])) weatherAffinity += 3
        if (category === 'Accessories' && textHas(['sunglasses', 'fedora'])) weatherAffinity -= 3
      }
      if (temp < 8 && category === 'Shoes' && textHas(['boot', 'leather'])) weatherAffinity += 4
      if (temp > 25 && textHas(['linen', 'cotton', 'lightweight', 'sleeveless', 'sandals', 'flip-flop'])) weatherAffinity += 2
      if (temp > 25 && category === 'Shoes' && textHas(['boot', 'high-top', 'closed'])) weatherAffinity -= 5
      if (temp > 25 && category === 'Shoes' && textHas(['sandal', 'flip-flop', 'open-toe'])) weatherAffinity += 4
      if (temp > 25 && textHas(['wool', 'knit', 'coat', 'sweater', 'fleece'])) weatherAffinity -= 5
      if (occasion === 'Beach') {
        if (category === 'Shoes' && textHas(['sandal', 'flip-flop', 'open-toe'])) weatherAffinity += 7
        if (category === 'Shoes' && textHas(['sneaker', 'boot', 'heel'])) weatherAffinity -= 3
        if (category === 'Bottoms' && textHas(['shorts', 'flowing', 'summer'])) weatherAffinity += 7
        if (category === 'Bottoms' && textHas(['skirt'])) weatherAffinity += 4
        if (category === 'Bottoms' && textHas(['jeans', 'trouser', 'leggings', 'jogger'])) weatherAffinity -= 12
        if (category === 'Bottoms' && textHas(['pencil', 'fitted', 'strappy'])) weatherAffinity -= 8
        if (category === 'Tops' && textHas(['linen', 'sleeveless', 'lightweight'])) weatherAffinity += 3
        if (category === 'Accessories' && textHas(['sunglasses'])) weatherAffinity += 3
      }
      let score = (directStyleMatch ? 8 : 0) + styleAffinity * 2 + requestAffinity * 3
        + occasionAffinity * 2 + (occasionMatch ? 4 : 0) + colorAffinity * 4
        + weatherAffinity + temperatureScore
      score += selected.reduce((sum, piece) => sum + colorHarmony(item, piece), 0)
      score += silhouetteBalance(item, selected, style)
      const formalSignals = textHas(['tailored', 'blazer', 'trouser', 'blouse', 'button-front', 'pencil', 'silk', 'satin', 'heel', 'loafer', 'gown', 'dress', 'structured', 'cashmere'])
      const casualSignals = textHas(['hoodie', 'jogger', 'graphic', 'leggings', 'sweatshirt', 'flip-flop', 'denim', 'jeans', 'sneaker', 'canvas', 'tee', 'shorts', 'backpack', 'cargo', 'strappy'])
      if (formalOccasions.has(occasion) && formalSignals) score += 3
      if (formalOccasions.has(occasion) && casualSignals) score -= 9
      if (formalOccasions.has(occasion) && ['streetwear', 'athleisure', 'y2k', 'sporty'].includes(normalize(item.style))) score -= 4
      if (!formalOccasions.has(occasion) && formalSignals && occasion !== 'Dinner') score -= 0.5
      if (excludedIds.has(item.id)) {
        score -= coreOutfitCategories.has(category) ? 12 : category === 'Accessories' || category === 'Jewelry' ? 3 : 8
      }
      score += ((hash(item.id) + seed * 97 + offset * 43) % 997) / 997
      return { item, score }
    }).sort((a, b) => b.score - a.score)

    const chosen = ranked[0].item
    selected.push(chosen)
    return chosen
  }

  const needsDress = dressOccasions.has(occasion)
  const needsWeatherLayer = weather === 'Snowy' || (temp < 25 && (weather === 'Rainy' || weather === 'Windy'))
  const outerwearFilter = (item: WardrobeItem) => temp >= item.minTemp && (temp <= item.maxTemp || (needsWeatherLayer && temp <= item.maxTemp + 5))
  const items = needsDress
    ? [
      choose('Dresses', 0),
      temp < 17 || needsWeatherLayer ? choose('Outerwear', 1, outerwearFilter) : undefined,
      temp < 12 || weather === 'Snowy' ? choose('Knitwear', 2) : undefined,
      choose('Shoes', 3),
      choose('Bags', 4),
      choose('Jewelry', 5),
      weather === 'Snowy' ? choose('Accessories', 6, (item) => /scarf|glove|hat|cap|beret/i.test(item.name)) : undefined,
    ]
    : [
      choose('Tops', 0),
      choose('Bottoms', 1),
      temp < 17 || needsWeatherLayer ? choose('Outerwear', 2, outerwearFilter) : undefined,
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
  { category: 'Tops', terms: /\b(tank top|t-shirt|bandeau|bodysuit|corset|blouse|shirt|tee|tank|polo|top)\b/gi },
  { category: 'Bottoms', terms: /\b(cargo pants|cargo trousers|wide-leg trousers|trousers?|pants|jeans|leggings|joggers?|skirt|shorts|cargos?|culottes)\b/gi },
  { category: 'Dresses', terms: /\b(dress|gown|jumpsuit)\b/gi },
  { category: 'Knitwear', terms: /\b(sweater|cardigan|hoodie|tracksuit|sweatshirt|sweatpants|knitwear|turtleneck|knit)\b/gi },
  { category: 'Outerwear', terms: /\b(blazer|coat|jacket|trench|outerwear|bomber|windbreaker)\b/gi },
  { category: 'Shoes', terms: /\b(shoes?|sneakers?|trainers?|loafers?|flats?|boots?|heels?|slingbacks?|sandals?)\b/gi },
  { category: 'Bags', terms: /\b(bucket bag|crossbody bag|bag|handbag|purse|tote|clutch|crossbody|duffle)\b/gi },
  { category: 'Jewelry', terms: /\b(jewelry|jewellery|earrings?|hoops?|studs?|necklace|bracelet|cuffs?|rings?|watch|pendant)\b/gi },
  { category: 'Accessories', terms: /\b(accessories|sunglasses|belt|scarf|hat|cap|beanie|gloves?|hair clips?|pin)\b/gi },
]

const inspirationColors = ['chocolate brown', 'light blue', 'powder blue', 'olive green', 'soft pink', 'butter yellow', 'off-white', 'burgundy', 'champagne', 'charcoal', 'camel', 'taupe', 'ivory', 'cream', 'beige', 'black', 'white', 'navy', 'grey', 'gray', 'silver', 'gold', 'red', 'brown', 'pink', 'blue', 'green', 'olive', 'yellow', 'orange', 'purple', 'teal']
const inspirationStopWords = new Set(['a', 'an', 'with', 'from', 'this', 'that', 'look', 'wearing', 'wear', 'outfit', 'the', 'and', 'for', 'has', 'have', 'pair', 'piece', 'pieces', 'style', 'please'])
const genericGarmentTerms = new Set(['top', 'blouse', 'shirt', 'tee', 't', 'trouser', 'trousers', 'pants', 'jeans', 'skirt', 'shorts', 'leggings', 'joggers', 'cargo', 'dress', 'gown', 'jumpsuit', 'sweater', 'cardigan', 'hoodie', 'sweatshirt', 'coat', 'jacket', 'blazer', 'shoes', 'shoe', 'sneakers', 'trainers', 'loafers', 'boots', 'heels', 'sandals', 'bag', 'handbag', 'purse', 'tote', 'clutch', 'crossbody', 'jewelry', 'jewellery', 'earrings', 'hoops', 'studs', 'necklace', 'bracelet', 'ring', 'watch', 'accessories', 'sunglasses', 'belt', 'scarf', 'hat', 'cap', 'beanie', 'gloves'])
const garmentSeparators = /\b(?:paired with|layered over|worn with|tucked into|alongside|plus|and|with|then|over|under|beneath|above)\b/i
const conjunctionSeparators = /\b(?:and|plus|paired with|alongside|then)\b/i
const relationSeparators = /\b(?:with|over|under|beneath|above|layered over|worn with|tucked into)\b/i

export type InspirationMatch = {
  category: WardrobeCategory
  query: string
  best?: WardrobeItem
  alternatives: WardrobeItem[]
  closeMatch: boolean
}

type InspirationTarget = {
  category: WardrobeCategory
  query: string
  color?: string
  tokens: string[]
}

export function matchInspiration(
  description: string,
  wardrobe: WardrobeItem[],
  imageColors: string[] = [],
  style = '',
): { matches: InspirationMatch[]; hasTargets: boolean } {
  const found: Array<{ category: WardrobeCategory; index: number; end: number }> = []
  for (const { category, terms } of inspirationCategories) {
    for (const match of description.matchAll(terms)) {
      if (match.index === undefined) continue
      const followingText = description.slice(match.index + match[0].length)
      if (category === 'Tops' && /^[- ]handle\b/i.test(followingText) && match[0].toLowerCase() === 'top') continue
      found.push({ category, index: match.index, end: match.index + match[0].length })
    }
  }
  found.sort((left, right) => left.index - right.index)
  const targets: InspirationTarget[] = found.map((garment, index) => {
    const previousEnd = found[index - 1]?.end ?? 0
    const nextStart = found[index + 1]?.index ?? description.length
    const before = description.slice(previousEnd, garment.index)
    const after = description.slice(garment.end, nextStart)
    const sentencePrefix = before.split(/[;.!?\n]/).at(-1) ?? ''
    const sentenceSuffix = after.split(/[,;.!?\n]/, 1)[0] ?? ''
    const prefix = index > 0 ? sentencePrefix.split(garmentSeparators).at(-1) ?? sentencePrefix : sentencePrefix
    let suffix = sentenceSuffix
    if (index < found.length - 1) {
      const beforeNextGarment = sentenceSuffix.split(conjunctionSeparators, 1)[0] ?? sentenceSuffix
      suffix = beforeNextGarment === sentenceSuffix
        ? beforeNextGarment.split(relationSeparators, 1)[0] ?? beforeNextGarment
        : beforeNextGarment
    }
    const segment = `${prefix} ${description.slice(garment.index, garment.end)}${suffix}`
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^[,;:\s]+/, '')
      .replace(/^(?:a|an|the)\s+/i, '')
    const lowerSegment = segment.toLowerCase()
    const colorWordsText = ` ${lowerSegment.replace(/[^a-z]+/g, ' ')} `
    const color = inspirationColors.find((candidate) => colorWordsText.includes(` ${candidate} `))
    const colorWords = new Set(color?.split(' ') ?? [])
    const tokens = [...new Set(lowerSegment.match(/[a-z]{3,}/g) ?? [])]
      .filter((token) => !inspirationStopWords.has(token) && !genericGarmentTerms.has(token) && !colorWords.has(token))
    const query = segment.trim()
    return { category: garment.category, color, query: query || garment.category, tokens }
  })

  const selectedStyleTerms = styleKeywords[style.toLowerCase()] ?? (style ? [style.toLowerCase()] : [])
  const matches = targets.map((target): InspirationMatch => {
    const candidates = wardrobe.filter((item) => item.owned && item.category === target.category)
    const ranked = candidates.map((item) => {
      const itemText = `${item.name} ${item.color} ${item.material} ${item.fit} ${item.subcategory} ${item.style}`.toLowerCase()
      const colorMatch = Boolean(target.color && containsColor(itemText, target.color.toLowerCase()))
      const paletteMatch = !target.color && imageColors.some((color) => containsColor(itemText, color.toLowerCase()))
      const sharedTerms = target.tokens.filter((token) => itemText.includes(token))
      const styleAffinity = selectedStyleTerms.filter((term) => itemText.includes(term)).length
      const score = (colorMatch ? 5 : 0) + (paletteMatch ? 1.5 : 0) + sharedTerms.length * 3 + styleAffinity * 1.5
      return { item, score, colorMatch, sharedTerms: sharedTerms.length }
    }).sort((left, right) => right.score - left.score)
    const best = ranked[0]
    const requiredFeatures = Math.max(1, Math.ceil(target.tokens.length / 2))
    const closeMatch = Boolean(best && (
      (best.colorMatch && (!target.tokens.length || best.sharedTerms >= requiredFeatures))
      || (!best.colorMatch && best.sharedTerms >= Math.max(2, requiredFeatures))
    ))
    const relevant = ranked.filter(({ colorMatch, sharedTerms }) =>
      sharedTerms > 0 || (colorMatch && !target.tokens.length))
    return {
      category: target.category,
      query: target.query,
      best: best?.item,
      alternatives: relevant.slice(best && closeMatch ? 1 : 0, best && closeMatch ? 4 : 3).map(({ item }) => item),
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

export function retailerSearchUrl(retailer: 'Amazon' | 'Nordstrom' | 'Zara' | 'Mytheresa' | 'Target' | 'Old Navy', query: string) {
  const search = encodeURIComponent(query)
  if (retailer === 'Amazon') return `https://www.amazon.com/s?k=${search}`
  if (retailer === 'Zara') return `https://www.zara.com/us/en/search?searchTerm=${search}`
  if (retailer === 'Mytheresa') return `https://www.mytheresa.com/us/en/search?query=${search}`
  if (retailer === 'Target') return `https://www.target.com/s?searchTerm=${search}`
  if (retailer === 'Old Navy') return `https://oldnavy.gap.com/browse/search.do?searchText=${search}`
  return `https://www.nordstrom.com/sr?keyword=${search}`
}

export function shoppingAlternatives(query: string) {
  return [
    { retailer: 'Target', priceTier: 'Affordable', url: retailerSearchUrl('Target', query) },
    { retailer: 'Old Navy', priceTier: 'Mid-range', url: retailerSearchUrl('Old Navy', query) },
    { retailer: 'Nordstrom', priceTier: 'Premium', url: retailerSearchUrl('Nordstrom', query) },
  ] as const
}

function buildShoppingQuery(...details: string[]) {
  const stopWords = new Set(['a', 'an', 'the', 'pair', 'of', 'with', 'and', 'for', 'wearing', 'wear', 'please'])
  const seen = new Set<string>()
  return details.flatMap((detail) => detail.toLowerCase().replace(/[,:;]/g, ' ').split(/\s+/))
    .filter((term) => {
      if (!term || stopWords.has(term) || seen.has(term)) return false
      seen.add(term)
      return true
    })
    .join(' ')
}

export function inspirationShoppingQuery(match: InspirationMatch, aesthetic: string) {
  return buildShoppingQuery(aesthetic, match.query)
}

export function wardrobeShoppingQuery(item: WardrobeItem) {
  const details = [item.color, item.material, item.fit, item.style, item.name]
    .filter((detail) => detail && !['personal', 'not specified'].includes(detail.toLowerCase()))
  return buildShoppingQuery(...details)
}
