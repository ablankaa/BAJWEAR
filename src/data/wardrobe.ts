import type { WardrobeCategory, WardrobeItem } from '../types'

const categoryImages: Record<WardrobeCategory, string[]> = {
  Tops: [
    'photo-1521572163474-6864f9cf17ab',
    'photo-1583743814966-8936f5b7be1a',
    'photo-1596755094514-f87e34085b2c',
  ],
  Bottoms: [
    'photo-1542272604-787c3835535d',
    'photo-1506629082955-511b1aa562c8',
    'photo-1594633312681-425c7b97ccd1',
  ],
  Dresses: [
    'photo-1595777457583-95e059d581b8',
    'photo-1566174053879-31528523f8ae',
    'photo-1572804013427-4d7ca7268217',
  ],
  Knitwear: [
    'photo-1434389677669-e08b4cac3105',
    'photo-1576566588028-4147f3842f27',
    'photo-1620799140408-edc6dcb6d633',
  ],
  Outerwear: [
    'photo-1544022613-e87ca75a784a',
    'photo-1551028719-00167b16eac5',
    'photo-1539533018447-63fcce2678e3',
  ],
  Shoes: [
    'photo-1549298916-b41d501d3772',
    'photo-1543163521-1bf539c55dd2',
    'photo-1560343090-f0409e92791a',
  ],
  Bags: [
    'photo-1584917865442-de89df76afd3',
    'photo-1553062407-98eeb64c6a62',
    'photo-1566150905458-1bf1fc113f0d',
  ],
  Jewelry: [
    'photo-1535632066927-ab7c9ab60908',
    'photo-1515562141207-7a88fb7ce338',
    'photo-1599643478518-a784e5dc4c8f',
  ],
  Accessories: [
    'photo-1511499767150-a48a237f0083',
    'photo-1523779917675-b6ed3a42a561',
    'photo-1529958030586-3aae4ca485ff',
  ],
}

const brands = ['COS', 'Zara', 'Mango', 'Massimo Dutti', 'H&M', 'Arket', 'Uniqlo', 'Reserved', 'Vagabond', 'Levi\'s', 'Polene', 'Coach', 'Longchamp']
const materials: Record<WardrobeCategory, string[]> = {
  Tops: ['Cotton', 'Linen', 'Silk', 'Bodysuit jersey'],
  Bottoms: ['Denim', 'Linen', 'Wool blend', 'Leather'],
  Dresses: ['Satin', 'Cotton', 'Viscose', 'Knit'],
  Knitwear: ['Cashmere', 'Wool', 'Cotton'],
  Outerwear: ['Wool', 'Leather', 'Cotton', 'Suede'],
  Shoes: ['Leather', 'Suede', 'Canvas'],
  Bags: ['Leather', 'Suede', 'Canvas', 'Woven raffia'],
  Jewelry: ['Gold vermeil', 'Sterling silver', 'Pearls'],
  Accessories: ['Leather', 'Acetate', 'Silk', 'Wool'],
}

type Group = [WardrobeCategory, string[]]
const groups: Group[] = [
  ['Tops', ['White cotton T-shirt','Black fitted T-shirt','Grey oversized T-shirt','Beige tank top','White tank top','Black bodysuit','Cream knitted top','Striped long-sleeve top','Blue cotton shirt','White oversized shirt','Black satin shirt','Beige linen shirt','White polo shirt','Black off-shoulder top','Cream halter-neck top','Black lace top','Champagne silk blouse','White long-sleeve top','Burgundy fitted top','Brown corset-style top']],
  ['Bottoms', ['Blue straight-leg jeans','Dark blue wide-leg jeans','Black jeans','White linen trousers','Black tailored trousers','Beige tailored trousers','Grey suit trousers','Brown wide-leg trousers','Black mini skirt','Champagne satin midi skirt','Denim skirt','White maxi skirt','Beige linen shorts','Blue denim shorts','Black leggings','Black leather trousers','Cream tailored shorts','Brown suede skirt']],
  ['Dresses', ['Black evening dress','Cream satin dress','White summer dress','Floral midi dress','Black mini dress','Brown knitted dress','Red evening dress','Beige linen dress','Black maxi dress','Champagne cocktail dress','White elegant dress','Black tailored jumpsuit','Burgundy satin dress','Navy formal dress','Chocolate brown slip dress']],
  ['Knitwear', ['Beige cashmere sweater','Grey wool sweater','Black turtleneck','Cream cardigan','Brown cardigan','Navy sweater','Striped sweater','White knitted sweater','Burgundy sweater','Oversized knitted sweater','Grey cashmere cardigan','Chocolate brown turtleneck']],
  ['Outerwear', ['Black oversized blazer','Beige oversized blazer','Grey tailored blazer','Brown leather jacket','Black leather jacket','Beige trench coat','Grey wool coat','Black long coat','Cream teddy coat','Blue denim jacket','Winter puffer jacket','Lightweight bomber jacket','Chocolate brown wool coat','Cream cropped jacket','Brown suede jacket']],
  ['Shoes', ['White Adidas sneakers','Adidas Samba sneakers','Grey New Balance sneakers','Black leather loafers','Brown leather loafers','Beige ballet flats','Black ballet flats','Brown suede ankle boots','Black ankle boots','Black knee-high boots','White summer sandals','Beige Birkenstock-style sandals','Black high heels','Nude high heels','Burgundy slingbacks','Brown flat sandals','Cream kitten heels','Black pointed-toe heels','Brown knee-high boots','Black platform sandals']],
  ['Bags', ['Black leather shoulder bag','Brown leather shoulder bag','Cream mini handbag','Beige structured handbag','Black evening clutch','Brown suede tote','Large black tote bag','Woven summer handbag','Burgundy shoulder bag','White crossbody bag','Chocolate brown mini bag','Black crescent bag','Canvas tote bag','Black quilted handbag','Small metallic evening bag','Tan leather bucket bag','Brown top-handle handbag','Cream saddle-style handbag','Burgundy mini handbag','Black structured work handbag']],
  ['Jewelry', ['Gold hoop earrings','Silver hoop earrings','Pearl earrings','Gold stud earrings','Gold chain necklace','Pearl necklace','Silver necklace','Gold bracelet','Silver bracelet','Minimalist gold ring','Silver ring','Elegant gold wristwatch','Silver wristwatch','Gold statement earrings','Delicate pendant necklace']],
  ['Accessories', ['Black sunglasses','Brown sunglasses','Oval sunglasses','Black leather belt','Brown leather belt','Silk scarf','Beige winter scarf','Grey winter scarf','Black baseball cap','Beige baseball cap','Black gloves','Cream knitted hat','Burgundy leather belt','Brown sunglasses with gold details','Cream silk hair scarf']],
]

const inferColor = (name: string) => {
  const colors = ['White','Black','Grey','Beige','Cream','Blue','Brown','Burgundy','Champagne','Red','Navy','Dark','Chocolate','Tan','Pearl','Silver','Gold','Nude','Denim','Oval','Silk','Striped','Floral']
  return colors.find((color) => name.toLowerCase().includes(color.toLowerCase())) || 'Neutral'
}

export const wardrobe: WardrobeItem[] = groups.flatMap(([category, names]) =>
  names.map((name, index) => {
    const color = inferColor(name)
    const imageId = categoryImages[category][index % categoryImages[category].length]
    return {
      id: `${category.toLowerCase()}-${index + 1}`,
      name,
      brand: brands[(index + category.length) % brands.length],
      category,
      subcategory: name,
      color,
      material: materials[category][index % materials[category].length],
      fit: category === 'Tops' || category === 'Knitwear' ? (index % 3 === 0 ? 'Oversized' : 'Regular') : 'Classic',
      style: index % 4 === 0 ? 'Minimalist' : index % 4 === 1 ? 'Quiet luxury' : index % 4 === 2 ? 'Classic' : 'Modern',
      occasions: category === 'Shoes' ? ['Casual', 'Work', 'Evening'] : ['University', 'Work', 'Casual day', 'Dinner'],
      seasons: ['All season'],
      minTemp: category === 'Outerwear' || category === 'Knitwear' ? -5 : category === 'Shoes' ? 5 : 18,
      maxTemp: category === 'Outerwear' ? 18 : 32,
      image: `https://images.unsplash.com/${imageId}?auto=format&fit=crop&w=900&q=85`,
      owned: true,
      favorite: index % 13 === 0,
    }
  }),
)
