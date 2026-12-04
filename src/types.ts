export type WardrobeCategory =
  | 'Tops'
  | 'Bottoms'
  | 'Dresses'
  | 'Knitwear'
  | 'Outerwear'
  | 'Shoes'
  | 'Bags'
  | 'Jewelry'
  | 'Accessories'

export interface WardrobeItem {
  id: string
  name: string
  brand: string
  category: WardrobeCategory
  subcategory: string
  color: string
  material: string
  fit: string
  style: string
  occasions: string[]
  seasons: string[]
  minTemp: number
  maxTemp: number
  image: string
  owned: boolean
  favorite: boolean
  lastWorn?: string
}

export interface Outfit {
  id: string
  title: string
  occasion: string
  style: string
  itemIds: string[]
  explanation: string
  weather: string
  createdAt: string
  favorite?: boolean
}
