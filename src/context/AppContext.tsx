import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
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
} from '../data/sampleData';
import {
  addressApi,
  adminApi,
  authApi,
  favoriteApi,
  notificationApi,
  orderApi,
  partnerApi,
  restaurantApi,
  reviewApi,
  riderApi,
  setAuthToken,
  supportApi,
  systemApi,
} from '../services/api';
import type {
  AppNotification,
  AuthSession,
  CartItem,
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
} from '../types/quickbite';
import {
  calculateLoyaltyDiscountETB,
  calculatePointsEarned,
  getMaxRedeemablePoints,
} from '../utils/loyalty';
import { useLanguage } from './LanguageContext';
import { localizeOrderStatus } from '../i18n/translations';

interface AppContextValue {
  session: AuthSession | null;
  loginAsPreviewRole: (
    role: UserRole,
    customUser?: Partial<UserProfile>,
    serverToken?: string,
  ) => void;
  logout: () => void;
  updateCurrentProfile: (patch: Partial<UserProfile>) => Promise<void>;

  categories: FoodCategory[];
  addCategory: (name: string) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;

  restaurants: Restaurant[];
  toggleRestaurantOpen: (restaurantId: string) => Promise<void>;
  addRestaurant: (rest: Omit<Restaurant, 'id' | 'rating' | 'reviewCount'>) => Promise<void>;

  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => Promise<void>;
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => Promise<void>;
  deleteMenuItem: (id: string) => Promise<void>;

  // Favorites
  favoriteRestaurantIds: string[];
  favoriteMenuItemIds: string[];
  toggleFavoriteRestaurant: (restaurantId: string) => Promise<void>;
  toggleFavoriteMenuItem: (menuItemId: string) => Promise<void>;
  isFavoriteRestaurant: (restaurantId: string) => boolean;
  isFavoriteMenuItem: (menuItemId: string) => boolean;

  // Reviews
  reviews: Review[];
  addReview: (payload: Omit<Review, 'id' | 'createdAt'>) => Promise<void>;

  // Promos, Loyalty & Cart
  promos: PromoCode[];
  appliedPromoCode: string | null;
  applyPromoCode: (rawCode: string) => { ok: boolean; message: string };
  removePromoCode: () => void;
  loyaltyTransactions: LoyaltyTransaction[];
  loyaltyPointsBalance: number;
  loyaltyLifetimeEarned: number;
  redeemedPoints: number;
  maxRedeemablePoints: number;
  cartLoyaltyDiscount: number;
  estimatedPointsEarned: number;
  applyLoyaltyPoints: (points: number) => void;
  clearLoyaltyPoints: () => void;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartDiscount: number;
  cartDeliveryFee: number;
  cartTotal: number;
  addToCart: (item: MenuItem, restaurant: Restaurant, note?: string) => { ok: boolean; error?: string };
  removeFromCart: (menuItemId: string) => void;
  increaseQty: (menuItemId: string) => void;
  decreaseQty: (menuItemId: string) => void;
  clearCart: () => void;

  // Orders
  orders: Order[];
  lastPlacedOrderId: string | null;
  placeOrder: (details: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    deliveryInstructions?: string;
    paymentMethodLabel: string;
  }) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  updateOrderStatus: (orderId: string, status: OrderStatus, roleScope?: UserRole) => Promise<void>;
  assignRiderToOrder: (orderId: string, riderId: string) => Promise<void>;

  // Saved Addresses
  savedAddresses: SavedAddress[];
  addSavedAddress: (addr: Omit<SavedAddress, 'id'>) => Promise<void>;
  deleteSavedAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;

  // Notifications
  notifications: AppNotification[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  pushNotification: (notif: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => void;

  // Partner & Support
  partnerApplications: PartnerApplication[];
  submitPartnerApplication: (app: Omit<PartnerApplication, 'id' | 'submittedAt'>) => Promise<void>;
  supportInquiries: SupportInquiry[];
  submitSupportInquiry: (inq: Omit<SupportInquiry, 'id' | 'submittedAt'>) => Promise<void>;

  users: UserProfile[];
  toggleUserStatus: (userId: string) => Promise<void>;
  riders: RiderProfile[];
  updateRiderStatus: (riderId: string, status: RiderProfile['status']) => Promise<void>;

  searchQuery: string;
  setSearchQuery: (q: string) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang } = useLanguage();
  const [session, setSession] = useState<AuthSession | null>(null);
  const authEpochRef = useRef(0);

  const [categories, setCategories] = useState<FoodCategory[]>(SAMPLE_CATEGORIES);
  const [restaurants, setRestaurants] = useState<Restaurant[]>(SAMPLE_RESTAURANTS);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(SAMPLE_MENU_ITEMS);
  const [orders, setOrders] = useState<Order[]>(SAMPLE_ORDERS);
  const [users, setUsers] = useState<UserProfile[]>(SAMPLE_USERS);
  const [riders, setRiders] = useState<RiderProfile[]>(SAMPLE_RIDERS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastPlacedOrderId, setLastPlacedOrderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const [favoriteRestaurantIds, setFavoriteRestaurantIds] = useState<string[]>(['rest-1', 'rest-5']);
  const [favoriteMenuItemIds, setFavoriteMenuItemIds] = useState<string[]>(['menu-1', 'menu-7']);
  const [reviews, setReviews] = useState<Review[]>(SAMPLE_REVIEWS);
  const [promos, setPromos] = useState<PromoCode[]>(SAMPLE_PROMOS);
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [loyaltyTransactions, setLoyaltyTransactions] = useState<LoyaltyTransaction[]>(
    SAMPLE_LOYALTY_TRANSACTIONS,
  );
  const [requestedRedeemedPoints, setRequestedRedeemedPoints] = useState<number>(0);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>(SAMPLE_SAVED_ADDRESSES);
  const [notifications, setNotifications] = useState<AppNotification[]>(SAMPLE_NOTIFICATIONS);
  const [partnerApplications, setPartnerApplications] = useState<PartnerApplication[]>([]);
  const [supportInquiries, setSupportInquiries] = useState<SupportInquiry[]>([]);

  useEffect(() => {
    let active = true;
    systemApi.bootstrap().then((res) => {
      if (!active || !res.ok || !res.data) return;
      const d = res.data;
      setUsers(d.users);
      setCategories(d.categories);
      setRestaurants(d.restaurants);
      setMenuItems(d.menuItems);
      setOrders(d.orders);
      setReviews(d.reviews);
      setPromos(d.promos);
      setRiders(d.riders);
      setSavedAddresses(d.savedAddresses);
      setNotifications(d.notifications);
      setLoyaltyTransactions(d.loyalty.transactions);
      setPartnerApplications(d.partnerApplications);
      setSupportInquiries(d.supportInquiries);
      setFavoriteRestaurantIds(d.favoriteRestaurantIds);
      setFavoriteMenuItemIds(d.favoriteMenuItemIds);
    });
    return () => {
      active = false;
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const pushNotification = (notif: Omit<AppNotification, 'id' | 'createdAt' | 'read'>) => {
    setNotifications((prev) => [
      {
        ...notif,
        id: `notif-${Date.now()}`,
        createdAt: new Date().toISOString(),
        read: false,
      },
      ...prev,
    ]);
  };

  const markNotificationRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await notificationApi.markRead(id);
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await notificationApi.markAllRead();
  };

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const loginAsPreviewRole = (
    role: UserRole,
    customUser?: Partial<UserProfile>,
    serverToken?: string,
  ) => {
    const epoch = ++authEpochRef.current;
    const matched = users.find((u) => u.role === role) || users[0];
    const user: UserProfile = {
      ...matched,
      ...customUser,
      role,
    };

    if (customUser?.id) {
      setUsers((prev) =>
        prev.some((u) => u.id === user.id)
          ? prev.map((u) => (u.id === user.id ? user : u))
          : [user, ...prev],
      );
    }

    const tokenToUse = serverToken || `preview-session-${role}-${Date.now()}`;
    setAuthToken(tokenToUse);
    setSession({
      user,
      accessToken: tokenToUse,
      isPreviewSession: !serverToken,
    });

    if (!serverToken) {
      void authApi.previewRole(role).then((res) => {
        if (authEpochRef.current !== epoch || !res.ok || !res.data) return;
        setAuthToken(res.data.accessToken);
        setSession({
          user: customUser ? { ...res.data.user, ...customUser, role } : res.data.user,
          accessToken: res.data.accessToken,
          isPreviewSession: true,
        });
      });
    }
  };

  const logout = () => {
    authEpochRef.current += 1;
    setAuthToken(null);
    setSession(null);
    showToast(lang === 'am' ? 'ከመለያዎ ወጥተዋል' : 'Signed out');
  };

  const updateCurrentProfile = async (patch: Partial<UserProfile>) => {
    if (!session) return;
    const res = await authApi.updateProfile(patch);
    const updatedUser = res.ok && res.data ? res.data.user : { ...session.user, ...patch };
    setSession({ ...session, user: updatedUser });
    setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    showToast(lang === 'am' ? 'መገለጫው ዘምኗል' : 'Profile updated');
  };

  const addCategory = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const slug = trimmed.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const tempId = `cat-${Date.now()}`;
    const localEntry: FoodCategory = {
      id: tempId,
      name: trimmed,
      slug,
      image: '/src/assets/images/hero_ethiopian_feast_1796122420832.jpg',
      itemCount: 0,
    };
    setCategories((prev) => [...prev, localEntry]);
    const res = await restaurantApi.addCategory(trimmed);
    if (res.ok && res.data?.category) {
      setCategories((prev) => prev.map((c) => (c.id === tempId ? res.data!.category : c)));
    }
    showToast(lang === 'am' ? `"${trimmed}" ምድብ ታክሏል` : `Category "${trimmed}" added`);
  };

  const deleteCategory = async (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    await restaurantApi.deleteCategory(id);
    showToast(lang === 'am' ? 'ምድቡ ተወግዷል' : 'Category removed');
  };

  const toggleRestaurantOpen = async (restaurantId: string) => {
    setRestaurants((prev) =>
      prev.map((r) => (r.id === restaurantId ? { ...r, isOpen: !r.isOpen } : r)),
    );
    const res = await restaurantApi.toggleRestaurantOpen(restaurantId);
    if (res.ok && res.data?.restaurant) {
      setRestaurants((prev) =>
        prev.map((r) => (r.id === restaurantId ? res.data!.restaurant : r)),
      );
    }
  };

  const addRestaurant = async (rest: Omit<Restaurant, 'id' | 'rating' | 'reviewCount'>) => {
    const tempId = `rest-${Date.now()}`;
    setRestaurants((prev) => [
      {
        ...rest,
        id: tempId,
        rating: 4.8,
        reviewCount: 0,
      },
      ...prev,
    ]);
    const res = await adminApi.createRestaurant(rest);
    if (res.ok && res.data?.restaurant) {
      setRestaurants((prev) => prev.map((r) => (r.id === tempId ? res.data!.restaurant : r)));
    }
    showToast(lang === 'am' ? `"${rest.name}" ተፈጥሯል` : `Restaurant "${rest.name}" created`);
  };

  const addMenuItem = async (item: Omit<MenuItem, 'id'>) => {
    const tempId = `menu-${Date.now()}`;
    setMenuItems((prev) => [{ ...item, id: tempId }, ...prev]);
    const res = await restaurantApi.createMenuItem(item);
    if (res.ok && res.data?.item) {
      setMenuItems((prev) => prev.map((m) => (m.id === tempId ? res.data!.item : m)));
    }
    showToast(lang === 'am' ? `"${item.name}" ወደ ዝርዝር ታክሏል` : `Added "${item.name}" to menu`);
  };

  const updateMenuItem = async (id: string, patch: Partial<MenuItem>) => {
    setMenuItems((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    const res = await restaurantApi.updateMenuItem(id, patch);
    if (res.ok && res.data?.item) {
      setMenuItems((prev) => prev.map((m) => (m.id === id ? res.data!.item : m)));
    }
    showToast(lang === 'am' ? 'ምግቡ ዘምኗል' : 'Menu item updated');
  };

  const deleteMenuItem = async (id: string) => {
    setMenuItems((prev) => prev.filter((m) => m.id !== id));
    await restaurantApi.deleteMenuItem(id);
    showToast(lang === 'am' ? 'ምግቡ ተሰርዟል' : 'Menu item removed');
  };

  const toggleFavoriteRestaurant = async (restaurantId: string) => {
    const exists = favoriteRestaurantIds.includes(restaurantId);
    setFavoriteRestaurantIds((prev) =>
      exists ? prev.filter((id) => id !== restaurantId) : [...prev, restaurantId],
    );
    showToast(
      exists
        ? lang === 'am'
          ? 'ከተወዳጆች ተነስቷል'
          : 'Removed from favorites'
        : lang === 'am'
          ? 'ወደ ተወዳጆች ተቀምጧል'
          : 'Saved to favorites',
    );
    const res = await favoriteApi.toggle('restaurant', restaurantId);
    if (res.ok && res.data) {
      setFavoriteRestaurantIds(res.data.favoriteRestaurantIds);
    }
  };

  const toggleFavoriteMenuItem = async (menuItemId: string) => {
    const exists = favoriteMenuItemIds.includes(menuItemId);
    setFavoriteMenuItemIds((prev) =>
      exists ? prev.filter((id) => id !== menuItemId) : [...prev, menuItemId],
    );
    showToast(
      exists
        ? lang === 'am'
          ? 'ምግቡ ከተወዳጆች ተነስቷል'
          : 'Dish removed from favorites'
        : lang === 'am'
          ? 'ምግቡ ወደ ተወዳጆች ተቀምጧል'
          : 'Dish saved to favorites',
    );
    const res = await favoriteApi.toggle('menuItem', menuItemId);
    if (res.ok && res.data) {
      setFavoriteMenuItemIds(res.data.favoriteMenuItemIds);
    }
  };

  const isFavoriteRestaurant = (restaurantId: string) =>
    favoriteRestaurantIds.includes(restaurantId);

  const isFavoriteMenuItem = (menuItemId: string) => favoriteMenuItemIds.includes(menuItemId);

  const addReview = async (payload: Omit<Review, 'id' | 'createdAt'>) => {
    const tempId = `rev-${Date.now()}`;
    const created: Review = {
      ...payload,
      id: tempId,
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [created, ...prev]);

    setRestaurants((prev) =>
      prev.map((r) => {
        if (r.id !== payload.restaurantId) return r;
        const nextCount = r.reviewCount + 1;
        const nextRating = Number(
          ((r.rating * r.reviewCount + payload.rating) / nextCount).toFixed(1),
        );
        return { ...r, reviewCount: nextCount, rating: nextRating };
      }),
    );

    const res = await reviewApi.createReview(payload);
    if (res.ok && res.data) {
      setReviews((prev) => prev.map((rv) => (rv.id === tempId ? res.data!.review : rv)));
      if (res.data.restaurant) {
        setRestaurants((prev) =>
          prev.map((r) => (r.id === res.data!.restaurant!.id ? res.data!.restaurant! : r)),
        );
      }
    }

    showToast(lang === 'am' ? 'ግምገማዎ ተልኳል፣ እናመሰግናለን!' : 'Review posted. Thank you!');
  };

  const cartCount = useMemo(() => cart.reduce((acc, c) => acc + c.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, c) => acc + c.menuItem.price * c.quantity, 0),
    [cart],
  );
  const rawDeliveryFee = useMemo(() => (cart.length > 0 ? cart[0].deliveryFee : 0), [cart]);

  const activePromo = useMemo(
    () => promos.find((p) => p.code === appliedPromoCode) || null,
    [promos, appliedPromoCode],
  );

  const cartDiscount = useMemo(() => {
    if (!activePromo || cart.length === 0) return 0;
    if (cartSubtotal < activePromo.minOrder) return 0;
    if (activePromo.discountType === 'fixed') {
      return Math.min(activePromo.value, cartSubtotal);
    }
    if (activePromo.discountType === 'percent') {
      const pct = Math.round((cartSubtotal * activePromo.value) / 100);
      return activePromo.maxDiscount ? Math.min(pct, activePromo.maxDiscount) : pct;
    }
    return 0;
  }, [activePromo, cart.length, cartSubtotal]);

  const cartDeliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    if (
      activePromo?.discountType === 'free_delivery' &&
      cartSubtotal >= activePromo.minOrder
    ) {
      return 0;
    }
    return rawDeliveryFee;
  }, [activePromo, cart.length, cartSubtotal, rawDeliveryFee]);

  const loyaltyLifetimeEarned = useMemo(
    () =>
      loyaltyTransactions
        .filter((tx) => tx.type === 'earned')
        .reduce((acc, tx) => acc + tx.points, 0),
    [loyaltyTransactions],
  );

  const loyaltyPointsBalance = useMemo(
    () =>
      Math.max(
        0,
        loyaltyTransactions.reduce(
          (acc, tx) => (tx.type === 'earned' ? acc + tx.points : acc - tx.points),
          0,
        ),
      ),
    [loyaltyTransactions],
  );

  const remainingFoodSubtotal = useMemo(
    () => Math.max(0, cartSubtotal - cartDiscount),
    [cartSubtotal, cartDiscount],
  );

  const maxRedeemablePoints = useMemo(
    () => getMaxRedeemablePoints(loyaltyPointsBalance, remainingFoodSubtotal),
    [loyaltyPointsBalance, remainingFoodSubtotal],
  );

  const redeemedPoints = useMemo(() => {
    if (cart.length === 0 || maxRedeemablePoints === 0) return 0;
    const clamped = Math.min(Math.max(0, requestedRedeemedPoints), maxRedeemablePoints);
    return Math.floor(clamped / 2) * 2;
  }, [cart.length, maxRedeemablePoints, requestedRedeemedPoints]);

  const cartLoyaltyDiscount = useMemo(
    () => calculateLoyaltyDiscountETB(redeemedPoints),
    [redeemedPoints],
  );

  const estimatedPointsEarned = useMemo(
    () => calculatePointsEarned(Math.max(0, remainingFoodSubtotal - cartLoyaltyDiscount)),
    [remainingFoodSubtotal, cartLoyaltyDiscount],
  );

  const applyLoyaltyPoints = (points: number) => {
    const clean = Math.floor(Math.min(Math.max(0, points), maxRedeemablePoints) / 2) * 2;
    setRequestedRedeemedPoints(clean);
  };

  const clearLoyaltyPoints = () => {
    setRequestedRedeemedPoints(0);
  };

  const cartTotal = useMemo(
    () =>
      Math.max(0, cartSubtotal - cartDiscount - cartLoyaltyDiscount + cartDeliveryFee),
    [cartSubtotal, cartDiscount, cartLoyaltyDiscount, cartDeliveryFee],
  );

  const applyPromoCode = (rawCode: string): { ok: boolean; message: string } => {
    const normalized = rawCode.trim().toUpperCase();
    const match = promos.find((p) => p.code === normalized);
    if (!match) {
      return {
        ok: false,
        message:
          lang === 'am'
            ? 'የቅናሽ ኮዱ ትክክል አይደለም። WELCOME50 ወይም FREEDEL ይሞክሩ።'
            : 'Invalid promo code. Try WELCOME50, FREEDEL, or INJIBARA100.',
      };
    }
    if (cart.length > 0 && cartSubtotal < match.minOrder) {
      return {
        ok: false,
        message:
          lang === 'am'
            ? `ይህ ኮድ ቢያንስ ${match.minOrder} ETB ትዕዛዝ ይፈልጋል።`
            : `This promo requires at least ${match.minOrder} ETB subtotal.`,
      };
    }
    setAppliedPromoCode(match.code);
    const msg =
      lang === 'am'
        ? `የቅናሽ ኮድ ${match.code} ተተግብሯል`
        : `Promo code ${match.code} applied`;
    showToast(msg);
    return { ok: true, message: msg };
  };

  const removePromoCode = () => {
    setAppliedPromoCode(null);
    showToast(lang === 'am' ? 'የቅናሽ ኮድ ተነስቷል' : 'Promo code removed');
  };

  const addToCart = (item: MenuItem, restaurant: Restaurant, note?: string) => {
    if (!restaurant.isOpen) {
      return {
        ok: false,
        error:
          lang === 'am'
            ? `${restaurant.nameAm || restaurant.name} በአሁኑ ጊዜ ዝግ ነው።`
            : `${restaurant.name} is currently closed.`,
      };
    }
    if (!item.isAvailable) {
      return {
        ok: false,
        error:
          lang === 'am'
            ? `${item.nameAm || item.name} በአሁኑ ጊዜ አይገኝም።`
            : `${item.name} is currently unavailable.`,
      };
    }
    if (cart.length > 0 && cart[0].restaurantId !== restaurant.id) {
      return {
        ok: false,
        error:
          lang === 'am'
            ? `በጋሪዎ ውስጥ ከ ${cart[0].restaurantName} የተመረጡ ምግቦች አሉ። መጀመሪያ ጋሪዎን ያጽዱ።`
            : `Your cart has items from ${cart[0].restaurantName}. Clear your cart first to order from ${restaurant.name}.`,
      };
    }

    const cleanNote = note?.trim() || undefined;
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItem.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItem.id === item.id
            ? { ...c, quantity: c.quantity + 1, note: cleanNote ?? c.note }
            : c,
        );
      }
      return [
        ...prev,
        {
          menuItem: item,
          restaurantId: restaurant.id,
          restaurantName: restaurant.name,
          deliveryFee: restaurant.deliveryFee,
          quantity: 1,
          note: cleanNote,
        },
      ];
    });
    showToast(
      lang === 'am' ? `${item.nameAm || item.name} ወደ ጋሪ ታክሏል` : `Added ${item.name} to cart`,
    );
    return { ok: true };
  };

  const removeFromCart = (menuItemId: string) => {
    setCart((prev) => prev.filter((c) => c.menuItem.id !== menuItemId));
  };

  const increaseQty = (menuItemId: string) => {
    setCart((prev) =>
      prev.map((c) => (c.menuItem.id === menuItemId ? { ...c, quantity: c.quantity + 1 } : c)),
    );
  };

  const decreaseQty = (menuItemId: string) => {
    setCart((prev) =>
      prev
        .map((c) => (c.menuItem.id === menuItemId ? { ...c, quantity: c.quantity - 1 } : c))
        .filter((c) => c.quantity > 0),
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedPromoCode(null);
    setRequestedRedeemedPoints(0);
  };

  const placeOrder = async (details: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    deliveryInstructions?: string;
    paymentMethodLabel: string;
  }): Promise<{ ok: boolean; order?: Order; error?: string }> => {
    if (cart.length === 0) {
      return { ok: false, error: lang === 'am' ? 'ጋሪዎ ባዶ ነው።' : 'Your cart is empty.' };
    }
    const restaurant = restaurants.find((r) => r.id === cart[0].restaurantId);
    if (!restaurant) {
      return { ok: false, error: lang === 'am' ? 'ሬስቶራንቱ አልተገኘም።' : 'Restaurant not found.' };
    }

    const apiRes = await orderApi.placeOrder({
      customerName: details.customerName,
      customerPhone: details.customerPhone,
      restaurantId: restaurant.id,
      deliveryAddress: details.deliveryAddress,
      deliveryInstructions: details.deliveryInstructions,
      paymentMethodLabel: details.paymentMethodLabel,
      promoCode: appliedPromoCode || undefined,
      redeemedPoints: redeemedPoints > 0 ? redeemedPoints : undefined,
      items: cart.map((c) => ({
        menuItemId: c.menuItem.id,
        quantity: c.quantity,
        note: c.note,
      })),
    });

    if (apiRes.ok && apiRes.data?.order) {
      const serverOrder = apiRes.data.order;
      setOrders((prev) => [serverOrder, ...prev]);
      setLastPlacedOrderId(serverOrder.id);
      if (apiRes.data.loyalty?.transactions) {
        setLoyaltyTransactions(apiRes.data.loyalty.transactions);
      }
      setCart([]);
      setAppliedPromoCode(null);
      setRequestedRedeemedPoints(0);

      const earnedPoints = serverOrder.pointsEarned || 0;
      pushNotification({
        titleEn: `Order ${serverOrder.orderNumber} received`,
        titleAm: `ትዕዛዝ ${serverOrder.orderNumber} ደርሷል`,
        messageEn:
          earnedPoints > 0
            ? `${restaurant.name} received your ${serverOrder.total} ETB order (+${earnedPoints} loyalty pts).`
            : `${restaurant.name} has received your order for ${serverOrder.total} ETB.`,
        messageAm:
          earnedPoints > 0
            ? `${restaurant.nameAm || restaurant.name} የ ${serverOrder.total} ETB ትዕዛዝዎን ተቀብሏል (+${earnedPoints} ነጥብ)።`
            : `${restaurant.nameAm || restaurant.name} የ ${serverOrder.total} ETB ትዕዛዝዎን ተቀብሏል።`,
        linkTo: '/orders',
      });
      showToast(
        lang === 'am'
          ? `ትዕዛዝ ${serverOrder.orderNumber} ተልኳል (+${earnedPoints} ነጥብ)`
          : `Order ${serverOrder.orderNumber} placed (+${earnedPoints} pts)`,
      );
      return { ok: true, order: serverOrder };
    }

    if (!apiRes.requiresBackendIntegration) {
      return {
        ok: false,
        error: apiRes.error || (lang === 'am' ? 'ትዕዛዙን ማስገባት አልተቻለም።' : 'Could not place order.'),
      };
    }

    // Network offline fallback
    const totalDiscount =
      cartDiscount +
      (activePromo?.discountType === 'free_delivery' && cartSubtotal >= activePromo.minOrder
        ? rawDeliveryFee
        : 0);

    const orderNumber = `QB-${Math.floor(1000 + Math.random() * 8999)}`;
    const orderId = `ord-${Date.now()}`;
    const nowIso = new Date().toISOString();
    const earnedPoints = estimatedPointsEarned;
    const usedPoints = redeemedPoints;
    const loyaltyDiscount = cartLoyaltyDiscount;

    const order: Order = {
      id: orderId,
      orderNumber,
      customerId: session?.user.id || 'guest-preview',
      customerName: details.customerName,
      customerPhone: details.customerPhone,
      deliveryAddress: details.deliveryAddress,
      deliveryInstructions: details.deliveryInstructions,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      restaurantAddress: restaurant.address,
      riderId: riders[0]?.id,
      riderName: riders[0]?.name,
      items: cart.map((c) => ({
        menuItemId: c.menuItem.id,
        name: c.menuItem.name,
        quantity: c.quantity,
        unitPrice: c.menuItem.price,
        lineTotal: Number((c.menuItem.price * c.quantity).toFixed(2)),
        note: c.note,
      })),
      subtotal: Number(cartSubtotal.toFixed(2)),
      deliveryFee: Number(cartDeliveryFee.toFixed(2)),
      discountAmount: cartDiscount > 0 ? cartDiscount : undefined,
      promoCode: totalDiscount > 0 && activePromo ? activePromo.code : undefined,
      pointsEarned: earnedPoints > 0 ? earnedPoints : undefined,
      pointsRedeemed: usedPoints > 0 ? usedPoints : undefined,
      loyaltyDiscountAmount: loyaltyDiscount > 0 ? loyaltyDiscount : undefined,
      total: Number(cartTotal.toFixed(2)),
      status: 'Pending',
      paymentMethodLabel: details.paymentMethodLabel,
      createdAt: nowIso,
    };

    const newLoyaltyTxs: LoyaltyTransaction[] = [];
    if (earnedPoints > 0) {
      newLoyaltyTxs.push({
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
      newLoyaltyTxs.push({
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
    if (newLoyaltyTxs.length > 0) {
      setLoyaltyTransactions((prev) => [...newLoyaltyTxs, ...prev]);
    }

    setOrders((prev) => [order, ...prev]);
    setLastPlacedOrderId(order.id);
    setCart([]);
    setAppliedPromoCode(null);
    setRequestedRedeemedPoints(0);

    pushNotification({
      titleEn: `Order ${order.orderNumber} received`,
      titleAm: `ትዕዛዝ ${order.orderNumber} ደርሷል`,
      messageEn:
        earnedPoints > 0
          ? `${restaurant.name} received your ${order.total} ETB order (+${earnedPoints} loyalty pts).`
          : `${restaurant.name} has received your order for ${order.total} ETB.`,
      messageAm:
        earnedPoints > 0
          ? `${restaurant.nameAm || restaurant.name} የ ${order.total} ETB ትዕዛዝዎን ተቀብሏል (+${earnedPoints} ነጥብ)።`
          : `${restaurant.nameAm || restaurant.name} የ ${order.total} ETB ትዕዛዝዎን ተቀብሏል።`,
      linkTo: '/orders',
    });

    showToast(
      lang === 'am'
        ? `ትዕዛዝ ${order.orderNumber} ተልኳል (+${earnedPoints} ነጥብ)`
        : `Order ${order.orderNumber} placed (+${earnedPoints} pts)`,
    );
    return { ok: true, order };
  };

  const updateOrderStatus = async (
    orderId: string,
    status: OrderStatus,
    roleScope?: UserRole,
  ) => {
    const target = orders.find((o) => o.id === orderId);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    const scope = roleScope || session?.user.role || 'owner';
    const res = await orderApi.updateOrderStatus(orderId, status, scope);
    if (res.ok && res.data?.order) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data!.order : o)));
    }
    if (target) {
      const restMatch = restaurants.find((r) => r.id === target.restaurantId);
      const restNameAm = restMatch?.nameAm || target.restaurantName;
      const statusAm = localizeOrderStatus(status, 'am');
      pushNotification({
        titleEn: `Order ${target.orderNumber}: ${status}`,
        titleAm: `ትዕዛዝ ${target.orderNumber}፡ ${statusAm}`,
        messageEn: `Your order from ${target.restaurantName} is now ${status}.`,
        messageAm: `ከ ${restNameAm} ያዘዙት ትዕዛዝ አሁን "${statusAm}" ደረጃ ላይ ነው።`,
        linkTo: '/orders',
      });
    }
    showToast(
      lang === 'am'
        ? `የትዕዛዝ ሁኔታ ወደ ${localizeOrderStatus(status, 'am')} ተቀይሯል`
        : `Order status updated to ${status}`,
    );
  };

  const assignRiderToOrder = async (orderId: string, riderId: string) => {
    const rider = riders.find((r) => r.id === riderId);
    if (!rider) return;
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, riderId: rider.id, riderName: rider.name } : o,
      ),
    );
    const res = await adminApi.assignRider(orderId, riderId);
    if (res.ok && res.data?.order) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data!.order : o)));
    }
    showToast(
      lang === 'am' ? `አድራሽ ${rider.name} ተመድቧል` : `Assigned ${rider.name} to order`,
    );
  };

  const addSavedAddress = async (addr: Omit<SavedAddress, 'id'>) => {
    const tempId = `addr-${Date.now()}`;
    setSavedAddresses((prev) => {
      const base = addr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [{ ...addr, id: tempId }, ...base];
    });
    const res = await addressApi.saveAddress(addr);
    if (res.ok && res.data?.address) {
      setSavedAddresses((prev) => prev.map((a) => (a.id === tempId ? res.data!.address : a)));
    }
    showToast(lang === 'am' ? 'አድራሻው ተቀምጧል' : 'Delivery address saved');
  };

  const deleteSavedAddress = async (id: string) => {
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
    await addressApi.deleteAddress(id);
    showToast(lang === 'am' ? 'አድራሻው ተሰርዟል' : 'Address removed');
  };

  const setDefaultAddress = async (id: string) => {
    setSavedAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    const res = await addressApi.setDefault(id);
    if (res.ok && res.data?.savedAddresses) {
      setSavedAddresses(res.data.savedAddresses);
    }
    showToast(lang === 'am' ? 'ዋና አድራሻ ተቀይሯል' : 'Default address updated');
  };

  const submitPartnerApplication = async (app: Omit<PartnerApplication, 'id' | 'submittedAt'>) => {
    const tempId = `part-${Date.now()}`;
    const entry: PartnerApplication = {
      ...app,
      id: tempId,
      submittedAt: new Date().toISOString(),
    };
    setPartnerApplications((prev) => [entry, ...prev]);
    const res = await partnerApi.apply(app);
    if (res.ok && res.data?.application) {
      setPartnerApplications((prev) =>
        prev.map((a) => (a.id === tempId ? res.data!.application : a)),
      );
    }
    pushNotification({
      titleEn: 'Partner application recorded',
      titleAm: 'የአጋርነት ማመልከቻ ተመዝግቧል',
      messageEn: `${app.businessOrVehicle} submitted a ${app.type} application.`,
      messageAm: `${app.businessOrVehicle} የ${app.type === 'restaurant' ? 'ሬስቶራንት' : 'አድራሽ'} ማመልከቻ ልኳል።`,
      linkTo: '/partner',
    });
    showToast(lang === 'am' ? 'ማመልከቻዎ ተልኳል' : 'Application submitted');
  };

  const submitSupportInquiry = async (inq: Omit<SupportInquiry, 'id' | 'submittedAt'>) => {
    const tempId = `sup-${Date.now()}`;
    const entry: SupportInquiry = {
      ...inq,
      id: tempId,
      submittedAt: new Date().toISOString(),
    };
    setSupportInquiries((prev) => [entry, ...prev]);
    const res = await supportApi.submitInquiry(inq);
    if (res.ok && res.data?.inquiry) {
      setSupportInquiries((prev) => prev.map((i) => (i.id === tempId ? res.data!.inquiry : i)));
    }
    pushNotification({
      titleEn: 'Support ticket received',
      titleAm: 'የድጋፍ መልዕክት ደርሷል',
      messageEn: `We logged your inquiry regarding "${inq.topic}".`,
      messageAm: `ስለ "${inq.topic}" የላኩት መልዕክት ተመዝግቧል።`,
      linkTo: '/contact',
    });
    showToast(lang === 'am' ? 'መልዕክትዎ ተልኳል' : 'Message sent');
  };

  const toggleUserStatus = async (userId: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'Active' ? 'Suspended' : 'Active' } : u,
      ),
    );
    const res = await adminApi.toggleUserStatus(userId);
    if (res.ok && res.data?.user) {
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.data!.user : u)));
    }
  };

  const updateRiderStatus = async (riderId: string, status: RiderProfile['status']) => {
    setRiders((prev) => prev.map((r) => (r.id === riderId ? { ...r, status } : r)));
    const res = await riderApi.updateStatus(riderId, status);
    if (res.ok && res.data?.rider) {
      setRiders((prev) => prev.map((r) => (r.id === riderId ? res.data!.rider : r)));
    }
  };

  return (
    <AppContext.Provider
      value={{
        session,
        loginAsPreviewRole,
        logout,
        updateCurrentProfile,
        categories,
        addCategory,
        deleteCategory,
        restaurants,
        toggleRestaurantOpen,
        addRestaurant,
        menuItems,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        favoriteRestaurantIds,
        favoriteMenuItemIds,
        toggleFavoriteRestaurant,
        toggleFavoriteMenuItem,
        isFavoriteRestaurant,
        isFavoriteMenuItem,
        reviews,
        addReview,
        promos,
        appliedPromoCode,
        applyPromoCode,
        removePromoCode,
        loyaltyTransactions,
        loyaltyPointsBalance,
        loyaltyLifetimeEarned,
        redeemedPoints,
        maxRedeemablePoints,
        cartLoyaltyDiscount,
        estimatedPointsEarned,
        applyLoyaltyPoints,
        clearLoyaltyPoints,
        cart,
        cartCount,
        cartSubtotal,
        cartDiscount,
        cartDeliveryFee,
        cartTotal,
        addToCart,
        removeFromCart,
        increaseQty,
        decreaseQty,
        clearCart,
        orders,
        lastPlacedOrderId,
        placeOrder,
        updateOrderStatus,
        assignRiderToOrder,
        savedAddresses,
        addSavedAddress,
        deleteSavedAddress,
        setDefaultAddress,
        notifications,
        unreadNotificationCount,
        markNotificationRead,
        markAllNotificationsRead,
        pushNotification,
        partnerApplications,
        submitPartnerApplication,
        supportInquiries,
        submitSupportInquiry,
        users,
        toggleUserStatus,
        riders,
        updateRiderStatus,
        searchQuery,
        setSearchQuery,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
