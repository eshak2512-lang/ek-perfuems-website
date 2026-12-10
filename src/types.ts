export type FragranceCategory =
  | 'Oud & Woody'
  | 'Amber & Oriental'
  | 'Floral & Musk'
  | 'Fresh & Citrus'
  | 'Discovery Sets';

export type CollectionTag = 'Featured' | 'Best Seller' | 'New Arrival' | 'Signature';

export type ConcentrationType = 'Extrait de Parfum' | 'Eau de Parfum' | 'Attar Oil';

export interface ProductVariant {
  size: string;
  pricePkr: number;
  stock: number;
}

export interface FragranceNotes {
  top: string;
  heart: string;
  base: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: FragranceCategory;
  collectionTag: CollectionTag;
  concentration: ConcentrationType;
  description: string;
  notes: FragranceNotes;
  imageUrl: string;
  variants: ProductVariant[];
  basePricePkr: number;
  totalStock: number;
  isActive: boolean;
  isCatalogFallback?: boolean;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  subtitle: string;
  imageUrl: string;
  size: string;
  unitPricePkr: number;
  quantity: number;
  maxStock: number;
}

export type PaymentMethod = 'Cash on Delivery' | 'Bank Transfer';
export type PaymentStatus = 'Pending' | 'Awaiting Verification' | 'Paid';
export type OrderStatus = 'Pending' | 'Confirmed' | 'Dispatched' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  notes: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  items: OrderItem[];
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Inquiry {
  id: string;
  name: string;
  contact: string;
  message: string;
  status: 'New' | 'Reviewed';
  createdAt?: unknown;
}

export interface Review {
  id: string;
  customerName: string;
  city: string;
  productName: string;
  rating: number;
  comment: string;
  isPublished: boolean;
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop' }
  | { page: 'product'; slug: string }
  | { page: 'checkout' }
  | { page: 'contact' }
  | { page: 'admin' };
