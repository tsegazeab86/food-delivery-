import crypto from 'crypto';
import fs from 'fs';
import os from 'os';
import path from 'path';
import type {
  AppNotification,
  FoodCategory,
  LoyaltyTransaction,
  MenuItem,
  Order,
  OrderStatus,
  PartnerApplication,
  PromoCode,
  Restaurant,
  Review,
  RiderProfile,
  SavedAddress,
  SupportInquiry,
  UserProfile,
  UserRole,
} from '../frontend/src/types/quickbite';
import {
  SAMPLE_CATEGORIES,
  SAMPLE_LOYALTY_TRANSACTIONS,
  SAMPLE_MENU_ITEMS,
  SAMPLE_NOTIFICATIONS,
  SAMPLE_ORDERS,
  SAMPLE_PROMOS,
  SAMPLE_RESTAURANTS,
  SAMPLE_REVIEWS,
  SAMPLE_RIDERS,
  SAMPLE_SAVED_ADDRESSES,
  SAMPLE_USERS,
} from '../frontend/src/data/sampleData';
import {
  calculateLoyaltyDiscountETB,
  calculatePointsEarned,
  getMaxRedeemablePoints,
} from '../frontend/src/utils/loyalty';

export interface StoredUser extends UserProfile {
  passwordHash: string;
}

export interface StoreState {
  users: StoredUser[];
  categories: FoodCategory[];
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  orders: Order[];
  reviews: Review[];
  promos: PromoCode[];
  riders: RiderProfile[];
  savedAddresses: SavedAddress[];
  notifications: AppNotification[];
  loyaltyTransactions: LoyaltyTransaction[];
  partnerApplications: PartnerApplication[];
  supportInquiries: SupportInquiry[];
  favoriteRestaurantIds: string[];
  favoriteMenuItemIds: string[];
}

const STORE_FILE = path.join(os.tmpdir(), 'quickbite-runtime-store-v1.json');
const TOKEN_SECRET =
  process.env.JWT_SECRET || crypto.createHash('sha256').update(`qb:${process.cwd()}`).digest('hex');

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function signAccessToken(user: UserProfile): string {
  const payload = {
    sub: user.id,
    role: user.role,
    email: user.email,
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAccessToken(
  token: string,
): { sub: string; role: UserRole; email: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(encoded).digest('base64url');
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expected);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null;
    }
    const decoded = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sub: string;
      role: UserRole;
      email: string;
      exp: number;
    };
    if (!decoded.sub || decoded.exp < Date.now()) return null;
    return { sub: decoded.sub, role: decoded.role, email: decoded.email };
  } catch {
    return null;
  }
}

export function sanitizeUser(user: StoredUser): UserProfile {
  const { passwordHash: _omitted, ...publicUser } = user;
  return publicUser;
}

function createInitialState(): StoreState {
  const seedDigest = crypto.randomBytes(12).toString('hex');
  return {
    users: SAMPLE_USERS.map((u) => ({
      ...u,
      passwordHash: hashPassword(`seed-${u.id}-${seedDigest}`),
    })),
    categories: [...SAMPLE_CATEGORIES],
    restaurants: [...SAMPLE_RESTAURANTS],
    menuItems: [...SAMPLE_MENU_ITEMS],
    orders: [...SAMPLE_ORDERS],
    reviews: [...SAMPLE_REVIEWS],
    promos: [...SAMPLE_PROMOS],
    riders: [...SAMPLE_RIDERS],
    savedAddresses: [...SAMPLE_SAVED_ADDRESSES],
    notifications: [...SAMPLE_NOTIFICATIONS],
    loyaltyTransactions: [...SAMPLE_LOYALTY_TRANSACTIONS],
    partnerApplications: [],
    supportInquiries: [],
    favoriteRestaurantIds: ['rest-1', 'rest-5'],
    favoriteMenuItemIds: ['menu-1', 'menu-7'],
  };
}

function loadStore(): StoreState {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as StoreState;
      if (parsed && Array.isArray(parsed.restaurants) && Array.isArray(parsed.orders)) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh seeded store if corrupt
  }
  const fresh = createInitialState();
  saveStore(fresh);
  return fresh;
}

export const store: StoreState = loadStore();

export function saveStore(target: StoreState = store) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(target, null, 2), 'utf8');
  } catch {
    // Non-fatal in read-only filesystems
  }
}

export function computeLoyaltySummary() {
  const lifetimeEarned = store.loyaltyTransactions
    .filter((tx) => tx.type === 'earned')
    .reduce((acc, tx) => acc + tx.points, 0);
  const balance = Math.max(
    0,
    store.loyaltyTransactions.reduce(
      (acc, tx) => (tx.type === 'earned' ? acc + tx.points : acc - tx.points),
      0,
    ),
  );
  return {
    balance,
    lifetimeEarned,
    transactions: store.loyaltyTransactions,
  };
}

export function evaluatePromo(code: string | undefined, subtotal: number, deliveryFee: number) {
  if (!code) {
    return { promo: null, discount: 0, finalDeliveryFee: deliveryFee };
  }
  const normalized = code.trim().toUpperCase();
  const promo = store.promos.find((p) => p.code === normalized) || null;
  if (!promo || subtotal < promo.minOrder) {
    return { promo: null, discount: 0, finalDeliveryFee: deliveryFee };
  }
  let discount = 0;
  let finalDeliveryFee = deliveryFee;
  if (promo.discountType === 'fixed') {
    discount = Math.min(promo.value, subtotal);
  } else if (promo.discountType === 'percent') {
    const pct = Math.round((subtotal * promo.value) / 100);
    discount = promo.maxDiscount ? Math.min(pct, promo.maxDiscount) : pct;
  } else if (promo.discountType === 'free_delivery') {
    finalDeliveryFee = 0;
  }
  return { promo, discount, finalDeliveryFee };
}

export function createOrderOnServer(params: {
  customerId: string;
  customerName: string;
  customerPhone: string;
  restaurantId: string;
  deliveryAddress: string;
  deliveryInstructions?: string;
  paymentMethodLabel: string;
  promoCode?: string;
  redeemedPoints?: number;
  items: { menuItemId: string; quantity: number; note?: string }[];
}): { ok: boolean; error?: string; order?: Order; loyalty?: ReturnType<typeof computeLoyaltySummary> } {
  const restaurant = store.restaurants.find((r) => r.id === params.restaurantId);
  if (!restaurant) {
    return { ok: false, error: 'Restaurant not found.' };
  }
  if (!restaurant.isOpen) {
    return { ok: false, error: `${restaurant.name} is currently closed.` };
  }
  if (!Array.isArray(params.items) || params.items.length === 0) {
    return { ok: false, error: 'Order must contain at least one item.' };
  }

  const orderItems = [];
  let subtotal = 0;

  for (const entry of params.items) {
    const qty = Math.max(1, Math.min(50, Math.floor(Number(entry.quantity) || 0)));
    const menuItem = store.menuItems.find(
      (m) => m.id === entry.menuItemId && m.restaurantId === restaurant.id,
    );
    if (!menuItem || !menuItem.isAvailable) {
      return { ok: false, error: 'One or more selected menu items are unavailable.' };
    }
    const lineTotal = Number((menuItem.price * qty).toFixed(2));
    subtotal += lineTotal;
    orderItems.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      quantity: qty,
      unitPrice: menuItem.price,
      lineTotal,
      note: entry.note?.trim() || undefined,
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  const { promo, discount, finalDeliveryFee } = evaluatePromo(
    params.promoCode,
    subtotal,
    restaurant.deliveryFee,
  );

  const remainingFoodSubtotal = Math.max(0, subtotal - discount);
  const { balance } = computeLoyaltySummary();
  const maxRedeem = getMaxRedeemablePoints(balance, remainingFoodSubtotal);
  const requestedPts = Math.max(0, Math.floor(Number(params.redeemedPoints) || 0));
  const usedPoints = Math.floor(Math.min(requestedPts, maxRedeem) / 2) * 2;
  const loyaltyDiscount = calculateLoyaltyDiscountETB(usedPoints);
  const earnedPoints = calculatePointsEarned(Math.max(0, remainingFoodSubtotal - loyaltyDiscount));
  const total = Number(
    Math.max(0, subtotal - discount - loyaltyDiscount + finalDeliveryFee).toFixed(2),
  );

  const nowIso = new Date().toISOString();
  const orderId = `ord-${Date.now()}`;
  const orderNumber = `QB-${Math.floor(1000 + Math.random() * 8999)}`;

  const order: Order = {
    id: orderId,
    orderNumber,
    customerId: params.customerId,
    customerName: params.customerName.trim(),
    customerPhone: params.customerPhone.trim(),
    deliveryAddress: params.deliveryAddress.trim(),
    deliveryInstructions: params.deliveryInstructions?.trim() || undefined,
    restaurantId: restaurant.id,
    restaurantName: restaurant.name,
    restaurantAddress: restaurant.address,
    riderId: store.riders[0]?.id,
    riderName: store.riders[0]?.name,
    items: orderItems,
    subtotal,
    deliveryFee: Number(finalDeliveryFee.toFixed(2)),
    discountAmount: discount > 0 ? discount : undefined,
    promoCode: promo ? promo.code : undefined,
    pointsEarned: earnedPoints > 0 ? earnedPoints : undefined,
    pointsRedeemed: usedPoints > 0 ? usedPoints : undefined,
    loyaltyDiscountAmount: loyaltyDiscount > 0 ? loyaltyDiscount : undefined,
    total,
    status: 'Pending',
    paymentMethodLabel: params.paymentMethodLabel,
    createdAt: nowIso,
  };

  store.orders.unshift(order);

  const newTxs: LoyaltyTransaction[] = [];
  if (earnedPoints > 0) {
    newTxs.push({
      id: `loy-earn-${Date.now()}`,
      orderId,
      orderNumber,
      type: 'earned',
      points: earnedPoints,
      etbValue: calculateLoyaltyDiscountETB(earnedPoints),
      descriptionEn: `Earned from ${restaurant.name} (${orderNumber})`,
      descriptionAm: `ከ ${restaurant.nameAm || restaurant.name} ትዕዛዝ (${orderNumber}) የተገኘ`,
      createdAt: nowIso,
    });
  }
  if (usedPoints > 0) {
    newTxs.push({
      id: `loy-red-${Date.now() + 1}`,
      orderId,
      orderNumber,
      type: 'redeemed',
      points: usedPoints,
      etbValue: loyaltyDiscount,
      descriptionEn: `Redeemed at checkout (${orderNumber})`,
      descriptionAm: `በክፍያ ጊዜ ጥቅም ላይ የዋለ (${orderNumber})`,
      createdAt: nowIso,
    });
  }
  if (newTxs.length > 0) {
    store.loyaltyTransactions.unshift(...newTxs);
  }

  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    titleEn: `Order ${orderNumber} received`,
    titleAm: `ትዕዛዝ ${orderNumber} ደርሷል`,
    messageEn:
      earnedPoints > 0
        ? `${restaurant.name} received your ${total} ETB order (+${earnedPoints} loyalty pts).`
        : `${restaurant.name} has received your order for ${total} ETB.`,
    messageAm:
      earnedPoints > 0
        ? `${restaurant.nameAm || restaurant.name} የ ${total} ETB ትዕዛዝዎን ተቀብሏል (+${earnedPoints} ነጥብ)።`
        : `${restaurant.nameAm || restaurant.name} የ ${total} ETB ትዕዛዝዎን ተቀብሏል።`,
    createdAt: nowIso,
    read: false,
    linkTo: '/orders',
  });

  saveStore();
  return { ok: true, order, loyalty: computeLoyaltySummary() };
}

export function updateOrderStatusOnServer(orderId: string, status: OrderStatus) {
  const order = store.orders.find((o) => o.id === orderId);
  if (!order) return null;
  order.status = status;
  store.notifications.unshift({
    id: `notif-${Date.now()}`,
    titleEn: `Order ${order.orderNumber}: ${status}`,
    titleAm: `ትዕዛዝ ${order.orderNumber} ሁኔታ ተቀይሯል`,
    messageEn: `Your order from ${order.restaurantName} is now ${status}.`,
    messageAm: `ከ ${order.restaurantName} ያዘዙት ትዕዛዝ አሁን "${status}" ደረጃ ላይ ነው።`,
    createdAt: new Date().toISOString(),
    read: false,
    linkTo: '/orders',
  });
  saveStore();
  return order;
}
