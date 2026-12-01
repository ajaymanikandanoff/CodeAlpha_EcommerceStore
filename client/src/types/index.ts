export type Role = 'user' | 'admin'

export interface User {
  id?: string
  _id?: string
  name: string
  email: string
  role: Role
  avatar?: string
  phone?: string
  isBlocked?: boolean
  createdAt?: string
}

export interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  image?: string
  icon?: string
  productCount?: number
}

export interface Specification {
  key: string
  value: string
}

export interface Product {
  _id: string
  name: string
  slug: string
  description?: string
  shortDescription?: string
  price: number
  compareAtPrice?: number
  category: Category | string
  brand?: string
  images: string[]
  stock: number
  features?: string[]
  specifications?: Specification[]
  tags?: string[]
  isFeatured?: boolean
  isActive?: boolean
  badge?: string
  averageRating?: number
  reviewCount?: number
  numReviews?: number
  sold?: number
  createdAt?: string
  updatedAt?: string
}

export interface Review {
  _id: string
  product: string
  user: User | string
  rating: number
  title?: string
  comment: string
  createdAt: string
}

export interface CartItem {
  product: Product
  quantity: number
  _id?: string
}

export interface Cart {
  items: CartItem[]
  subtotal: number
  totalItems: number
}

export interface ShippingAddress {
  fullName: string
  phone: string
  street: string
  city: string
  state: string
  postalCode: string
  country: string
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export interface OrderItem {
  product?: Product | string
  name: string
  image?: string
  price: number
  quantity: number
}

export interface OrderTimelineEvent {
  status: string
  label?: string
  note?: string
  date?: string
  at?: string
}

export interface Order {
  _id: string
  orderNumber?: string
  user?: User | string
  items: OrderItem[]
  shippingAddress: ShippingAddress
  paymentMethod: 'card' | 'cod'
  payment?: { status?: string; transactionId?: string; method?: string }
  subtotal: number
  discount?: number
  tax?: number
  shipping?: number
  total: number
  couponCode?: string
  status: OrderStatus
  timeline?: OrderTimelineEvent[]
  createdAt: string
  updatedAt?: string
}

export interface Coupon {
  _id: string
  code: string
  discountType: 'percent' | 'fixed'
  value: number
  minOrder?: number
  maxDiscount?: number
  expiresAt?: string
  usageLimit?: number
  usedCount?: number
  isActive: boolean
}

export interface Paginated<T> {
  items: T[]
  page: number
  pages: number
  total: number
}

export interface AdminStats {
  totalRevenue: number
  totalOrders: number
  totalProducts: number
  totalUsers: number
  totalSales?: number
  lowStockCount?: number
  recentOrders: Order[]
  salesChart: { month: string; revenue: number; orders: number }[]
  topProducts: Product[]
}

export interface ProductQuery {
  q?: string
  category?: string
  categorySlug?: string
  minPrice?: number | string
  maxPrice?: number | string
  sort?: string
  page?: number
  limit?: number
  rating?: number
  inStock?: boolean
}

export interface CheckoutPayload {
  items: { productId: string; quantity: number }[]
  shippingAddress: ShippingAddress
  paymentMethod: 'card' | 'cod'
  couponCode?: string
  paymentDetails?: { cardNumber?: string; cardHolder?: string }
}
