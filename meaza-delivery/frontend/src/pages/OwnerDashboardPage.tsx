import React, { useMemo, useState } from 'react';
import {
  Banknote,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  Pencil,
  Plus,
  Store,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { DashboardLayout, type DashboardNavItem } from '../components/DashboardLayout';
import { SafeImage } from '../components/SafeImage';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import type { MenuItem, OrderStatus } from '../types/quickbite';
import { formatETB } from '../utils/currency';

const OWNER_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Cancelled',
];

export const OwnerDashboardPage: React.FC = () => {
  const {
    session,
    restaurants,
    toggleRestaurantOpen,
    menuItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    categories,
    addCategory,
    deleteCategory,
    orders,
    updateOrderStatus,
    showToast,
  } = useApp();
  const { lang, t, formatStatus, formatCategory, getName, getDescription, getAddress } =
    useLanguage();

  const OWNER_NAV: DashboardNavItem[] = [
    { id: 'overview', label: lang === 'am' ? 'አጠቃላይ እይታ እና ሽያጭ' : 'Overview & Sales', icon: LayoutDashboard },
    { id: 'menu', label: lang === 'am' ? 'የምግብ ዝርዝር' : 'Menu Items', icon: UtensilsCrossed },
    { id: 'categories', label: lang === 'am' ? 'ምድቦች' : 'Categories', icon: FolderKanban },
    { id: 'orders', label: lang === 'am' ? 'የገቡ ትዕዛዞች' : 'Incoming Orders', icon: ClipboardList },
  ];

  const [activeTab, setActiveTab] = useState('overview');
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemCategory, setItemCategory] = useState(categories[0]?.name || 'Traditional Wats');
  const [itemImage, setItemImage] = useState(
    '/src/assets/images/dish_doro_wat_1796122421023.jpg',
  );
  const [formError, setFormError] = useState<string | null>(null);

  const [newCategoryName, setNewCategoryName] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | OrderStatus>('All');

  const ownerRestaurant = useMemo(() => {
    const restId = session?.user.restaurantId || 'rest-1';
    return restaurants.find((r) => r.id === restId) || restaurants[0];
  }, [restaurants, session?.user.restaurantId]);

  const restaurantMenu = useMemo(
    () => (ownerRestaurant ? menuItems.filter((m) => m.restaurantId === ownerRestaurant.id) : []),
    [menuItems, ownerRestaurant],
  );

  const restaurantOrders = useMemo(
    () => (ownerRestaurant ? orders.filter((o) => o.restaurantId === ownerRestaurant.id) : []),
    [orders, ownerRestaurant],
  );

  const salesSummary = useMemo(() => {
    const validOrders = restaurantOrders.filter((o) => o.status !== 'Cancelled');
    const grossSales = validOrders.reduce((acc, o) => acc + o.subtotal, 0);
    const pendingCount = restaurantOrders.filter(
      (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Preparing',
    ).length;
    const deliveredCount = restaurantOrders.filter((o) => o.status === 'Delivered').length;
    return {
      totalOrders: restaurantOrders.length,
      pendingCount,
      deliveredCount,
      grossSales,
    };
  }, [restaurantOrders]);

  const resetMenuForm = () => {
    setEditingItemId(null);
    setItemName('');
    setItemDesc('');
    setItemPrice('');
    setItemCategory(categories[0]?.name || 'Traditional Wats');
    setItemImage('/src/assets/images/dish_doro_wat_1796122421023.jpg');
    setFormError(null);
  };

  const startEditItem = (item: MenuItem) => {
    setEditingItemId(item.id);
    setItemName(item.name);
    setItemDesc(item.description);
    setItemPrice(String(item.price));
    setItemCategory(item.category);
    setItemImage(item.image);
    setFormError(null);
  };

  const handleSaveMenuItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerRestaurant) return;
    setFormError(null);

    const parsedPrice = Number(itemPrice);
    if (itemName.trim().length < 2) {
      setFormError(
        lang === 'am' ? 'የምግቡ ስም ቢያንስ 2 ፊደላት መሆን አለበት።' : 'Food item name must be at least 2 characters.',
      );
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError(lang === 'am' ? 'ከ 0 በላይ ትክክለኛ ዋጋ ያስገቡ።' : 'Enter a valid price greater than 0.');
      return;
    }

    if (editingItemId) {
      const patch = {
        name: itemName.trim(),
        description: itemDesc.trim() || 'Freshly prepared to order.',
        price: Number(parsedPrice.toFixed(2)),
        category: itemCategory,
        image: itemImage.trim() || '/src/assets/images/hero_ethiopian_feast_1796122420832.jpg',
      };
      await updateMenuItem(editingItemId, patch);
      resetMenuForm();
      return;
    }

    const payload: Omit<MenuItem, 'id'> = {
      restaurantId: ownerRestaurant.id,
      name: itemName.trim(),
      description: itemDesc.trim() || 'Freshly prepared to order.',
      price: Number(parsedPrice.toFixed(2)),
      category: itemCategory,
      image: itemImage.trim() || '/src/assets/images/hero_ethiopian_feast_1796122420832.jpg',
      isAvailable: true,
    };
    await addMenuItem(payload);
    resetMenuForm();
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatus(orderId, status, 'owner');
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCategoryName.trim().length < 2) {
      showToast(
        lang === 'am' ? 'የምድብ ስም ቢያንስ 2 ፊደላት መሆን አለበት።' : 'Category name must be at least 2 characters.',
      );
      return;
    }
    addCategory(newCategoryName);
    setNewCategoryName('');
  };

  return (
    <DashboardLayout
      roleLabel={t.dashboards.ownerRole}
      requiredRole="owner"
      navItems={OWNER_NAV}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === 'overview' && ownerRestaurant && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-white/5 shrink-0">
                <SafeImage
                  src={ownerRestaurant.image}
                  alt={ownerRestaurant.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="font-hand text-lg text-[#F97316] leading-none">
                  {formatCategory(ownerRestaurant.category)}
                </div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-0.5">
                  {getName(ownerRestaurant)}
                </h1>
                <p className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-0.5">{getAddress(ownerRestaurant)}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`px-3 py-1 rounded-md text-xs font-semibold border inline-flex items-center gap-1.5 ${
                  ownerRestaurant.isOpen
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                    : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-[#9CA3AF] border-gray-200 dark:border-white/10'
                }`}
              >
                {ownerRestaurant.isOpen && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                )}
                {ownerRestaurant.isOpen ? t.common.openForDelivery : t.common.closed}
              </span>
              <button
                type="button"
                onClick={() => {
                  toggleRestaurantOpen(ownerRestaurant.id);
                  showToast(
                    ownerRestaurant.isOpen
                      ? lang === 'am'
                        ? 'ኩሽናው ተዘግቷል'
                        : 'Kitchen marked closed'
                      : lang === 'am'
                        ? 'ኩሽናው ተከፍቷል'
                        : 'Kitchen marked open',
                  );
                }}
                className="min-h-[40px] px-4 rounded-lg bg-[#111827] dark:bg-white/10 hover:bg-gray-800 dark:hover:bg-white/20 text-white text-xs font-semibold transition-colors"
              >
                {ownerRestaurant.isOpen
                  ? lang === 'am'
                    ? 'ትዕዛዝ አቁም'
                    : 'Pause Orders'
                  : lang === 'am'
                    ? 'ኩሽና ክፈት'
                    : 'Open Kitchen'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="qb-card-lift bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-[#9CA3AF] font-medium">
                <span>{lang === 'am' ? 'የምግብ ዝርዝር' : 'Menu Items'}</span>
                <UtensilsCrossed className="w-4 h-4 text-[#F97316]" />
              </div>
              <div className="text-2xl font-bold text-[#111827] dark:text-[#F9FAFB] font-mono tabular-nums mt-2">
                {restaurantMenu.length}
              </div>
              <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-1">
                {restaurantMenu.filter((m) => m.isAvailable).length}{' '}
                {lang === 'am' ? 'ዝግጁ' : 'available'}
              </div>
            </div>

            <div className="qb-card-lift bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-[#9CA3AF] font-medium">
                <span>{lang === 'am' ? 'ንቁ ትዕዛዞች' : 'Active Kitchen Orders'}</span>
                <ClipboardList className="w-4 h-4 text-[#F97316]" />
              </div>
              <div className="text-2xl font-bold text-[#111827] dark:text-[#F9FAFB] font-mono tabular-nums mt-2">
                {salesSummary.pendingCount}
              </div>
              <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-1">
                {lang === 'am' ? 'በመጠባበቅ / በዝግጅት ላይ' : 'Pending / Confirmed / Preparing'}
              </div>
            </div>

            <div className="qb-card-lift bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-[#9CA3AF] font-medium">
                <span>{lang === 'am' ? 'ጠቅላላ ትዕዛዞች' : 'Total Orders'}</span>
                <Store className="w-4 h-4 text-[#F97316]" />
              </div>
              <div className="text-2xl font-bold text-[#111827] dark:text-[#F9FAFB] font-mono tabular-nums mt-2">
                {salesSummary.totalOrders}
              </div>
              <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-1">
                {salesSummary.deliveredCount} {lang === 'am' ? 'የደረሱ' : 'delivered'}
              </div>
            </div>

            <div className="qb-card-lift bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-[#9CA3AF] font-medium">
                <span>{lang === 'am' ? 'የምግብ ሽያጭ ድምር (ETB)' : 'Food Sales Summary (ETB)'}</span>
                <Banknote className="w-4 h-4 text-[#F97316]" />
              </div>
              <div className="text-2xl font-bold text-[#111827] dark:text-[#FFF7ED] font-mono tabular-nums mt-2">
                {formatETB(salesSummary.grossSales)}
              </div>
              <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-1">
                {lang === 'am' ? 'የተሰረዙ ትዕዛዞችን አይጨምርም' : 'Excludes cancelled orders'}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                {lang === 'am' ? 'የቅርብ ጊዜ ትዕዛዞች' : 'Recent Kitchen Orders'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className="text-xs font-semibold text-[#F97316] hover:underline"
              >
                {lang === 'am' ? 'ሁሉንም ትዕዛዞች አስተዳድር' : 'Manage All Orders'}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 dark:bg-[#0D1117]/60 text-xs text-gray-500 dark:text-[#9CA3AF] uppercase">
                  <tr>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ትዕዛዝ' : 'Order'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ደንበኛ' : 'Customer'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ምግቦች' : 'Items'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ድምር' : 'Subtotal'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                  {restaurantOrders.slice(0, 5).map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                        {order.orderNumber}
                      </td>
                      <td className="px-6 py-3.5 text-gray-700 dark:text-[#F9FAFB]">{order.customerName}</td>
                      <td className="px-6 py-3.5 text-gray-600 dark:text-[#9CA3AF]">
                        {order.items
                          .map((i) => {
                            const matched = menuItems.find((m) => m.id === i.menuItemId);
                            return `${i.quantity}x ${matched ? getName(matched) : i.name}`;
                          })
                          .join(', ')}
                      </td>
                      <td className="px-6 py-3.5 font-mono tabular-nums font-semibold dark:text-[#FFF7ED]">
                        {formatETB(order.subtotal)}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={order.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'menu' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveMenuItem}
            className="lg:col-span-4 bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                {editingItemId
                  ? lang === 'am'
                    ? 'ምግብ አስተካክል'
                    : 'Edit Food Item'
                  : lang === 'am'
                    ? 'አዲስ ምግብ ጨምር'
                    : 'Add Food Item'}
              </h2>
              {editingItemId && (
                <button
                  type="button"
                  onClick={resetMenuForm}
                  className="text-xs font-medium text-gray-500 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F9FAFB]"
                >
                  {t.common.cancel}
                </button>
              )}
            </div>

            <div>
              <label htmlFor="owner-item-name" className="block text-xs font-semibold text-gray-700 dark:text-[#F9FAFB] mb-1">
                {lang === 'am' ? 'የምግብ ስም' : 'Dish Name'}
              </label>
              <input
                id="owner-item-name"
                type="text"
                required
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder={lang === 'am' ? 'ለምሳሌ፡ ልዩ ዶሮ ወጥ' : 'e.g., Special Doro Wat'}
                className="qb-input-glow w-full min-h-[42px] px-3 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] placeholder:text-gray-400 dark:placeholder:text-[#9CA3AF] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="owner-item-desc" className="block text-xs font-semibold text-gray-700 dark:text-[#F9FAFB] mb-1">
                {lang === 'am' ? 'መግለጫ' : 'Description'}
              </label>
              <textarea
                id="owner-item-desc"
                rows={2}
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
                className="qb-input-glow w-full p-3 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="owner-item-price" className="block text-xs font-semibold text-gray-700 dark:text-[#F9FAFB] mb-1">
                  {lang === 'am' ? 'ዋጋ (ETB)' : 'Price (ETB)'}
                </label>
                <input
                  id="owner-item-price"
                  type="number"
                  step="1"
                  min="1"
                  required
                  value={itemPrice}
                  onChange={(e) => setItemPrice(e.target.value)}
                  placeholder="450"
                  className="qb-input-glow w-full min-h-[42px] px-3 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] font-mono focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="owner-item-cat" className="block text-xs font-semibold text-gray-700 dark:text-[#F9FAFB] mb-1">
                  {lang === 'am' ? 'ምድብ' : 'Category'}
                </label>
                <select
                  id="owner-item-cat"
                  value={itemCategory}
                  onChange={(e) => setItemCategory(e.target.value)}
                  className="qb-input-glow w-full min-h-[42px] px-3 rounded-lg border border-gray-300 dark:border-white/15 text-sm bg-white dark:bg-[#0D1117] text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {formatCategory(cat.name)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="owner-item-img" className="block text-xs font-semibold text-gray-700 dark:text-[#F9FAFB] mb-1">
                {lang === 'am' ? 'የምስል አድራሻ' : 'Image URL'}
              </label>
              <input
                id="owner-item-img"
                type="text"
                value={itemImage}
                onChange={(e) => setItemImage(e.target.value)}
                className="qb-input-glow w-full min-h-[42px] px-3 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-xs text-[#111827] dark:text-[#F9FAFB] font-mono focus:outline-none"
              />
            </div>

            {formError && (
              <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300">
                {formError}
              </div>
            )}

            <button
              type="submit"
              className="qb-btn-shine w-full min-h-[44px] rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>
                {editingItemId
                  ? t.common.save
                  : lang === 'am'
                    ? 'ወደ ዝርዝር ጨምር'
                    : 'Add to Menu'}
              </span>
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              {lang === 'am' ? 'የምግብ ዝርዝር' : 'Menu Items'} ({restaurantMenu.length})
            </h2>

            {restaurantMenu.map((item) => (
              <div
                key={item.id}
                className="qb-card-lift bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 dark:bg-white/5 shrink-0">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-[#F97316]">
                        {formatCategory(item.category)}
                      </span>
                      {!item.isAvailable && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-[#9CA3AF]">
                          {t.common.unavailable}
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] truncate">{getName(item)}</h3>
                    <p className="text-xs text-gray-500 dark:text-[#9CA3AF] line-clamp-1">{getDescription(item)}</p>
                    <div className="text-xs font-mono font-bold text-[#111827] dark:text-[#FFF7ED] tabular-nums mt-1">
                      {formatETB(item.price)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateMenuItem(item.id, { isAvailable: !item.isAvailable })}
                    className="min-h-[36px] px-3 rounded-lg border border-gray-200 dark:border-white/10 text-xs font-medium text-gray-700 dark:text-[#F9FAFB] hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                  >
                    {item.isAvailable
                      ? lang === 'am'
                        ? 'አልቋል በል'
                        : 'Mark Sold Out'
                      : lang === 'am'
                        ? 'ዝግጁ አድርግ'
                        : 'Mark Available'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEditItem(item)}
                    aria-label={`Edit ${item.name}`}
                    className="min-w-[36px] min-h-[36px] rounded-lg border border-gray-200 dark:border-white/10 text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F9FAFB] hover:bg-gray-50 dark:hover:bg-white/5 flex items-center justify-center transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMenuItem(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="min-w-[36px] min-h-[36px] rounded-lg border border-gray-200 dark:border-white/10 text-gray-400 dark:text-[#9CA3AF] hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-500/40 flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'categories' && (
        <div className="max-w-3xl space-y-6">
          <form
            onSubmit={handleAddCategory}
            className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-5 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              required
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder={lang === 'am' ? 'አዲስ የምድብ ስም (ለምሳሌ ጣፋጮች)' : 'New category name (e.g., Desserts)'}
              className="qb-input-glow flex-1 min-h-[44px] px-3.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] placeholder:text-gray-400 dark:placeholder:text-[#9CA3AF] focus:outline-none"
            />
            <button
              type="submit"
              className="qb-btn-shine min-h-[44px] px-5 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'am' ? 'ምድብ ጨምር' : 'Add Category'}</span>
            </button>
          </form>

          <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl divide-y divide-gray-100 dark:divide-white/10">
            {categories.map((cat) => {
              const count = menuItems.filter((m) => m.category === cat.name).length;
              return (
                <div key={cat.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-lg overflow-hidden bg-gray-100 dark:bg-white/5 shrink-0">
                      <SafeImage src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                        {formatCategory(cat.name)}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-[#9CA3AF]">
                        {lang === 'am' ? 'መለያ፡' : 'Slug:'} <span className="font-mono">{cat.slug}</span> ·{' '}
                        {count} {t.common.items}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat.id)}
                    aria-label={`Remove ${cat.name}`}
                    className="min-w-[36px] min-h-[36px] rounded-lg border border-gray-200 dark:border-white/10 text-gray-400 dark:text-[#9CA3AF] hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-500/40 flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              {lang === 'am' ? 'የገቡ የኩሽና ትዕዛዞች' : 'Incoming Kitchen Orders'} ({restaurantOrders.length})
            </h2>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 bg-gray-100 dark:bg-white/5 dark:border dark:border-white/10 rounded-xl">
              {(['All', ...OWNER_ORDER_STATUSES] as const).map((statusOption) => (
                <button
                  key={statusOption}
                  type="button"
                  onClick={() => setOrderStatusFilter(statusOption)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
                    orderStatusFilter === statusOption
                      ? 'bg-white dark:bg-[#F97316] text-[#111827] dark:text-white shadow-xs'
                      : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  {statusOption === 'All' ? t.common.all : formatStatus(statusOption)}
                </button>
              ))}
            </div>
          </div>

          {restaurantOrders.filter(
            (o) => orderStatusFilter === 'All' || o.status === orderStatusFilter,
          ).length === 0 ? (
            <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-2xl p-10 text-center text-sm text-gray-500 dark:text-[#9CA3AF]">
              {lang === 'am' ? 'ምንም ተዛማጅ ትዕዛዝ የለም።' : 'No orders match the selected status filter.'}
            </div>
          ) : (
            <div className="space-y-4">
              {restaurantOrders
                .filter((o) => orderStatusFilter === 'All' || o.status === orderStatusFilter)
                .map((order) => (
                  <div
                    key={order.id}
                    className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                            {order.orderNumber}
                          </span>
                          <StatusBadge status={order.status} />
                        </div>
                        <div className="text-sm font-semibold text-gray-800 dark:text-[#F9FAFB] mt-1">
                          {order.customerName} · {order.customerPhone}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-0.5">{order.deliveryAddress}</div>
                      </div>

                      <div className="flex items-center gap-2">
                        <label htmlFor={`owner-status-${order.id}`} className="text-xs text-gray-500 dark:text-[#9CA3AF]">
                          {lang === 'am' ? 'ሁኔታ ቀይር፦' : 'Update Status:'}
                        </label>
                        <select
                          id={`owner-status-${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            handleOrderStatusChange(order.id, e.target.value as OrderStatus)
                          }
                          className="qb-input-glow min-h-[38px] px-3 rounded-lg border border-gray-300 dark:border-white/15 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] bg-white dark:bg-[#0D1117] focus:outline-none"
                        >
                          {OWNER_ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {formatStatus(st)}
                            </option>
                          ))}
                          {!OWNER_ORDER_STATUSES.includes(order.status) && (
                            <option value={order.status}>{formatStatus(order.status)}</option>
                          )}
                        </select>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 dark:border-white/10 pt-3 space-y-1 text-xs">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between gap-2 text-gray-700 dark:text-[#9CA3AF]">
                          <div>
                            <span className="dark:text-[#F9FAFB]">
                              <span className="font-mono text-gray-500 dark:text-[#9CA3AF] mr-1.5">{item.quantity}x</span>
                              {(() => {
                                const matched = menuItems.find((m) => m.id === item.menuItemId);
                                return matched ? getName(matched) : item.name;
                              })()}
                            </span>
                            {item.note && (
                              <span className="ml-2 text-[#F97316] font-medium">({item.note})</span>
                            )}
                          </div>
                          <span className="font-mono tabular-nums shrink-0 dark:text-[#F9FAFB]">{formatETB(item.lineTotal)}</span>
                        </div>
                      ))}
                      <div className="flex justify-between font-bold text-[#111827] dark:text-[#FFF7ED] pt-2 border-t border-gray-100 dark:border-white/10">
                        <span>{t.cart.subtotal}</span>
                        <span className="font-mono tabular-nums">{formatETB(order.subtotal)}</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};
