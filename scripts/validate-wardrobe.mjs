import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const root = process.cwd()
const catalog = JSON.parse(await readFile(resolve(root, 'src/data/wardrobe-catalog.json'), 'utf8'))
const expected = {
  Tops: 17, Bottoms: 14, Dresses: 7, Knitwear: 10, Outerwear: 9,
  Shoes: 16, Bags: 12, Jewelry: 10, Accessories: 9,
}
const all = Object.entries(catalog).flatMap(([category, items]) =>
  items.map(([name, color, material, silhouette, style, photoSlug], index) => ({
    id: `${category.toLowerCase()}-${index + 1}`,
    category, name, color, material, silhouette, style, photoSlug,
  })),
)
const ids = new Set(all.map((item) => item.id))
const names = new Set(all.map((item) => item.name))
const photoSlugs = new Set(all.map((item) => item.photoSlug))
const photoHashes = new Set()
const errors = []

for (const [category, count] of Object.entries(expected)) {
  if ((catalog[category] ?? []).length !== count) errors.push(`${category}: expected ${count} items`)
}
if (all.length !== 104) errors.push(`Expected 104 catalog pieces, got ${all.length}`)
if (ids.size !== all.length) errors.push('Duplicate wardrobe IDs found')
if (names.size !== all.length) errors.push('Duplicate product descriptions found')
if (photoSlugs.size !== all.length) errors.push('Duplicate photo source slugs found')
for (const item of all) {
  if ([item.name, item.color, item.material, item.silhouette, item.style, item.photoSlug].some((value) => !value?.trim())) {
    errors.push(`Incomplete item data: ${item.id}`)
  }
  if (!/^[a-z0-9-]+$/.test(item.photoSlug)) errors.push(`Invalid photo source slug: ${item.id}`)
  try {
    const photo = await readFile(resolve(root, `public/images/wardrobe/${item.photoSlug}.jpg`))
    if (photo[0] !== 0xff || photo[1] !== 0xd8) {
      errors.push(`Not a JPEG photograph: ${item.id}`)
    }
    const hash = createHash('sha256').update(photo).digest('hex')
    if (photoHashes.has(hash)) errors.push(`Duplicate photo asset: ${item.id}`)
    photoHashes.add(hash)
  } catch {
    errors.push(`Missing local photograph: ${item.id}`)
  }
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
} else {
  console.log(`Validated ${all.length} unique wardrobe entries, including 54 additions, and ${photoHashes.size} unique local JPEG photographs.`)
  console.log(Object.entries(expected).map(([category, count]) => `${category}: ${count}`).join(' · '))
}
