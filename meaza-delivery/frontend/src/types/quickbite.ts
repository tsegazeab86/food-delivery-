export type Language = 'en' | 'am';

export type UserRole = 'customer' | 'owner' | 'rider' | 'admin';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  address: string;
  status: 'Active' | 'Suspended';
  joinedAt: string;
  restaurantId?: string; // For Restaurant Owner role
}

export interface AuthSession {
  user: UserProfile;
  /** Held strictly in React memory for Authorization: Bearer requests; never persisted in localStorage. */
  accessToken: string;
  isPreviewSession: boolean;
}

export interface FoodCategory {
  id: string;
  name: string;
  nameAm?: string;
  slug: string;
  image: string;
  itemCount: number;
}

export interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  nameAm?: string;
  description: string;
  descriptionAm?: string;
  category: string;
  rating: number;
  reviewCount: number;
  estimatedDeliveryTime: string; // e.g. "20-30 min"
  deliveryFee: number;
  minOrder: number;
  isOpen: boolean;
  isFeatured: boolean;
  address: string;
  addressAm?: string;
  image: string;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  nameAm?: string;
  description: string;
  descriptionAm?: string;
  price: number;
  category: string;
  image: string;
  isAvailable: boolean;
  isPopular?: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  restaurantId: string;
  restaurantName: string;
  deliveryFee: number;
  quantity: number;
  note?: string;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  note?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  deliveryInstructions?: string;
  restaurantId: string;
  restaurantName: string;
  restaurantAddress: string;
  riderId?: string;
  riderName?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discountAmount?: number;
  promoCode?: string;
  pointsEarned?: number;
  pointsRedeemed?: number;
  loyaltyDiscountAmount?: number;
  total: number;
  status: OrderStatus;
  paymentMethodLabel: string;
  createdAt: string;
}

export interface RiderProfile {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  status: 'Available' | 'On Delivery' | 'Offline';
  completedDeliveries: number;
  rating: number;
}

export interface PlatformAnalytics {
  totalUsers: number;
  totalRestaurants: number;
  totalOrders: number;
  totalRevenue: number;
}

export type AddressLabel = 'Home' | 'Work' | 'Campus' | 'Other';

export interface SavedAddress {
  id: string;
  label: AddressLabel;
  customLabel?: string;
  street: string;
  instructions?: string;
  isDefault: boolean;
}

export interface Review {
  id: string;
  restaurantId: string;
  orderId?: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PromoCode {
  code: string;
  titleEn: string;
  titleAm: string;
  descriptionEn: string;
  descriptionAm: string;
  discountType: 'fixed' | 'free_delivery' | 'percent';
  value: number;
  maxDiscount?: number;
  minOrder: number;
  badgeEn: string;
  badgeAm: string;
}

export interface AppNotification {
  id: string;
  titleEn: string;
  titleAm: string;
  messageEn: string;
  messageAm: string;
  createdAt: string;
  read: boolean;
  linkTo?: string;
}

export interface PartnerApplication {
  id: string;
  type: 'restaurant' | 'rider';
  applicantName: string;
  phone: string;
  cityArea: string;
  businessOrVehicle: string;
  categoryOrShift: string;
  notes?: string;
  submittedAt: string;
}

export interface SupportInquiry {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  submittedAt: string;
}

export type LoyaltyTier = 'Bronze' | 'Silver' | 'Gold';

export interface LoyaltyTransaction {
  id: string;
  orderId?: string;
  orderNumber?: string;
  type: 'earned' | 'redeemed';
  points: number;
  etbValue?: number;
  descriptionEn: string;
  descriptionAm: string;
  createdAt: string;
}

