export type PaymentMethod = 'cod' | 'bank_transfer' | 'card';
export type DeliveryMethod = 'standard' | 'express';
export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  displayOrder: number;
  isFeatured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  categoryName: string;
  price: number;
  salePrice: number;
  stock: number;
  inStock: boolean;
  imageUrl: string;
  sizes: string[];
  colors: string[];
  isNewArrival: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isSpecialOffer: boolean;
  ratingAvg?: number;
  reviewCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Offer {
  id: string;
  title: string;
  code: string;
  discountPercent: number;
  minOrderAmount: number;
  description?: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  city?: string;
  address?: string;
  postalCode?: string;
  wishlist: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderItem {
  productId: string;
  name: string;
  imageUrl: string;
  price: number;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingCity: string;
  shippingAddress: string;
  postalCode?: string;
  deliveryNotes?: string;
  paymentMethod: PaymentMethod;
  deliveryMethod: DeliveryMethod;
  promoCode?: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OrderTracking {
  orderNumber: string;
  orderId: string;
  userId: string;
  status: OrderStatus;
  deliveryMethod: DeliveryMethod;
  itemCount: number;
  totalAmount: number;
  estimatedDelivery: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  whatsappNumber: string;
  announcementText: string;
  freeShippingThreshold: number;
  standardShippingFee: number;
  expressShippingFee: number;
  updatedAt?: unknown;
}

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  categoryName: string;
  imageUrl: string;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
  maxStock: number;
}
