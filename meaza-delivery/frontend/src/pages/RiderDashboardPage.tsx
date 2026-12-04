import React, { useMemo, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  History,
  Info,
  MapPin,
  Phone,
  Store,
  Truck,
} from 'lucide-react';
import { DashboardLayout, type DashboardNavItem } from '../components/DashboardLayout';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import type { OrderStatus, RiderProfile } from '../types/quickbite';
import { formatETB } from '../utils/currency';

export const RiderDashboardPage: React.FC = () => {
  const { session, orders, restaurants, updateOrderStatus, riders, updateRiderStatus, showToast } =
    useApp();
  const { lang, t, formatRiderStatus, getName, getAddress } = useLanguage();
  const [activeTab, setActiveTab] = useState('assigned');

  const RIDER_NAV: DashboardNavItem[] = [
    { id: 'assigned', label: lang === 'am' ? 'የተመደቡ አቅርቦቶች' : 'Assigned Deliveries', icon: Truck },
    { id: 'history', label: lang === 'am' ? 'የተጠናቀቁ ታሪክ' : 'Completed History', icon: History },
  ];

  const currentRider = useMemo(
    () => riders.find((r) => r.id === session?.user.id) || riders[0],
    [riders, session?.user.id],
  );

  const riderOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.riderId === currentRider?.id || (!o.riderId && o.status === 'Ready for Pickup'),
      ),
    [orders, currentRider?.id],
  );

  const activeDeliveries = useMemo(
    () => riderOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled'),
    [riderOrders],
  );

  const completedDeliveries = useMemo(
    () => riderOrders.filter((o) => o.status === 'Delivered'),
    [riderOrders],
  );

  const handleStatusUpdate = async (orderId: string, status: OrderStatus) => {
    await updateOrderStatus(orderId, status, 'rider');
  };

  return (
    <DashboardLayout
      roleLabel={t.dashboards.riderRole}
      requiredRole="rider"
      navItems={RIDER_NAV}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
    >
      <div className="space-y-6">
        {currentRider && (
          <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center">
                <Bike className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">{currentRider.name}</h1>
                <p className="text-xs text-gray-500 dark:text-[#9CA3AF]">
                  {currentRider.vehicle} · {currentRider.completedDeliveries}{' '}
                  {lang === 'am' ? 'ጉዞዎች' : 'completed trips'} · {currentRider.rating.toFixed(1)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-gray-500 dark:text-[#9CA3AF]">
                {lang === 'am' ? 'የስራ ሁኔታ፦' : 'Shift Status:'}
              </span>
              {(['Available', 'On Delivery', 'Offline'] as RiderProfile['status'][]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    updateRiderStatus(currentRider.id, st);
                    showToast(`${formatRiderStatus(st)}`);
                  }}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
                    currentRider.status === st
                      ? 'bg-[#111827] dark:bg-[#F97316] text-white border-[#111827] dark:border-[#F97316]'
                      : 'bg-white dark:bg-[#0D1117] text-gray-700 dark:text-[#9CA3AF] border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5 dark:hover:text-[#F9FAFB]'
                  }`}
                >
                  {formatRiderStatus(st)}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="bg-gray-50 dark:bg-[#171E2B]/80 border border-gray-200 dark:border-white/10 rounded-xl p-4 flex items-start gap-2.5 text-xs text-gray-600 dark:text-[#9CA3AF]">
          <Info className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
          <span>
            {lang === 'am'
              ? 'የአቅርቦት ሁኔታ ለውጦች በ PATCH /api/rider/orders/:id/status በኩል ከባክኤንድ ጋር ይገናኛሉ።'
              : 'Delivery status transitions sync via PATCH /api/rider/orders/:id/status once connected. Live GPS map tracking is intentionally omitted until a geolocation backend is integrated.'}
          </span>
        </div>

        {activeTab === 'assigned' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              {lang === 'am' ? 'የተመደቡ አቅርቦቶች' : 'Assigned Deliveries'} ({activeDeliveries.length})
            </h2>

            {activeDeliveries.length === 0 ? (
              <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-10 text-center text-sm text-gray-500 dark:text-[#9CA3AF]">
                {lang === 'am' ? 'በአሁኑ ጊዜ የተመደበ አቅርቦት የለም።' : 'No active deliveries assigned right now.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {activeDeliveries.map((order) => (
                  <article
                    key={order.id}
                    className="qb-card-lift bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-5 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2 pb-3 border-b border-gray-100 dark:border-white/10">
                        <div>
                          <div className="font-mono text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                            {order.orderNumber}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-[#9CA3AF]">
                            {order.items.reduce((acc, i) => acc + i.quantity, 0)} {t.common.items} ·{' '}
                            <span className="font-mono tabular-nums font-semibold text-[#111827] dark:text-[#FFF7ED]">
                              {formatETB(order.total)}
                            </span>
                          </div>
                        </div>
                        <StatusBadge status={order.status} />
                      </div>

                      <div className="p-3 rounded-lg bg-gray-50 dark:bg-[#0D1117]/70 border border-gray-200 dark:border-white/10 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-[#9CA3AF] flex items-center gap-1.5">
                          <Store className="w-3.5 h-3.5 text-[#F97316]" />
                          <span>{lang === 'am' ? 'መውሰጃ ሬስቶራንት' : 'Pickup Restaurant'}</span>
                        </div>
                        <div className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                          {(() => {
                            const r = restaurants.find((rest) => rest.id === order.restaurantId);
                            return r ? getName(r) : order.restaurantName;
                          })()}
                        </div>
                        <div className="text-xs text-gray-600 dark:text-[#9CA3AF]">
                          {(() => {
                            const r = restaurants.find((rest) => rest.id === order.restaurantId);
                            return r ? getAddress(r) : order.restaurantAddress;
                          })()}
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-orange-50/50 dark:bg-orange-500/10 border border-orange-100 dark:border-orange-500/20 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-[#D6A756] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                          <span>{lang === 'am' ? 'የደንበኛ መድረሻ' : 'Customer Drop-off'}</span>
                        </div>
                        <div className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">{order.customerName}</div>
                        <div className="text-xs text-gray-700 dark:text-[#F9FAFB]/90">{order.deliveryAddress}</div>
                        <div className="text-xs text-gray-600 dark:text-[#9CA3AF] inline-flex items-center gap-1 pt-0.5">
                          <Phone className="w-3 h-3" />
                          <span>{order.customerPhone}</span>
                        </div>
                        {order.deliveryInstructions && (
                          <div className="text-xs text-orange-800 dark:text-orange-300 pt-1">
                            {order.deliveryInstructions}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2">
                      {order.status !== 'Out for Delivery' && (
                        <button
                          type="button"
                          onClick={() => handleStatusUpdate(order.id, 'Out for Delivery')}
                          className="flex-1 min-h-[42px] px-4 rounded-lg bg-[#111827] dark:bg-white/10 hover:bg-gray-800 dark:hover:bg-white/20 text-white text-xs font-semibold transition-colors"
                        >
                          {lang === 'am' ? 'በመንገድ ላይ ነኝ' : 'Mark Out for Delivery'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(order.id, 'Delivered')}
                        className="qb-btn-shine flex-1 min-h-[42px] px-4 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{lang === 'am' ? 'ደርሷል በል' : 'Mark Delivered'}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'history' && (
          <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-white/10">
              <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                {lang === 'am' ? 'የተጠናቀቁ አቅርቦቶች' : 'Completed Deliveries'} ({completedDeliveries.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 dark:bg-[#0D1117]/60 text-xs text-gray-500 dark:text-[#9CA3AF] uppercase">
                  <tr>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ትዕዛዝ' : 'Order'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ሬስቶራንት' : 'Restaurant'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ደንበኛ' : 'Customer & Address'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ጠቅላላ' : 'Total'}</th>
                    <th className="px-6 py-3 font-semibold">{lang === 'am' ? 'ሁኔታ' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-white/10">
                  {completedDeliveries.map((order) => (
                    <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="px-6 py-3.5 font-mono text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                        {order.orderNumber}
                      </td>
                      <td className="px-6 py-3.5 text-gray-700 dark:text-[#F9FAFB]">
                        {(() => {
                          const r = restaurants.find((rest) => rest.id === order.restaurantId);
                          return r ? getName(r) : order.restaurantName;
                        })()}
                      </td>
                      <td className="px-6 py-3.5 text-gray-600 dark:text-[#9CA3AF]">
                        <div className="dark:text-[#F9FAFB]">{order.customerName}</div>
                        <div className="text-xs text-gray-400 dark:text-[#9CA3AF]">{order.deliveryAddress}</div>
                      </td>
                      <td className="px-6 py-3.5 font-mono tabular-nums font-semibold dark:text-[#FFF7ED]">
                        {formatETB(order.total)}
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
        )}
      </div>
    </DashboardLayout>
  );
};
