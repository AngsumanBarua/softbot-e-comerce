// ==========================================
// Application Models & Interfaces
// ==========================================

/** User roles enum */
export enum UserRole {
  Admin = 'admin',
  Customer = 'customer'
}

/** Order status enum */
export enum OrderStatus {
  Requested = 'Requested',
  Pending = 'Pending',
  Rejected = 'Rejected',
  Delivered = 'Delivered'
}

/** Offer level enum */
export enum OfferLevel {
  Global = 'global',
  Category = 'category',
  Product = 'product'
}

/** Payment method enum */
export enum PaymentMethod {
  CashOnDelivery = 'Cash on Delivery',
  OnlinePayment = 'Online Payment'
}

/** Delivery zone enum */
export enum DeliveryZone {
  Inside = 'inside',
  Outside = 'outside'
}

/** Toast notification type */
export enum ToastType {
  Success = 'success',
  Error = 'error',
  Info = 'info',
  Warning = 'warning'
}

// ------------------------------------------
// User & Auth
// ------------------------------------------

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  mobile: string;
  address: string;
  role: UserRole;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: Omit<User, 'password'>;
}

export interface GuestInfo {
  name: string;
  mobile: string;
  address: string;
}

// ------------------------------------------
// Category
// ------------------------------------------

export interface Category {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ------------------------------------------
// Product
// ------------------------------------------

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  images: string[];
  categoryIds: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Product with computed offer/discount info */
export interface ProductDisplay extends Product {
  discountedPrice: number;
  discountPercentage: number;
  hasActiveOffer: boolean;
  appliedOffer: Offer | null;
  categoryNames: string[];
}

// ------------------------------------------
// Offer
// ------------------------------------------

export interface Offer {
  id: string;
  level: OfferLevel;
  targetId: string | null; // null for global, categoryId or productId
  discountPercentage: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

// ------------------------------------------
// Cart
// ------------------------------------------

export interface CartItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  discountedPrice: number;
  quantity: number;
  maxQuantity: number;
}

// ------------------------------------------
// Order
// ------------------------------------------

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  unitPrice: number;
  quantity: number;
  total: number;
}

export interface Order {
  id: string;
  referenceNumber: string;
  userId: string | null;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  deliveryAddress: string;
  deliveryZone: DeliveryZone;
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  rejectionNote: string;
  createdAt: string;
  updatedAt: string;
}

// ------------------------------------------
// Settings
// ------------------------------------------

export interface AppSettings {
  regionName: string;
  insideDeliveryCharge: number;
  outsideDeliveryCharge: number;
  minimumOrderAmount: number;
}

// ------------------------------------------
// Toast Notification
// ------------------------------------------

export interface ToastNotification {
  id: string;
  type: ToastType;
  message: string;
  duration: number;
}

// ------------------------------------------
// Pagination
// ------------------------------------------

export interface PaginationResult<T> {
  items: T[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  itemsPerPage: number;
}
