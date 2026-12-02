import React, { useMemo, useState } from 'react';
import {
  Banknote,
  BarChart3,
  Bike,
  ClipboardList,
  Plus,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import { DashboardLayout, type DashboardNavItem } from '../components/DashboardLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { BACKEND_API_ENDPOINTS } from '../services/api';
import type { OrderStatus, RiderProfile } from '../types/quickbite';
import { formatETB } from '../utils/currency';

const ALL_ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const AdminDashboardPage: React.FC = () => {
  const {
    users,
    toggleUserStatus,
    restaurants,
    toggleRestaurantOpen,
    addRestaurant,
    categories,
    riders,
    updateRiderStatus,
    orders,
    updateOrderStatus,
    assignRiderToOrder,
  } = useApp();
  const { lang, t, formatStatus, formatCategory, formatRiderStatus, formatRole, getName, getAddress } =
    useLanguage();

  const ADMIN_NAV: DashboardNavItem[] = [
    { id: 'analytics', label: lang === 'am' ? 'ሪፖርቶች እና ትንተና' : 'Reports & Analytics', icon: BarChart3 },
    { id: 'users', label: lang === 'am' ? 'ደንበኞችን አስተዳድር' : 'Manage Customers', icon: Users },
    { id: 'restaurants', label: lang === 'am' ? 'ሬስቶራንቶችን አስተዳድር' : 'Manage Restaurants', icon: Store },
    { id: 'riders', label: lang === 'am' ? 'አድራሾችን አስተዳድር' : 'Manage Riders', icon: Bike },
    { id: 'orders', label: lang === 'am' ? 'ትዕዛዞችን አስተዳድር' : 'Manage Orders', icon: ClipboardList },
  ];

  const [activeTab, setActiveTab] = useState('analytics');
  const [newRestName, setNewRestName] = useState('');
  const [newRestCategory, setNewRestCategory] = useState(categories[0]?.name || 'Traditional Wats');
  const [newRestAddress, setNewRestAddress] = useState('');
  const [newRestFee, setNewRestFee] = useState('75');
  const [userQuery, setUserQuery] = useState('');
  const [adminOrderFilter, setAdminOrderFilter] = useState<'All' | OrderStatus>('All');

  const analytics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((acc, o) => acc + o.total, 0);
    const statusBreakdown = ALL_ORDER_STATUSES.map((status) => ({
      status,
      count: orders.filter((o) => o.status === status).length,
    }));
    return {
      totalUsers: users.length,
      totalRestaurants: restaurants.length,
      totalOrders: orders.length,
      totalRevenue,
      statusBreakdown,
    };
  }, [orders, restaurants.length, users.length]);

  const handleAddRestaurant = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRestName.trim().length < 2 || newRestAddress.trim().length < 3) return;
    addRestaurant({
      ownerId: 'user-owner-1',
      name: newRestName.trim(),
      description: 'Newly onboarded partner kitchen.',
      category: newRestCategory,
      estimatedDeliveryTime: '20-30 min',
      deliveryFee: Math.max(0, Number(newRestFee) || 75),
      minOrder: 250,
      isOpen: true,
      isFeatured: false,
      address: newRestAddress.trim(),
      image: '/src/assets/images/hero_ethiopian_feast_1796122420832.jpg',
    });
    setNewRestName('');
    setNewRestAddress('');
  };

  const handleAdminOrderStatus = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatus(orderId, status, 'admin');
  };

  return (
    <DashboardLayout
      roleLabel={t.dashboards.adminRole}
      requiredRole="admin"
      navItems={ADMIN_NAV}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div>
            <p className="font-hand text-xl text-[#F97316] leading-none">
              {lang === 'am' ? 'የመድረኩ መቆጣጠሪያ' : 'Platform command center'}
            </p>
            <h1 className="font-display text-2xl font-bold text-[#111827] mt-0.5">
              {lang === 'am' ? 'አጠቃላይ እይታ እና ሪፖርቶች' : 'Platform Overview & Reports'}
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {lang === 'am'
                ? 'ከአሁኑ የቅድመ እይታ ውሂብ የተሰበሰበ፤ ለ Express + MySQL ዝግጁ።'
                : 'Aggregated metrics from current sample state; ready for Express + MySQL analytics API.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
                <span>{lang === 'am' ? 'ጠቅላላ ተጠቃሚዎች' : 'Total Users'}</span>
                <Users className="w-4 h-4 text-[#F97316]" />
              </div>
              <div className="text-2xl font-bold text-[#111827] font-mono tabular-nums mt-2">
                {analytics.totalUsers}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {users.filter((u) => u.status === 'Active').length}{' '}
                {lang === 'am' ? 'ንቁ መለያዎች' : 'active accounts'}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
                <span>{lang === 'am' ? 'ጠቅላላ ሬስቶራንቶች' : 'Total Restaurants'}</span>
                <Store className="w-4 h-4 text-[#F97316]" />
              </div>
              <div className="text-2xl font-bold text-[#111827] font-mono tabular-nums mt-2">
                {analytics.totalRestaurants}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {restaurants.filter((r) => r.isOpen).length} {lang === 'am' ? 'ክፍት' : 'currently open'}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
                <span>{lang === 'am' ? 'ጠቅላላ ትዕዛዞች' : 'Total Orders'}</span>
                <ShoppingBag className="w-4 h-4 text-[#F97316]" />
              </div>
              <div className="text-2xl font-bold text-[#111827] font-mono tabular-nums mt-2">
                {analytics.totalOrders}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {lang === 'am' ? 'በ 7 የትዕዛዝ ደረጃዎች' : 'Across all 7 status stages'}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
                <span>{lang === 'am' ? 'ጠቅላላ ገቢ (ETB)' : 'Total Revenue (ETB)'}</span>
                <Banknote className="w-4 h-4 text-[#F97316]" />
              </div>
              <div className="text-2xl font-bold text-[#111827] font-mono tabular-nums mt-2">
                {formatETB(analytics.totalRevenue)}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                {lang === 'am' ? 'ጠቅላላ የትዕዛዝ መጠን' : 'Gross order volume'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
              <h2 className="text-base font-bold text-[#111827]">
                {lang === 'am' ? 'የትዕዛዝ ደረጃዎች ስርጭት' : 'Order Pipeline Breakdown'}
              </h2>
              <div className="space-y-3">
                {analytics.statusBreakdown.map((item) => {
                  const pct =
                    analytics.totalOrders > 0
                      ? Math.round((item.count / analytics.totalOrders) * 100)
                      : 0;
                  return (
                    <div key={item.status} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <StatusBadge status={item.status} />
                        <span className="font-mono tabular-nums text-gray-700 font-semibold">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                        <div
                          className="h-full bg-[#F97316] rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-[#111827]">
                  {lang === 'am'
                    ? 'የ Node.js / Express / MySQL API አገናኞች'
                    : 'Node.js / Express / MySQL Endpoint Contract'}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  <code className="font-mono">src/services/api.ts</code>
                </p>
              </div>
              <div className="divide-y divide-gray-100 text-xs max-h-72 overflow-y-auto">
                {BACKEND_API_ENDPOINTS.map((ep) => (
                  <div key={`${ep.method}-${ep.path}`} className="py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-gray-100 text-[#111827] shrink-0">
                        {ep.method}
                      </span>
                      <span className="font-mono text-gray-700 truncate">{ep.path}</span>
                    </div>
                    <span className="text-gray-500 shrink-0">{ep.access}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-[#111827]">
              {lang === 'am' ? 'ተጠቃሚዎች እና ደንበኞች' : 'Platform Users & Customers'} ({users.length})
            </h2>
            <input
              type="search"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder={lang === 'am' ? 'ስም፣ ኢሜይል ወይም ሚና ይፈልጉ...' : 'Search name, email, or role...'}
              className="w-full sm:w-64 min-h-[38px] px-3 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-[#F97316]/30"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ስም' : 'Name'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ኢሜይል እና ስልክ' : 'Email & Phone'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ሚና' : 'Role'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'እርምጃ' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users
                  .filter((u) => {
                    const q = userQuery.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      u.name.toLowerCase().includes(q) ||
                      u.email.toLowerCase().includes(q) ||
                      u.role.toLowerCase().includes(q)
                    );
                  })
                  .map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3.5 font-semibold text-[#111827]">{u.name}</td>
                      <td className="px-6 py-3.5 text-xs text-gray-600">
                        <div>{u.email}</div>
                        <div className="text-gray-400">{u.phone}</div>
                      </td>
                      <td className="px-6 py-3.5 capitalize text-xs font-semibold text-gray-700">
                        {formatRole(u.role)}
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-semibold ${
                            u.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {u.status === 'Active'
                            ? lang === 'am'
                              ? 'ንቁ'
                              : 'Active'
                            : lang === 'am'
                              ? 'የታገደ'
                              : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(u.id)}
                          className="min-h-[34px] px-3 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                        >
                          {u.status === 'Active'
                            ? lang === 'am'
                              ? 'አግድ'
                              : 'Suspend'
                            : lang === 'am'
                              ? 'አንሳ'
                              : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'restaurants' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddRestaurant}
            className="bg-white border border-gray-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label htmlFor="admin-rest-name" className="block text-xs font-semibold text-gray-700 mb-1">
                {lang === 'am' ? 'የሬስቶራንት ስም' : 'Restaurant Name'}
              </label>
              <input
                id="admin-rest-name"
                type="text"
                required
                value={newRestName}
                onChange={(e) => setNewRestName(e.target.value)}
                placeholder={lang === 'am' ? 'ዘንገና መሶብ' : 'Zengena Mesob'}
                className="w-full min-h-[40px] px-3 rounded-lg border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="admin-rest-cat" className="block text-xs font-semibold text-gray-700 mb-1">
                {lang === 'am' ? 'ምድብ' : 'Category'}
              </label>
              <select
                id="admin-rest-cat"
                value={newRestCategory}
                onChange={(e) => setNewRestCategory(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-gray-300 text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {formatCategory(c.name)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="admin-rest-addr" className="block text-xs font-semibold text-gray-700 mb-1">
                {lang === 'am' ? 'አድራሻ' : 'Address'}
              </label>
              <input
                id="admin-rest-addr"
                type="text"
                required
                value={newRestAddress}
                onChange={(e) => setNewRestAddress(e.target.value)}
                placeholder={lang === 'am' ? 'ቦሌ / እንጅባራ' : 'Bole / Injibara'}
                className="w-full min-h-[40px] px-3 rounded-lg border border-gray-300 text-sm"
              />
            </div>
            <div>
              <label htmlFor="admin-rest-fee" className="block text-xs font-semibold text-gray-700 mb-1">
                {lang === 'am' ? 'የአቅርቦት ክፍያ (ETB)' : 'Delivery Fee (ETB)'}
              </label>
              <input
                id="admin-rest-fee"
                type="number"
                step="1"
                min="0"
                value={newRestFee}
                onChange={(e) => setNewRestFee(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-lg border border-gray-300 text-sm font-mono"
              />
            </div>
            <button
              type="submit"
              className="min-h-[40px] px-4 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'am' ? 'አጋር ጨምር' : 'Add Partner'}</span>
            </button>
          </form>

          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                  <tr>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ሬስቶራንት' : 'Restaurant'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ምድብ' : 'Category'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ደረጃ' : 'Rating'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'የአቅርቦት ክፍያ' : 'Delivery Fee'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'እርምጃ' : 'Action'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {restaurants.map((rest) => (
                    <tr key={rest.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3.5">
                        <div className="font-semibold text-[#111827]">{getName(rest)}</div>
                        <div className="text-xs text-gray-400">{getAddress(rest)}</div>
                      </td>
                      <td className="px-6 py-3.5 text-gray-700">{formatCategory(rest.category)}</td>
                      <td className="px-6 py-3.5 font-mono tabular-nums">
                        {rest.rating.toFixed(1)}
                      </td>
                      <td className="px-6 py-3.5 font-mono tabular-nums">
                        {formatETB(rest.deliveryFee)}
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-semibold ${
                            rest.isOpen
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {rest.isOpen ? t.common.open : t.common.closed}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleRestaurantOpen(rest.id)}
                          className="min-h-[34px] px-3 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                        >
                          {rest.isOpen ? t.common.closed : t.common.open}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'riders' && (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-base font-bold text-[#111827]">
              {lang === 'am' ? 'የአቅርቦት አድራሾች' : 'Delivery Riders'} ({riders.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'አድራሽ' : 'Rider'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ተሽከርካሪ' : 'Vehicle'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'የተጠናቀቁ' : 'Completed'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ደረጃ' : 'Rating'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ሁኔታ' : 'Availability'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {riders.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3.5">
                      <div className="font-semibold text-[#111827]">{r.name}</div>
                      <div className="text-xs text-gray-400">{r.phone}</div>
                    </td>
                    <td className="px-6 py-3.5 text-gray-700">{r.vehicle}</td>
                    <td className="px-6 py-3.5 font-mono tabular-nums">{r.completedDeliveries}</td>
                    <td className="px-6 py-3.5 font-mono tabular-nums">{r.rating.toFixed(1)}</td>
                    <td className="px-6 py-3.5">
                      <select
                        aria-label={`Availability for ${r.name}`}
                        value={r.status}
                        onChange={(e) =>
                          updateRiderStatus(r.id, e.target.value as RiderProfile['status'])
                        }
                        className="min-h-[36px] px-2.5 rounded-lg border border-gray-300 text-xs font-semibold bg-white"
                      >
                        {(['Available', 'On Delivery', 'Offline'] as RiderProfile['status'][]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {formatRiderStatus(st)}
                            </option>
                          ),
                        )}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-[#111827]">
              {lang === 'am' ? 'ሁሉም የመድረክ ትዕዛዞች' : 'All Platform Orders'} ({orders.length})
            </h2>
            <select
              aria-label="Filter platform orders by status"
              value={adminOrderFilter}
              onChange={(e) => setAdminOrderFilter(e.target.value as 'All' | OrderStatus)}
              className="min-h-[38px] px-3 rounded-xl border border-gray-300 text-xs font-semibold bg-white"
            >
              <option value="All">{t.common.all}</option>
              {ALL_ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {formatStatus(st)}
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ትዕዛዝ' : 'Order'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ደንበኛ እና ሬስቶራንት' : 'Customer & Restaurant'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ጠቅላላ' : 'Total'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'የተመደበ አድራሽ' : 'Assigned Rider'}</th>
                  <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders
                  .filter((o) => adminOrderFilter === 'All' || o.status === adminOrderFilter)
                  .map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#111827]">
                        {order.orderNumber}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="font-semibold text-[#111827]">{order.customerName}</div>
                        <div className="text-xs text-gray-500">
                          {(() => {
                            const r = restaurants.find((rest) => rest.id === order.restaurantId);
                            return r ? getName(r) : order.restaurantName;
                          })()}
                        </div>
                      </td>
                      <td className="px-6 py-3.5 font-mono tabular-nums font-semibold">
                        {formatETB(order.total)}
                      </td>
                      <td className="px-6 py-3.5">
                        <select
                          aria-label={`Assign rider for ${order.orderNumber}`}
                          value={order.riderId || ''}
                          onChange={(e) => assignRiderToOrder(order.id, e.target.value)}
                          className="min-h-[36px] px-2.5 rounded-lg border border-gray-300 text-xs bg-white"
                        >
                          <option value="" disabled>
                            {lang === 'am' ? 'አድራሽ ይምረጡ' : 'Select rider'}
                          </option>
                          {riders.map((r) => (
                            <option key={r.id} value={r.id}>
                              {r.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-6 py-3.5">
                        <select
                          aria-label={`Order status for ${order.orderNumber}`}
                          value={order.status}
                          onChange={(e) =>
                            handleAdminOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          className="min-h-[36px] px-2.5 rounded-lg border border-gray-300 text-xs font-semibold bg-white"
                        >
                          {ALL_ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {formatStatus(st)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
