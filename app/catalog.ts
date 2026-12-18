export const collections = ['The First Drop', 'Core Essentials', 'Off Duty'],
  cats = ['Hoodies & Sweatshirts', 'T-Shirts', 'Trousers', 'Accessories'],
  looks = [
    [1, 9, 5],
    [0, 6, 7],
    [4, 2, 3],
  ],
  best = [1, 0, 4, 6, 2, 11, 3, 8, 5, 7, 10, 9]
export const groups: Record<string, string[]> = {
  Shop: ['New Arrivals', 'Best Sellers', 'Shop All', 'Matching Sets'],
  Clothing: [
    'Oversized T-Shirts',
    'Graphic T-Shirts',
    'Hoodies',
    'Zip-Up Hoodies',
    'Trousers',
    'Shorts',
  ],
  Accessories: ['Beanies', 'Headwear', 'Bags', 'Other Accessories'],
  Collections: [...collections, 'View All Collections'],
}
export const colors: Record<string, string> = {
  'Washed Black': '#343332',
  Black: '#111',
  Bone: '#e8e3da',
  Charcoal: '#555350',
  'Heather Grey': '#bcbab6',
  Cocoa: '#573c30',
  Olive: '#545541',
  Sand: '#b6a38c',
}
export const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const rows: [
  string,
  number,
  string,
  string,
  string,
  string,
  number,
  string,
  string,
][] = [
  [
    'Arc Graphic T-Shirt',
    68,
    'Washed Black',
    'Bone',
    'Graphic T-Shirts',
    'Oversized',
    0,
    'Dropped shoulders, faded seams and a wide Arc print across the chest.',
    '260 gsm cotton jersey',
  ],
  [
    'Monolith Heavyweight Hoodie',
    128,
    'Charcoal',
    'Black',
    'Hoodies',
    'Oversized',
    0,
    'A double-layer hood holds its shape above a roomy kangaroo pocket.',
    '450 gsm cotton fleece',
  ],
  [
    'Terrace Boxy T-Shirt',
    58,
    'Bone',
    'Cocoa',
    'Oversized T-Shirts',
    'Boxy',
    1,
    'Cut wide through the body with a shorter hem that sits just below the waist.',
    '240 gsm cotton jersey',
  ],
  [
    'Arc Wide-Leg Trousers',
    108,
    'Black',
    'Charcoal',
    'Trousers',
    'Wide',
    1,
    'Deep front pleats open into a wide leg. The long hem breaks over the shoe.',
    'Cotton twill',
  ],
  [
    'Studio Zip-Up Hoodie',
    138,
    'Heather Grey',
    'Black',
    'Zip-Up Hoodies',
    'Relaxed',
    1,
    'A brushed interior, split front pocket and full metal zip. Wear it open over a boxy tee.',
    '420 gsm cotton blend fleece',
  ],
  [
    'É Ribbed Beanie',
    38,
    'Black',
    'Heather Grey',
    'Beanies',
    'One size',
    0,
    'Dense rib knit with a folded cuff and contrasting embroidery.',
    'Cotton rib knit',
  ],
  [
    'Off Duty Shorts',
    68,
    'Charcoal',
    'Heather Grey',
    'Shorts',
    'Relaxed',
    2,
    'Washed loopback shorts with an elastic waist and a loose leg that falls above the knee.',
    '380 gsm cotton terry',
  ],
  [
    'Transit Crossbody Bag',
    58,
    'Black',
    'Olive',
    'Bags',
    'One size',
    2,
    'A compact double zip bag with a broad adjustable strap and separate front compartment.',
    'Nylon shell and lining',
  ],
  [
    'Drift Oversized T-Shirt',
    64,
    'Cocoa',
    'Bone',
    'Oversized T-Shirts',
    'Oversized',
    2,
    'A rich pigment wash with a soft hand. Wide sleeves fall just above the elbow.',
    '260 gsm cotton jersey',
  ],
  [
    'Drift Relaxed Trousers',
    94,
    'Heather Grey',
    'Black',
    'Trousers',
    'Relaxed',
    0,
    'An elastic waist and easy straight leg with room through the thigh. Brushed inside for softness.',
    '400 gsm cotton fleece',
  ],
  [
    'Transit Washed Cap',
    44,
    'Washed Black',
    'Sand',
    'Headwear',
    'One size',
    2,
    'A softly structured crown, curved brim and adjustable back strap.',
    'Washed cotton twill',
  ],
  [
    'Core É Pullover Hoodie',
    118,
    'Black',
    'Heather Grey',
    'Hoodies',
    'Boxy',
    1,
    'Drawcord-free neckline, dropped shoulders and a cropped rib hem in dense fleece.',
    '440 gsm cotton fleece',
  ],
]
export const P = rows.map(
  ([name, price, a, b, type, fit, k, desc, mat], id) => ({
    id,
    name,
    price,
    colors: [a, b],
    type,
    fit,
    collection: collections[k],
    desc,
    mat,
    sizes: fit === 'One size' ? ['One size'] : sizes,
  }),
)
export type Item = { id: number; c: number; size: string; q: number }
export function combine(items: Item[]) {
  const result: Item[] = []
  for (const a of items) {
    if (
      !a ||
      !Number.isInteger(a.id) ||
      !P[a.id]?.sizes.includes(a.size) ||
      ![0, 1].includes(a.c) ||
      !Number.isInteger(a.q) ||
      a.q < 1
    )
      return null
    let b = result.find(
      (b) => b.id === a.id && a.c === b.c && a.size === b.size,
    )
    if (b) b.q += a.q
    else result.push({ ...a })
  }
  return result.some((a) => a.q > 10) ? null : result
}
export function match(id: number, t: string) {
  let p = P[id]
  if (t === cats[0] || t === cats[1])
    return p.type.includes(t === cats[0] ? 'Hoodies' : 'T-Shirts')
  if (t === cats[3] || t === 'Other Accessories') return p.fit === 'One size'
  if (t === 'Headwear') return ['Headwear', 'Beanies'].includes(p.type)
  if (t === 'New Arrivals') return id < 8
  if (t === 'Best Sellers') return best.indexOf(id) < 8
  if (t === 'Matching Sets') return looks.flat().includes(id)
  return [
    'Shop All',
    'View All Collections',
    'Clothing',
    p.collection,
    p.type,
  ].includes(t)
}
export const markets = [
  ['United States', 'USD', 1],
  ['United Kingdom', 'GBP', 0.79],
  ['France', 'EUR', 0.92],
  ['Australia', 'AUD', 1.52],
  ['India', 'INR', 83],
] as const
