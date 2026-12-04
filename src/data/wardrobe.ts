import catalog from './wardrobe-catalog.json'
import type { WardrobeCategory, WardrobeItem } from '../types'
export { migrateSavedOutfits, migrateWardrobe } from './wardrobe-migration'

const categories = Object.keys(catalog) as WardrobeCategory[]

type CatalogItem = [name: string, color: string, material: string, silhouette: string, style: string, photoSlug: string]
type Catalog = Record<WardrobeCategory, CatalogItem[]>

const typedCatalog = catalog as Catalog

export const wardrobe: WardrobeItem[] = categories.flatMap((category) =>
  typedCatalog[category].map(([name, color, material, silhouette, style, photoSlug], index) => {
    const id = `${category.toLowerCase()}-${index + 1}`
    return {
      id,
      name,
      brand: '',
      category,
      subcategory: silhouette,
      color,
      material,
      fit: silhouette,
      style,
      occasions: category === 'Shoes' || category === 'Bags'
        ? ['Casual', 'Work', 'Dinner', 'Evening']
        : ['University', 'Work', 'Casual day', 'Dinner', 'Holiday'],
      seasons: ['All season'],
      minTemp: category === 'Outerwear' || category === 'Knitwear' ? -5 : category === 'Shoes' ? 5 : 8,
      maxTemp: category === 'Outerwear' ? 20 : category === 'Knitwear' ? 24 : 34,
      image: `${import.meta.env.BASE_URL}images/wardrobe/${photoSlug}.jpg`,
      owned: true,
      favorite: false,
    }
  }),
)
