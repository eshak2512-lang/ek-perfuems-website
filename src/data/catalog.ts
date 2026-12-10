import { Product, Review } from '../types';

export const BUSINESS_PHONE_DISPLAY = '03343410757';
export const BUSINESS_PHONE_E164 = '923343410757';
export const WHATSAPP_BASE_URL = `https://wa.me/${BUSINESS_PHONE_E164}`;
export const STANDARD_SHIPPING_PKR = 250;
export const FREE_SHIPPING_THRESHOLD_PKR = 6000;

export const HERO_IMAGE_PATH = '/src/assets/images/hero_ek_logo_1796921745022.jpg';

export const LEGACY_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/hero_ek_perfumes_1796908578796.jpg':
    '/src/assets/images/hero_ek_logo_1796921745022.jpg',
  '/src/assets/images/perfume_oud_royal_1796908577516.jpg':
    '/src/assets/images/oud_royal_ek_logo_1796921744383.jpg',
  '/src/assets/images/perfume_amber_velvet_1796908578624.jpg':
    '/src/assets/images/amber_velvet_ek_logo_1796921745071.jpg',
  '/src/assets/images/perfume_white_musk_1796908579120.jpg':
    '/src/assets/images/white_musk_ek_logo_1796921747249.jpg',
  '/src/assets/images/perfume_saffron_noir_1796908579970.jpg':
    '/src/assets/images/saffron_noir_ek_logo_1796921745682.jpg',
  '/src/assets/images/perfume_rose_attar_1796908580174.jpg':
    '/src/assets/images/rose_attar_ek_logo_1796921746736.jpg',
};

export const STUDIO_IMAGE_PRESETS = [
  {
    label: 'Oud Royal Flacon (E.K Label)',
    path: '/src/assets/images/oud_royal_ek_logo_1796921744383.jpg',
  },
  {
    label: 'Amber Velvet Flacon (E.K Label)',
    path: '/src/assets/images/amber_velvet_ek_logo_1796921745071.jpg',
  },
  {
    label: 'White Musk Crystal (E.K Label)',
    path: '/src/assets/images/white_musk_ek_logo_1796921747249.jpg',
  },
  {
    label: 'Saffron Noir Flacon (E.K Label)',
    path: '/src/assets/images/saffron_noir_ek_logo_1796921745682.jpg',
  },
  {
    label: 'Rose Attar Crystal (E.K Label)',
    path: '/src/assets/images/rose_attar_ek_logo_1796921746736.jpg',
  },
  {
    label: 'Signature Duo Editorial (E.K Label)',
    path: '/src/assets/images/hero_ek_logo_1796921745022.jpg',
  },
];

export const PAKISTAN_CITIES = [
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Bahawalpur',
];

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function calculateShipping(subtotalPkr: number): number {
  if (subtotalPkr <= 0) return 0;
  return subtotalPkr >= FREE_SHIPPING_THRESHOLD_PKR ? 0 : STANDARD_SHIPPING_PKR;
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'ek-oud-royal',
    slug: 'oud-royal-extrait',
    name: 'Oud Royal',
    subtitle: 'Smoky Agarwood & Spiced Cedar',
    category: 'Oud & Woody',
    collectionTag: 'Best Seller',
    concentration: 'Extrait de Parfum',
    description:
      'Composed for evenings that linger long past midnight, Oud Royal opens with bright Calabrian bergamot and crushed black cardamom before settling into aged Assam oud, toasted cedarwood, and warm leather. Formulated at 28% oil concentration for enduring sillage in South Asian climates.',
    notes: {
      top: 'Black Cardamom, Bergamot, Pink Pepper',
      heart: 'Aged Assam Oud, Smoked Cedar, Incense',
      base: 'Saddle Leather, Patchouli, Vetiver',
    },
    imageUrl: '/src/assets/images/oud_royal_ek_logo_1796921744383.jpg',
    variants: [
      { size: '30ml', pricePkr: 4200, stock: 18 },
      { size: '50ml', pricePkr: 6400, stock: 24 },
      { size: '100ml', pricePkr: 9800, stock: 12 },
    ],
    basePricePkr: 4200,
    totalStock: 54,
    isActive: true,
    isCatalogFallback: true,
  },
  {
    id: 'ek-amber-velvet',
    slug: 'amber-velvet-parfum',
    name: 'Amber Velvet',
    subtitle: 'Golden Resin, Tonka & Saffron',
    category: 'Amber & Oriental',
    collectionTag: 'Featured',
    concentration: 'Extrait de Parfum',
    description:
      'A rich, enveloping amber composition balanced by warm saffron threads and velvety Madagascar vanilla. Amber Velvet wears like tailored cashmere—smooth, radiant, and effortlessly refined for formal gatherings and winter evenings.',
    notes: {
      top: 'Kashmiri Saffron, Bitter Orange, Nutmeg',
      heart: 'Labdanum Resin, Warm Benzoin, Jasmine',
      base: 'Roasted Tonka Bean, Vanilla Absolute, Sandalwood',
    },
    imageUrl: '/src/assets/images/amber_velvet_ek_logo_1796921745071.jpg',
    variants: [
      { size: '30ml', pricePkr: 3900, stock: 15 },
      { size: '50ml', pricePkr: 5900, stock: 20 },
      { size: '100ml', pricePkr: 8900, stock: 10 },
    ],
    basePricePkr: 3900,
    totalStock: 45,
    isActive: true,
    isCatalogFallback: true,
  },
  {
    id: 'ek-white-musk',
    slug: 'white-musk-atelier',
    name: 'White Musk Atelier',
    subtitle: 'Crisp Iris, Bergamot & Clean Skin Musk',
    category: 'Floral & Musk',
    collectionTag: 'Signature',
    concentration: 'Eau de Parfum',
    description:
      'Designed as an everyday signature scent for warm Pakistani afternoons. Crisp mandarin zest and pear blossom melt into powdery iris butter and airy white musk, leaving a clean, tailored trail from morning meetings through dinner.',
    notes: {
      top: 'Sicilian Mandarin, Pear Blossom, White Tea',
      heart: 'Florentine Iris, Orange Blossom, Peony',
      base: 'White Skin Musk, Cashmeran, Pale Cedar',
    },
    imageUrl: '/src/assets/images/white_musk_ek_logo_1796921747249.jpg',
    variants: [
      { size: '30ml', pricePkr: 3400, stock: 22 },
      { size: '50ml', pricePkr: 5200, stock: 19 },
      { size: '100ml', pricePkr: 7800, stock: 14 },
    ],
    basePricePkr: 3400,
    totalStock: 55,
    isActive: true,
    isCatalogFallback: true,
  },
  {
    id: 'ek-saffron-noir',
    slug: 'saffron-noir-reserve',
    name: 'Saffron Noir',
    subtitle: 'Dark Plum, Roasted Oud & Black Amber',
    category: 'Oud & Woody',
    collectionTag: 'New Arrival',
    concentration: 'Extrait de Parfum',
    description:
      'Our boldest nocturnal reserve. Spiced black plum and red saffron cut through dark myrrh and smoky guaiac wood. Crafted in small batches for collectors seeking commanding projection and 12-hour skin longevity.',
    notes: {
      top: 'Red Saffron, Black Plum, Clove Bud',
      heart: 'Guaiac Wood, Myrrh, Turkish Rose',
      base: 'Black Amber, Dark Oud, Labdanum',
    },
    imageUrl: '/src/assets/images/saffron_noir_ek_logo_1796921745682.jpg',
    variants: [
      { size: '30ml', pricePkr: 4600, stock: 10 },
      { size: '50ml', pricePkr: 6900, stock: 16 },
      { size: '100ml', pricePkr: 10500, stock: 6 },
    ],
    basePricePkr: 4600,
    totalStock: 32,
    isActive: true,
    isCatalogFallback: true,
  },
  {
    id: 'ek-rose-attar',
    slug: 'rose-damascena-attar',
    name: 'Rose Damascena',
    subtitle: 'Dewy Taif Rose, Lychee & White Amber',
    category: 'Floral & Musk',
    collectionTag: 'Best Seller',
    concentration: 'Eau de Parfum',
    description:
      'A modern homage to classical rose perfumery without heavy sweetness. Freshly crushed Taif and Damask rose petals brighten with crisp lychee and settle onto sheer white amber and sandalwood.',
    notes: {
      top: 'Crisp Lychee, Pink Grapefruit, Dewy Green Leaf',
      heart: 'Damask Rose, Taif Rose, Magnolia',
      base: 'White Amber, Mysore Sandalwood, Soft Musk',
    },
    imageUrl: '/src/assets/images/rose_attar_ek_logo_1796921746736.jpg',
    variants: [
      { size: '30ml', pricePkr: 3600, stock: 16 },
      { size: '50ml', pricePkr: 5500, stock: 21 },
      { size: '100ml', pricePkr: 8400, stock: 9 },
    ],
    basePricePkr: 3600,
    totalStock: 46,
    isActive: true,
    isCatalogFallback: true,
  },
  {
    id: 'ek-discovery-coffret',
    slug: 'signature-discovery-coffret',
    name: 'Signature Discovery Set',
    subtitle: 'Five 10ml Travel Atomizers of Our Core Collection',
    category: 'Discovery Sets',
    collectionTag: 'New Arrival',
    concentration: 'Extrait de Parfum',
    description:
      'Experience all five E.K PERFUMES house creations before committing to a full flacon. Includes 10ml glass travel atomizers of Oud Royal, Amber Velvet, White Musk Atelier, Saffron Noir, and Rose Damascena in a charcoal presentation box.',
    notes: {
      top: 'Oud Royal · Amber Velvet · White Musk Atelier',
      heart: 'Saffron Noir · Rose Damascena',
      base: '5 × 10ml Refillable Glass Atomizers (50ml Total)',
    },
    imageUrl: '/src/assets/images/hero_ek_logo_1796921745022.jpg',
    variants: [
      { size: '5 x 10ml Set', pricePkr: 4950, stock: 25 },
      { size: 'Gift Edition + Pouch', pricePkr: 5600, stock: 12 },
    ],
    basePricePkr: 4950,
    totalStock: 37,
    isActive: true,
    isCatalogFallback: true,
  },
];

export const DEFAULT_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    customerName: 'Hamza Tariq',
    city: 'Lahore',
    productName: 'Oud Royal — 50ml',
    rating: 5,
    comment:
      'Ordered on Cash on Delivery and received it in DHA Lahore within two days. The oud dry-down lasts easily 10 hours on clothes without feeling overpowering.',
    isPublished: true,
  },
  {
    id: 'rev-2',
    customerName: 'Ayesha Siddiqui',
    city: 'Karachi',
    productName: 'Rose Damascena — 50ml',
    rating: 5,
    comment:
      'Finally a rose fragrance that feels fresh and sophisticated rather than syrupy. Packaging arrived sealed and well protected.',
    isPublished: true,
  },
  {
    id: 'rev-3',
    customerName: 'Usman Farooq',
    city: 'Islamabad',
    productName: 'Saffron Noir — 100ml',
    rating: 5,
    comment:
      'Tried the Discovery Set first and immediately came back for the 100ml Saffron Noir bottle. Rich winter scent with great projection.',
    isPublished: true,
  },
];
