import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Utensils,
} from 'lucide-react';
import { CATEGORIES, INJIBARA_ADDRESSES, RESTAURANTS } from './data/catalog';
import { t } from './data/translations';
import type {
  CartItem,
  CategoryId,
  DeliveryAddress,
  Language,
  MenuAddon,
  MenuItem,
  Order,
  Restaurant,
} from './types/delivery';
import { FoodImage } from './components/CulinaryArt';
import { DishCustomizeSheet } from './components/DishCustomizeSheet';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { AddressModal } from './components/AddressModal';
import { OrderTrackingView } from './components/OrderTrackingView';

type AppView = 'restaurants' | 'orders' | 'favorites';
type SortMode = 'recommended' | 'fastest' | 'rating';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('meaza_lang');
    return saved === 'en' ? 'en' : 'am';
  });
  const copy = t(lang);

  const [view, setView] = useState<AppView>('restaurants');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [sortMode, setSortMode] = useState<SortMode>('recommended');
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [addresses, setAddresses] = useState<DeliveryAddress[]>(() => {
    try {
      const saved = localStorage.getItem('meaza_injibara_addresses');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return INJIBARA_ADDRESSES;
  });
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() => {
    return localStorage.getItem('meaza_injibara_addr') || INJIBARA_ADDRESSES[0].id;
  });
  const [addressModalOpen, setAddressModalOpen] = useState(false);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('meaza_injibara_favorites');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return ['rest-zengena', 'rest-kosober-cafe'];
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('meaza_injibara_cart');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [customizingDish, setCustomizingDish] = useState<{
    dish: MenuItem;
    restaurant: Restaurant;
  } | null>(null);

  const [pendingCartConflict, setPendingCartConflict] = useState<{
    dish: MenuItem;
    restaurant: Restaurant;
    quantity: number;
    portion: 'regular' | 'large';
    spiceLevel: 'mild' | 'medium' | 'hot';
    selectedAddons: MenuAddon[];
    note: string;
    unitPrice: number;
  } | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('meaza_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('meaza_injibara_addresses', JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    localStorage.setItem('meaza_injibara_addr', selectedAddressId);
  }, [selectedAddressId]);

  useEffect(() => {
    localStorage.setItem('meaza_injibara_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('meaza_injibara_cart', JSON.stringify(cart));
  }, [cart]);

  const fetchOrders = async () => {
    try {
      const res = await fetch('/api/orders');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch {
      // silent retry on next poll
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    const hasActive = orders.some((o) => o.status !== 'delivered');
    if (!hasActive && view !== 'orders') return;
    const timer = window.setInterval(fetchOrders, 3500);
    return () => window.clearInterval(timer);
  }, [orders, view]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const activeAddress = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) || addresses[0],
    [addresses, selectedAddressId],
  );

  const cartRestaurant = useMemo(() => {
    if (cart.length === 0) return null;
    return RESTAURANTS.find((r) => r.id === cart[0].restaurantId) || null;
  }, [cart]);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart],
  );

  const selectedRestaurant = useMemo(
    () => RESTAURANTS.find((r) => r.id === selectedRestaurantId) || null,
    [selectedRestaurantId],
  );

  const popularDishes = useMemo(() => {
    const list: { dish: MenuItem; restaurant: Restaurant }[] = [];
    for (const r of RESTAURANTS) {
      for (const m of r.menu) {
        if (m.isPopular && m.image) {
          list.push({ dish: m, restaurant: r });
        }
      }
    }
    return list;
  }, []);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = RESTAURANTS.filter((r) => {
      if (view === 'favorites' && !favorites.includes(r.id)) return false;
      const matchesCat = activeCategory === 'all' || r.categories.includes(activeCategory);
      if (!matchesCat) return false;
      if (!q) return true;
      const inRest =
        r.name.am.toLowerCase().includes(q) ||
        r.name.en.toLowerCase().includes(q) ||
        r.cuisine.am.toLowerCase().includes(q) ||
        r.cuisine.en.toLowerCase().includes(q) ||
        r.neighborhood.am.toLowerCase().includes(q) ||
        r.neighborhood.en.toLowerCase().includes(q);
      const inMenu = r.menu.some(
        (m) =>
          m.name.am.toLowerCase().includes(q) ||
          m.name.en.toLowerCase().includes(q) ||
          m.description.am.toLowerCase().includes(q) ||
          m.description.en.toLowerCase().includes(q),
      );
      return inRest || inMenu;
    });

    return [...base].sort((a, b) => {
      if (sortMode === 'fastest') return a.etaMin - b.etaMin;
      if (sortMode === 'rating') return b.rating - a.rating;
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) || b.rating - a.rating;
    });
  }, [activeCategory, favorites, searchQuery, sortMode, view]);

  // Compute current active step (1 to 4) for the step-by-step interactive workflow
  const currentStep = useMemo(() => {
    if (view === 'orders' || orders.some((o) => o.status !== 'delivered')) return 4;
    if (cartOpen || cartItemCount > 0) return 3;
    if (customizingDish || selectedRestaurant) return 2;
    return 1;
  }, [cartItemCount, cartOpen, customizingDish, orders, selectedRestaurant, view]);

  const toggleFavorite = (e: React.MouseEvent, restaurantId: string) => {
    e.stopPropagation();
    setFavorites((prev) =>
      prev.includes(restaurantId)
        ? prev.filter((id) => id !== restaurantId)
        : [...prev, restaurantId],
    );
  };

  const commitCartAddition = (
    payload: {
      dish: MenuItem;
      restaurant: Restaurant;
      quantity: number;
      portion: 'regular' | 'large';
      spiceLevel: 'mild' | 'medium' | 'hot';
      selectedAddons: MenuAddon[];
      note: string;
      unitPrice: number;
    },
    replaceExisting = false,
  ) => {
    const addonKey = payload.selectedAddons
      .map((a) => a.id)
      .sort()
      .join(',');
    const signature = `${payload.dish.id}|${payload.portion}|${payload.spiceLevel}|${addonKey}|${payload.note}`;

    setCart((prev) => {
      const base = replaceExisting ? [] : prev;
      const existingIdx = base.findIndex((c) => c.cartItemId === signature);
      if (existingIdx >= 0) {
        return base.map((c, idx) =>
          idx === existingIdx ? { ...c, quantity: c.quantity + payload.quantity } : c,
        );
      }
      return [
        ...base,
        {
          cartItemId: signature,
          menuItem: payload.dish,
          restaurantId: payload.restaurant.id,
          restaurantName: payload.restaurant.name,
          quantity: payload.quantity,
          portion: payload.portion,
          spiceLevel: payload.spiceLevel,
          selectedAddons: payload.selectedAddons,
          note: payload.note,
          unitPrice: payload.unitPrice,
        },
      ];
    });
    setCustomizingDish(null);
    setPendingCartConflict(null);
    setToastMessage(
      lang === 'am'
        ? `${payload.dish.name.am} ወደ ቅርጫት ተጨምሯል`
        : `Added ${payload.dish.name.en} to cart`,
    );
  };

  const handleConfirmCustomize = (payload: {
    dish: MenuItem;
    restaurant: Restaurant;
    quantity: number;
    portion: 'regular' | 'large';
    spiceLevel: 'mild' | 'medium' | 'hot';
    selectedAddons: MenuAddon[];
    note: string;
    unitPrice: number;
  }) => {
    if (cart.length > 0 && cart[0].restaurantId !== payload.restaurant.id) {
      setCustomizingDish(null);
      setPendingCartConflict(payload);
      return;
    }
    commitCartAddition(payload, false);
  };

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleOrderPlaced = async (orderId: string) => {
    await fetchOrders();
    setActiveOrderId(orderId);
    setSelectedRestaurantId(null);
    setView('orders');
    setToastMessage(copy.orderSuccessBanner);
  };

  const handleAdvanceOrder = async (orderId: string) => {
    const res = await fetch(`/api/orders/${orderId}/advance`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      if (data.order) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      }
    }
  };

  const handleSendCourierMessage = async (orderId: string, text: string) => {
    const res = await fetch(`/api/orders/${orderId}/messages`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.order) {
        setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
      }
    }
  };

  const activeOrdersCount = orders.filter((o) => o.status !== 'delivered').length;

  const handleStepClick = (stepNum: number) => {
    if (stepNum === 1) {
      setView('restaurants');
      setSelectedRestaurantId(null);
    } else if (stepNum === 2) {
      setView('restaurants');
      if (!selectedRestaurantId && RESTAURANTS[0]) {
        setSelectedRestaurantId(RESTAURANTS[0].id);
      }
    } else if (stepNum === 3) {
      setCartOpen(true);
    } else if (stepNum === 4) {
      setSelectedRestaurantId(null);
      setView('orders');
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F7F5F0] text-[#1C1613] pb-20 lg:pb-14">
        {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
        <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md shadow-[0_1px_0_rgba(28,22,19,0.07)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 lg:h-16 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => {
                setView('restaurants');
                setSelectedRestaurantId(null);
              }}
              className="text-lg lg:text-xl font-bold tracking-tight text-[#1C1613] whitespace-nowrap shrink-0 hover:text-[#C83A1E] transition-colors"
            >
              {copy.brand}
            </button>

            <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-zinc-600">
              <button
                type="button"
                onClick={() => {
                  setView('restaurants');
                  setSelectedRestaurantId(null);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  view === 'restaurants'
                    ? 'text-[#1C1613] border-[#C83A1E] font-semibold'
                    : 'border-transparent hover:text-[#1C1613]'
                }`}
              >
                {copy.navRestaurants}
              </button>
              <button
                type="button"
                onClick={() => {
                  setView('orders');
                  setSelectedRestaurantId(null);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  view === 'orders'
                    ? 'text-[#1C1613] border-[#C83A1E] font-semibold'
                    : 'border-transparent hover:text-[#1C1613]'
                }`}
              >
                {copy.navOrders}
                {activeOrdersCount > 0 ? ` (${activeOrdersCount})` : ''}
              </button>
              <button
                type="button"
                onClick={() => {
                  setView('favorites');
                  setSelectedRestaurantId(null);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  view === 'favorites'
                    ? 'text-[#1C1613] border-[#C83A1E] font-semibold'
                    : 'border-transparent hover:text-[#1C1613]'
                }`}
              >
                {copy.navFavorites}
              </button>
              <button
                type="button"
                onClick={() => setAddressModalOpen(true)}
                className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-[#1C1613] transition-colors max-w-[210px] truncate"
              >
                {copy.navAddress}: {activeAddress.district[lang]}
              </button>
            </nav>

            <div className="flex items-center shrink-0">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setCartOpen(true)}
                className="min-h-[38px] lg:min-h-[42px] px-3.5 lg:px-4 rounded-xl bg-[#1C1613] hover:bg-[#2F2520] text-white text-xs lg:text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 shadow-xs transition-colors"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{copy.cartButton}</span>
                {cartItemCount > 0 && (
                  <motion.span
                    key={cartItemCount}
                    initial={{ scale: 0.65 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                    className="font-mono tabular-nums text-xs bg-[#C83A1E] text-white px-1.5 py-0.5 rounded-md"
                  >
                    {cartItemCount}
                  </motion.span>
                )}
              </motion.button>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-6">
          {/* Workspace Utility Toolbar: Address, Language Toggle & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => setAddressModalOpen(true)}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white shadow-[0_1px_6px_rgba(28,22,19,0.06)] hover:shadow-[0_6px_16px_rgba(28,22,19,0.09)] flex items-center gap-2 text-left transition-shadow"
              >
                <MapPin className="w-4 h-4 text-[#C83A1E] shrink-0" />
                <span className="text-xs text-zinc-500">{copy.deliveringTo}:</span>
                <span className="text-xs sm:text-sm font-semibold text-[#1C1613] max-w-[175px] sm:max-w-[260px] truncate">
                  {activeAddress.label[lang]}
                </span>
              </motion.button>

              <div className="flex items-center p-1 bg-white/85 rounded-xl shadow-[0_1px_6px_rgba(28,22,19,0.05)]">
                <button
                  type="button"
                  onClick={() => setLang('am')}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    lang === 'am'
                      ? 'bg-[#1C1613] text-white'
                      : 'text-zinc-600 hover:text-[#1C1613]'
                  }`}
                >
                  አማርኛ
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    lang === 'en'
                      ? 'bg-[#1C1613] text-white'
                      : 'text-zinc-600 hover:text-[#1C1613]'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            {view !== 'orders' && !selectedRestaurant && (
              <div className="relative flex-1 md:max-w-md">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={copy.searchPlaceholder}
                  className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white shadow-[0_1px_6px_rgba(28,22,19,0.06)] text-sm text-[#1C1613] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#C83A1E]/30 transition-shadow"
                />
              </div>
            )}
          </div>

          {/* Step-by-Step Interactive Order Journey Strip */}
          <div className="bg-white/90 rounded-2xl p-2 shadow-[0_2px_10px_rgba(28,22,19,0.04)] grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(
              [
                { num: 1, label: copy.step1 },
                { num: 2, label: copy.step2 },
                { num: 3, label: copy.step3 },
                { num: 4, label: copy.step4 },
              ] as const
            ).map((step) => {
              const isCurrent = currentStep === step.num;
              const isCompleted = currentStep > step.num;
              return (
                <motion.button
                  key={step.num}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => handleStepClick(step.num)}
                  className={`min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                    isCurrent
                      ? 'bg-[#C83A1E] text-white shadow-sm'
                      : isCompleted
                        ? 'bg-[#15803D]/10 text-[#15803D] hover:bg-[#15803D]/15'
                        : 'text-zinc-600 hover:bg-[#F7F5F0]'
                  }`}
                >
                  {isCompleted && <Check className="w-3.5 h-3.5 shrink-0" />}
                  <span className="truncate">{step.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Animated View Switcher */}
          <AnimatePresence mode="wait">
            {view === 'orders' ? (
              <motion.div
                key="view-orders"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <OrderTrackingView
                  lang={lang}
                  orders={orders}
                  activeOrderId={activeOrderId}
                  onSelectOrder={setActiveOrderId}
                  onAdvanceOrder={handleAdvanceOrder}
                  onSendMessage={handleSendCourierMessage}
                  onExploreRestaurants={() => {
                    setView('restaurants');
                    setSelectedRestaurantId(null);
                  }}
                />
              </motion.div>
            ) : selectedRestaurant ? (
              <motion.div
                key={`view-restaurant-${selectedRestaurant.id}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-6"
              >
                <motion.button
                  whileHover={{ x: -3 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => setSelectedRestaurantId(null)}
                  className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-zinc-700 hover:text-[#1C1613]"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{copy.backToRestaurants}</span>
                </motion.button>

                {/* Atmospheric Full-Bleed Restaurant Cover */}
                <div className="relative rounded-3xl overflow-hidden min-h-[260px] sm:min-h-[300px] shadow-[0_12px_36px_rgba(28,22,19,0.14)] flex flex-col justify-end">
                  <motion.div
                    initial={{ scale: 1.05 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <FoodImage
                      src={selectedRestaurant.coverImage}
                      alt={selectedRestaurant.name[lang]}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#16100D]/95 via-[#16100D]/55 to-black/20"
                  />

                  <motion.button
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.8 }}
                    type="button"
                    onClick={(e) => toggleFavorite(e, selectedRestaurant.id)}
                    aria-label={copy.navFavorites}
                    className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-full bg-white/95 shadow-md flex items-center justify-center hover:bg-white transition-colors z-10"
                  >
                    <Heart
                      className={`w-5 h-5 ${
                        favorites.includes(selectedRestaurant.id)
                          ? 'fill-[#C83A1E] text-[#C83A1E]'
                          : 'text-zinc-700'
                      }`}
                    />
                  </motion.button>

                  <div className="relative z-10 p-6 sm:p-8 text-white">
                    <p className="text-xs sm:text-sm font-medium text-amber-300">
                      {selectedRestaurant.cuisine[lang]} · {selectedRestaurant.neighborhood[lang]}
                    </p>
                    <h1 className="text-2xl sm:text-4xl font-bold mt-1 tracking-tight">
                      {selectedRestaurant.name[lang]}
                    </h1>
                    <p className="text-sm sm:text-base text-white/85 mt-2 max-w-2xl">
                      {selectedRestaurant.tagline[lang]}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4 pt-4 border-t border-white/15 text-xs sm:text-sm text-white/90">
                      <span className="inline-flex items-center gap-1 font-semibold">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span className="font-mono tabular-nums">
                          {selectedRestaurant.rating.toFixed(1)}
                        </span>
                        <span className="text-white/65 font-normal">
                          ({selectedRestaurant.reviewCount})
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-white/40">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                        <Clock className="w-4 h-4 text-amber-300" />
                        {selectedRestaurant.etaMin}–{selectedRestaurant.etaMax} {copy.minutesShort}
                      </span>
                      <span aria-hidden="true" className="text-white/40">
                        ·
                      </span>
                      <span className="font-mono tabular-nums">
                        {copy.deliveryFee}: {selectedRestaurant.deliveryFee} {copy.currency}
                      </span>
                      <span aria-hidden="true" className="text-white/40">
                        ·
                      </span>
                      <span className="font-mono tabular-nums text-white/75">
                        {selectedRestaurant.openHours}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Menu Section */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#1C1613]">{copy.menuTitle}</h2>
                    <span className="text-xs font-mono text-zinc-500 tabular-nums">
                      {selectedRestaurant.menu.length} {copy.itemCount}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedRestaurant.menu.map((item) => (
                      <motion.article
                        key={item.id}
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        transition={{ duration: 0.18 }}
                        onClick={() =>
                          setCustomizingDish({ dish: item, restaurant: selectedRestaurant })
                        }
                        className="group bg-white rounded-2xl p-4 flex gap-4 cursor-pointer shadow-[0_2px_14px_rgba(28,22,19,0.05)] hover:shadow-[0_12px_30px_rgba(28,22,19,0.11)] transition-shadow"
                      >
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            {(item.isPopular || item.isFasting) && (
                              <div className="text-xs mb-1">
                                {item.isPopular && (
                                  <span className="font-semibold text-[#C83A1E]">
                                    {copy.popularBadge}
                                  </span>
                                )}
                                {item.isPopular && item.isFasting && (
                                  <span aria-hidden="true" className="text-zinc-300">
                                    {' · '}
                                  </span>
                                )}
                                {item.isFasting && (
                                  <span className="font-semibold text-[#15803D]">
                                    {copy.fastingBadge}
                                  </span>
                                )}
                              </div>
                            )}
                            <h3 className="text-base font-bold text-[#1C1613] group-hover:text-[#C83A1E] transition-colors leading-snug">
                              {item.name[lang]}
                            </h3>
                            <p className="text-xs sm:text-sm text-zinc-600 mt-1 line-clamp-2 leading-relaxed">
                              {item.description[lang]}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-3 mt-4">
                            <span className="font-mono text-sm font-bold text-[#1C1613] tabular-nums">
                              {item.price} {copy.currency}
                            </span>
                            <motion.button
                              whileHover={{ scale: 1.04 }}
                              whileTap={{ scale: 0.92 }}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCustomizingDish({ dish: item, restaurant: selectedRestaurant });
                              }}
                              className="min-h-[40px] px-3.5 rounded-xl bg-[#F7F5F0] group-hover:bg-[#C83A1E] group-hover:text-white text-[#1C1613] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>{copy.addToCart}</span>
                            </motion.button>
                          </div>
                        </div>

                        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-[#EFECE5] shrink-0">
                          <FoodImage
                            src={item.image}
                            illustration={item.illustration}
                            alt={item.name[lang]}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      </motion.article>
                    ))}
                  </div>

                  {cartItemCount > 0 && (
                    <div className="pt-2">
                      <motion.button
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.985 }}
                        type="button"
                        onClick={() => setCartOpen(true)}
                        className="w-full min-h-[52px] px-5 rounded-2xl bg-[#C83A1E] hover:bg-[#A62E17] text-white font-semibold text-sm flex items-center justify-between shadow-lg shadow-[#C83A1E]/20 transition-colors"
                      >
                        <span>
                          {copy.yourCart} ({cartItemCount} {copy.itemCount})
                        </span>
                        <span className="font-mono tabular-nums">
                          {cartSubtotal} {copy.currency}
                        </span>
                      </motion.button>
                    </div>
                  )}
                </section>
              </motion.div>
            ) : (
              <motion.div
                key={`view-storefront-${view}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-8"
              >
                {/* Cinematic Injibara & Lake Zengena Hero */}
                {view === 'restaurants' && !searchQuery && (
                  <section className="relative rounded-3xl overflow-hidden min-h-[290px] sm:min-h-[370px] shadow-[0_14px_40px_rgba(28,22,19,0.16)] flex items-end sm:items-center">
                    <motion.div
                      initial={{ scale: 1.04 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0"
                    >
                      <FoodImage
                        src="/src/assets/images/injibara_hero_highlands_1796123346557.jpg"
                        alt={copy.heroTitle}
                        className="w-full h-full object-cover"
                      />
                    </motion.div>
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-[#16100D]/95 via-[#16100D]/70 to-[#16100D]/15"
                    />

                    <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-2xl text-white">
                      <p className="text-xs sm:text-sm font-medium text-amber-300">
                        {copy.heroKicker}
                      </p>
                      <h1
                        className="text-3xl sm:text-4xl lg:text-[44px] font-bold mt-2 leading-[1.15] tracking-tight"
                        style={{ textWrap: 'balance' }}
                      >
                        {copy.heroTitle}
                      </h1>
                      <p className="text-sm sm:text-base text-white/85 mt-3 leading-relaxed max-w-lg">
                        {copy.heroSubtitle}
                      </p>

                      <div className="mt-6 flex flex-wrap items-center gap-4">
                        <motion.button
                          whileHover={{ scale: 1.03, y: -1 }}
                          whileTap={{ scale: 0.97 }}
                          type="button"
                          onClick={() => {
                            const first = RESTAURANTS[0];
                            if (first) setSelectedRestaurantId(first.id);
                          }}
                          className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C83A1E] hover:bg-[#A62E17] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg shadow-black/25 transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>{copy.heroCta}</span>
                          <ChevronRight className="w-4 h-4" />
                        </motion.button>
                        <span className="text-xs sm:text-sm font-medium text-amber-200/95">
                          {copy.heroPromoHint}
                        </span>
                      </div>
                    </div>
                  </section>
                )}

                {/* Visual Category Discovery Rail */}
                <section className="space-y-4">
                  {view === 'favorites' && (
                    <h1 className="text-2xl font-bold text-[#1C1613]">{copy.favoritesTitle}</h1>
                  )}

                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1">
                      {CATEGORIES.map((cat) => {
                        const active = activeCategory === cat.id;
                        return (
                          <motion.button
                            key={cat.id}
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={() => setActiveCategory(cat.id)}
                            className={`relative min-h-[52px] pl-1.5 pr-4 py-1.5 rounded-2xl flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-shadow ${
                              active
                                ? 'text-white shadow-[0_6px_18px_rgba(28,22,19,0.18)]'
                                : 'bg-white text-[#1C1613] shadow-[0_2px_10px_rgba(28,22,19,0.05)] hover:shadow-[0_6px_16px_rgba(28,22,19,0.09)]'
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="catActiveBg"
                                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                                className="absolute inset-0 bg-[#1C1613] rounded-2xl -z-0"
                              />
                            )}
                            <img
                              src={cat.thumb}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-xl object-cover shrink-0 relative z-10"
                            />
                            <span className="text-xs sm:text-sm font-semibold relative z-10">
                              {cat.label[lang]}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-1 shrink-0 self-start lg:self-auto bg-white/85 p-1 rounded-xl shadow-[0_1px_6px_rgba(28,22,19,0.05)]">
                      <SlidersHorizontal className="w-4 h-4 text-zinc-400 mx-2 hidden sm:block" />
                      {(
                        [
                          { id: 'recommended', label: copy.sortRecommended },
                          { id: 'fastest', label: copy.sortFastest },
                          { id: 'rating', label: copy.sortTopRated },
                        ] as const
                      ).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSortMode(s.id)}
                          className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            sortMode === s.id
                              ? 'bg-[#1C1613] text-white font-semibold'
                              : 'text-zinc-600 hover:text-[#1C1613]'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </section>

                {/* Popular Dishes Spotlight Carousel */}
                {view === 'restaurants' && !searchQuery && activeCategory === 'all' && (
                  <section className="space-y-3.5">
                    <h2 className="text-lg sm:text-xl font-bold text-[#1C1613]">
                      {copy.popularDishesTitle}
                    </h2>
                    <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                      {popularDishes.map(({ dish, restaurant }) => (
                        <motion.article
                          key={dish.id}
                          whileHover={{ y: -4 }}
                          whileTap={{ scale: 0.98 }}
                          transition={{ duration: 0.18 }}
                          onClick={() => setCustomizingDish({ dish, restaurant })}
                          className="group w-60 sm:w-64 shrink-0 bg-white rounded-2xl overflow-hidden shadow-[0_2px_14px_rgba(28,22,19,0.06)] hover:shadow-[0_14px_30px_rgba(28,22,19,0.12)] transition-shadow cursor-pointer flex flex-col"
                        >
                          <div className="aspect-[4/3] w-full bg-[#EFECE5] overflow-hidden relative">
                            <FoodImage
                              src={dish.image}
                              alt={dish.name[lang]}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            <motion.button
                              whileHover={{ scale: 1.12, rotate: 90 }}
                              whileTap={{ scale: 0.88 }}
                              transition={{ duration: 0.16 }}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCustomizingDish({ dish, restaurant });
                              }}
                              aria-label={copy.addToCart}
                              className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full bg-white text-[#1C1613] shadow-md hover:bg-[#C83A1E] hover:text-white flex items-center justify-center transition-colors"
                            >
                              <Plus className="w-5 h-5" />
                            </motion.button>
                          </div>
                          <div className="p-3.5 flex-1 flex flex-col justify-between">
                            <div>
                              <div className="text-[11px] text-zinc-500 truncate">
                                {restaurant.name[lang]}
                              </div>
                              <h3 className="text-sm font-bold text-[#1C1613] group-hover:text-[#C83A1E] transition-colors mt-0.5 line-clamp-1">
                                {dish.name[lang]}
                              </h3>
                            </div>
                            <div className="font-mono text-sm font-bold text-[#C83A1E] tabular-nums mt-2">
                              {dish.price} {copy.currency}
                            </div>
                          </div>
                        </motion.article>
                      ))}
                    </div>
                  </section>
                )}

                {/* Restaurants Grid */}
                <section className="space-y-4">
                  {view === 'restaurants' && !searchQuery && (
                    <h2 className="text-lg sm:text-xl font-bold text-[#1C1613]">
                      {copy.allRestaurants}
                    </h2>
                  )}

                  {filteredRestaurants.length === 0 ? (
                    <div className="bg-white rounded-2xl p-10 text-center shadow-[0_2px_14px_rgba(28,22,19,0.05)]">
                      <Utensils className="w-7 h-7 mx-auto text-zinc-400 mb-3" />
                      <h2 className="text-base font-bold text-[#1C1613]">
                        {view === 'favorites' ? copy.noFavoritesTitle : copy.noSearchResults}
                      </h2>
                      <p className="text-sm text-zinc-500 mt-1">
                        {view === 'favorites' ? copy.noFavoritesDesc : ''}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setView('restaurants');
                          setActiveCategory('all');
                          setSearchQuery('');
                        }}
                        className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#1C1613] text-white text-xs font-semibold hover:bg-[#2F2520]"
                      >
                        {copy.resetFilters}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {filteredRestaurants.map((rest) => {
                        const isFav = favorites.includes(rest.id);
                        return (
                          <motion.article
                            key={rest.id}
                            layout
                            whileHover={{ y: -5 }}
                            whileTap={{ scale: 0.99 }}
                            transition={{ duration: 0.18 }}
                            onClick={() => setSelectedRestaurantId(rest.id)}
                            className="group bg-white rounded-2xl overflow-hidden cursor-pointer shadow-[0_2px_16px_rgba(28,22,19,0.06)] hover:shadow-[0_16px_36px_rgba(28,22,19,0.13)] transition-shadow flex flex-col"
                          >
                            <div className="relative aspect-[16/10] w-full bg-[#EFECE5] overflow-hidden">
                              <FoodImage
                                src={rest.coverImage}
                                alt={rest.name[lang]}
                                className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-300"
                              />
                              <div
                                aria-hidden="true"
                                className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
                              />
                              <div className="absolute bottom-3 left-3.5 text-white text-xs font-mono font-semibold tabular-nums">
                                {rest.etaMin}–{rest.etaMax} {copy.minutesShort}
                              </div>
                              <motion.button
                                whileHover={{ scale: 1.08 }}
                                whileTap={{ scale: 0.78 }}
                                type="button"
                                onClick={(e) => toggleFavorite(e, rest.id)}
                                aria-label={copy.navFavorites}
                                className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full bg-white/95 shadow-sm flex items-center justify-center hover:bg-white transition-colors"
                              >
                                <Heart
                                  className={`w-4 h-4 ${
                                    isFav ? 'fill-[#C83A1E] text-[#C83A1E]' : 'text-zinc-700'
                                  }`}
                                />
                              </motion.button>
                            </div>

                            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                              <div>
                                <div className="text-xs text-zinc-500">
                                  {rest.cuisine[lang]} · {rest.neighborhood[lang]}
                                </div>
                                <h3 className="text-lg font-bold text-[#1C1613] mt-1 group-hover:text-[#C83A1E] transition-colors">
                                  {rest.name[lang]}
                                </h3>
                                <p className="text-xs sm:text-sm text-zinc-600 mt-1 line-clamp-1">
                                  {rest.tagline[lang]}
                                </p>
                              </div>

                              <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-700">
                                <span className="inline-flex items-center gap-1 font-semibold">
                                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                                  <span className="font-mono tabular-nums">
                                    {rest.rating.toFixed(1)}
                                  </span>
                                  <span className="text-zinc-400 font-normal">
                                    ({rest.reviewCount})
                                  </span>
                                </span>
                                <span className="font-mono tabular-nums text-zinc-600">
                                  {copy.deliveryFee}: {rest.deliveryFee} {copy.currency}
                                </span>
                              </div>
                            </div>
                          </motion.article>
                        );
                      })}
                    </div>
                  )}
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Mobile Bottom Thumb-Zone Navigation Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-zinc-200/80 pb-safe"
        >
          <div className="grid grid-cols-4 h-14 items-center">
            <button
              type="button"
              onClick={() => {
                setView('restaurants');
                setSelectedRestaurantId(null);
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                view === 'restaurants' ? 'text-[#C83A1E]' : 'text-zinc-500'
              }`}
            >
              <Utensils className="w-5 h-5" />
              <span className="text-[11px] font-medium mt-0.5">{copy.mobileNavHome}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setView('restaurants');
                setSelectedRestaurantId(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                window.setTimeout(() => searchInputRef.current?.focus(), 220);
              }}
              className="min-h-[44px] flex flex-col items-center justify-center text-zinc-500 hover:text-[#1C1613]"
            >
              <Search className="w-5 h-5" />
              <span className="text-[11px] font-medium mt-0.5">{copy.mobileNavSearch}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setView('orders');
                setSelectedRestaurantId(null);
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                view === 'orders' ? 'text-[#C83A1E]' : 'text-zinc-500'
              }`}
            >
              <Clock className="w-5 h-5" />
              <span className="text-[11px] font-medium mt-0.5">
                {copy.mobileNavOrders}
                {activeOrdersCount > 0 ? ` (${activeOrdersCount})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setView('favorites');
                setSelectedRestaurantId(null);
              }}
              className={`min-h-[44px] flex flex-col items-center justify-center transition-colors ${
                view === 'favorites' ? 'text-[#C83A1E]' : 'text-zinc-500'
              }`}
            >
              <Heart className="w-5 h-5" />
              <span className="text-[11px] font-medium mt-0.5">{copy.mobileNavSaved}</span>
            </button>
          </div>
        </nav>

        {/* Modals & Drawers */}
        <DishCustomizeSheet
          dish={customizingDish?.dish || null}
          restaurant={customizingDish?.restaurant || null}
          lang={lang}
          onClose={() => setCustomizingDish(null)}
          onConfirm={handleConfirmCustomize}
        />

        <CartCheckoutDrawer
          open={cartOpen}
          lang={lang}
          cart={cart}
          restaurant={cartRestaurant}
          address={activeAddress}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateCartQty}
          onClearCart={() => setCart([])}
          onOpenAddressModal={() => setAddressModalOpen(true)}
          onOrderPlaced={handleOrderPlaced}
        />

        <AddressModal
          open={addressModalOpen}
          lang={lang}
          addresses={addresses}
          selectedId={activeAddress.id}
          onSelect={(addr) => setSelectedAddressId(addr.id)}
          onAddAddress={(addr) => {
            setAddresses((prev) => [addr, ...prev]);
            setSelectedAddressId(addr.id);
          }}
          onClose={() => setAddressModalOpen(false)}
        />

        {/* Different Restaurant Cart Conflict Dialog */}
        <AnimatePresence>
          {pendingCartConflict && (
            <motion.div
              key="conflict-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm"
              role="dialog"
              aria-modal="true"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 12 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4"
              >
                <h3 className="text-lg font-bold text-[#1C1613]">{copy.clearCartPromptTitle}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{copy.clearCartPromptDesc}</p>
                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setPendingCartConflict(null)}
                    className="flex-1 min-h-[44px] rounded-xl border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    {copy.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={() => commitCartAddition(pendingCartConflict, true)}
                    className="flex-1 min-h-[44px] rounded-xl bg-[#C83A1E] hover:bg-[#A62E17] text-white text-sm font-semibold"
                  >
                    {copy.clearAndAdd}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Toast Feedback */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key="toast"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#1C1613] text-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium shadow-xl whitespace-nowrap"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
