import type { Outfit, WardrobeCategory, WardrobeItem } from '../types'

const sampleIdPattern = /^(tops|bottoms|dresses|knitwear|outerwear|shoes|bags|jewelry|accessories)-\d+$/

function categoryFrom(item: WardrobeItem): WardrobeCategory | undefined {
  if (item.category) return item.category
  const category = item.id.match(sampleIdPattern)?.[1]
  return category ? category.replace(/^\w/, (letter) => letter.toUpperCase()) as WardrobeCategory : undefined
}

function similarity(previous: WardrobeItem, candidate: WardrobeItem) {
  const previousColor = previous.color?.toLowerCase()
  const candidateText = `${candidate.name} ${candidate.color} ${candidate.material} ${candidate.subcategory}`.toLowerCase()
  let score = candidate.id === previous.id ? 1 : 0
  if (previousColor && candidateText.includes(previousColor)) score += 5
  const tokens = `${previous.name} ${previous.subcategory}`.toLowerCase().match(/[a-z]{3,}/g) ?? []
  score += new Set(tokens.filter((token) => candidateText.includes(token))).size
  return score
}

function closestInCategory(previous: WardrobeItem, wardrobe: WardrobeItem[]) {
  const category = categoryFrom(previous)
  const candidates = wardrobe.filter((item) => item.category === category)
  return [...candidates].sort((left, right) => similarity(previous, right) - similarity(previous, left))[0]
}

export function migrateWardrobe(stored: WardrobeItem[] | null, currentWardrobe: WardrobeItem[]): WardrobeItem[] {
  if (!Array.isArray(stored)) return currentWardrobe

  const preserved = new Map<string, { favorite: boolean; lastWorn?: string }>()
  for (const previous of stored) {
    if (!previous || (!previous.favorite && !previous.lastWorn)) continue
    const candidate = currentWardrobe.find((item) => item.id === previous.id && item.name === previous.name)
      ?? closestInCategory(previous, currentWardrobe)
    if (!candidate) continue
    const metadata = preserved.get(candidate.id) ?? { favorite: false }
    metadata.favorite ||= Boolean(previous.favorite)
    if (previous.lastWorn && (!metadata.lastWorn || previous.lastWorn > metadata.lastWorn)) {
      metadata.lastWorn = previous.lastWorn
    }
    preserved.set(candidate.id, metadata)
  }

  const personalItems = stored.filter((item) => item && !sampleIdPattern.test(item.id))
  const updatedSamples = currentWardrobe.map((item) => {
    const metadata = preserved.get(item.id)
    return metadata
      ? { ...item, favorite: item.favorite || metadata.favorite, lastWorn: metadata.lastWorn ?? item.lastWorn }
      : item
  })

  return [...updatedSamples, ...personalItems]
}

export function migrateSavedOutfits(
  stored: Outfit[] | null,
  currentWardrobe: WardrobeItem[],
  previousWardrobe: WardrobeItem[] | null,
): Outfit[] {
  if (!Array.isArray(stored)) return []

  const currentIds = new Set(currentWardrobe.map((item) => item.id))
  const previousItems = new Map(previousWardrobe?.map((item) => [item.id, item]) ?? [])

  return stored.map((outfit) => ({
    ...outfit,
    itemIds: [...new Set(outfit.itemIds.flatMap((id) => {
      if (currentIds.has(id)) return [id]

      const previous = previousItems.get(id)
      const category = previous ? categoryFrom(previous) : id.match(sampleIdPattern)?.[1]
      if (!category) return []

      const replacement = previous
        ? closestInCategory(previous, currentWardrobe)
        : currentWardrobe.find((item) => item.category.toLowerCase() === category)
      return replacement ? [replacement.id] : []
    }))],
  }))
}
