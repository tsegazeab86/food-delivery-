export type Language = 'am' | 'en';

export interface LocalizedText {
  am: string;
  en: string;
}

export type CategoryId =
  | 'all'
  | 'ethiopian'
  | 'burgers'
  | 'pizza'
  | 'fasting'
  | 'coffee';

export type PaymentMethod = 'telebirr' | 'cbebirr' | 'cash';

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'picked_up'
  | 'delivered';

export interface MenuAddon {
  id: string;
  name: LocalizedText;
  price: number; // ETB
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: LocalizedText;
  description: LocalizedText;
  price: number; // ETB
  category: CategoryId;
  image?: string;
  illustration?: 'buna' | 'tej' | 'juice' | 'sambusa' | 'chechebsa' | 'fries' | 'tiramisu';
  isFasting?: boolean;
  isPopular?: boolean;
  calories?: number;
  spiceOptions?: boolean;
  addons: MenuAddon[];
}

export interface Restaurant {
  id: string;
  name: LocalizedText;
  tagline: LocalizedText;
  neighborhood: LocalizedText;
  cuisine: LocalizedText;
  categories: CategoryId[];
  rating: number;
  reviewCount: number;
  etaMin: number;
  etaMax: number;
  deliveryFee: number; // ETB
  minOrder: number; // ETB
  distanceKm: number;
  coverImage: string;
  isFeatured?: boolean;
  openHours: string;
  menu: MenuItem[];
}

export interface CartItem {
  cartItemId: string;
  menuItem: MenuItem;
  restaurantId: string;
  restaurantName: LocalizedText;
  quantity: number;
  portion: 'regular' | 'large';
  spiceLevel: 'mild' | 'medium' | 'hot';
  selectedAddons: MenuAddon[];
  note: string;
  unitPrice: number;
}

export interface DeliveryAddress {
  id: string;
  label: LocalizedText;
  district: LocalizedText;
  street: LocalizedText;
  buildingNote: LocalizedText;
  coords: { x: number; y: number };
}

export interface CourierMessage {
  id: string;
  sender: 'customer' | 'courier';
  text: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  restaurantId: string;
  restaurantName: LocalizedText;
  restaurantNeighborhood: LocalizedText;
  items: {
    name: LocalizedText;
    quantity: number;
    portion: 'regular' | 'large';
    spiceLevel: 'mild' | 'medium' | 'hot';
    addons: LocalizedText[];
    note: string;
    lineTotal: number;
  }[];
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  promoCode?: string;
  subtotal: number;
  deliveryFee: number;
  serviceFee: number;
  discount: number;
  tip: number;
  total: number;
  status: OrderStatus;
  progress: number; // 0 to 100
  etaMinutes: number;
  createdAt: number;
  courier: {
    name: LocalizedText;
    phone: string;
    vehicle: LocalizedText;
    plate: string;
    rating: number;
  };
  messages: CourierMessage[];
}

export interface PromoValidation {
  valid: boolean;
  code: string;
  discountAmount: number;
  label: LocalizedText;
  error?: LocalizedText;
}
