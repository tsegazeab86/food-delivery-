import React, { useState } from 'react';
import { CheckCircle2, ClipboardList, MapPin, Sparkles, Star } from 'lucide-react';
import { LoyaltyPointsSystem } from '../components/LoyaltyPointsSystem';
import { StatusBadge } from '../components/StatusBadge';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { formatETB } from '../utils/currency';

export const OrdersPage: React.FC = () => {
  const { orders, restaurants, menuItems, lastPlacedOrderId, reviews, addReview, session } =
    useApp();
  const { lang, t, formatStatus, getName } = useLanguage();
  const { navigate } = useRouter();

  const [reviewingOrderId, setReviewingOrderId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const getOrderRestaurantName = (restaurantId: string, fallbackName: string) => {
    const rest = restaurants.find((r) => r.id === restaurantId);
    return rest ? getName(rest) : fallbackName;
  };

  const getOrderDishName = (menuItemId: string, fallbackName: string) => {
    const dish = menuItems.find((m) => m.id === menuItemId);
    return dish ? getName(dish) : fallbackName;
  };

  const formatPaymentLabel = (label: string) => {
    if (lang !== 'am') return label;
    if (label === 'Cash on Delivery (Preview)' || label === 'Cash on Delivery') {
      return 'ሲደርስ በጥሬ ገንዘብ';
    }
    if (label === 'Pending Backend Payment Integration') {
      return 'በመጠባበቅ ላይ ያለ የክፍያ ውህደት';
    }
    return label;
  };

  const confirmedOrder = lastPlacedOrderId
    ? orders.find((o) => o.id === lastPlacedOrderId)
    : null;

  const submitOrderReview = async (orderId: string, restaurantId: string) => {
    if (comment.trim().length < 2) return;
    const payload = {
      restaurantId,
      orderId,
      customerName: session?.user.name || (lang === 'am' ? 'እንግዳ ተጠቃሚ' : 'Guest Diner'),
      rating,
      comment: comment.trim(),
    };
    await addReview(payload);
    setReviewingOrderId(null);
    setComment('');
    setRating(5);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="font-hand text-xl text-[#F97316] leading-none">{t.orders.eyebrow}</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
          {t.orders.title}
        </h1>
        <p className="text-sm text-gray-600 dark:text-[#9CA3AF] mt-1">{t.orders.subtitle}</p>
      </div>

      {confirmedOrder && (
        <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-5 flex items-start gap-3.5">
          <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-base font-bold text-emerald-950 dark:text-emerald-200">
              {t.orders.confirmedPrefix} · {confirmedOrder.orderNumber}
            </h2>
            <p className="text-sm text-emerald-800 dark:text-emerald-300 mt-1">
              {t.orders.confirmedBody1}{' '}
              <span className="font-semibold">
                {getOrderRestaurantName(confirmedOrder.restaurantId, confirmedOrder.restaurantName)}
              </span>{' '}
              {t.orders.confirmedBody2}{' '}
              <span className="font-semibold">{formatStatus(confirmedOrder.status)}</span>.
              {confirmedOrder.pointsEarned && confirmedOrder.pointsEarned > 0 && (
                <span className="ml-2 font-mono font-bold text-emerald-900 dark:text-emerald-200 tabular-nums">
                  (+{confirmedOrder.pointsEarned} {t.loyalty.ptsUnit})
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      <LoyaltyPointsSystem variant="tracker" compact />

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-10 text-center max-w-md mx-auto">
          <ClipboardList className="w-8 h-8 mx-auto text-gray-400 dark:text-[#9CA3AF] mb-3" />
          <h2 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.orders.emptyTitle}
          </h2>
          <p className="text-sm text-gray-500 dark:text-[#9CA3AF] mt-1">{t.orders.emptySub}</p>
          <button
            type="button"
            onClick={() => navigate('/restaurants')}
            className="qb-btn-shine mt-5 min-h-[44px] px-5 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold"
          >
            {t.orders.exploreRestaurants}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const steps = [
              'Pending',
              'Confirmed',
              'Preparing',
              'Ready for Pickup',
              'Out for Delivery',
              'Delivered',
            ] as const;
            const currentIdx = steps.indexOf(order.status as (typeof steps)[number]);
            const isCancelled = order.status === 'Cancelled';
            const alreadyReviewed = reviews.some((r) => r.orderId === order.id);
            const isReviewOpen = reviewingOrderId === order.id;

            return (
              <article
                key={order.id}
                className="qb-card-lift bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-gray-100 dark:border-white/10">
                  <div>
                    <div className="text-xs font-mono text-gray-500 dark:text-[#9CA3AF]">
                      {order.orderNumber} · {new Date(order.createdAt).toLocaleString()}
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#111827] dark:text-[#F9FAFB] mt-0.5">
                      {getOrderRestaurantName(order.restaurantId, order.restaurantName)}
                    </h3>
                    <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-1 inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 dark:text-[#9CA3AF]" />
                      <span>{order.deliveryAddress}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-start sm:items-end gap-1.5">
                    <StatusBadge status={order.status} />
                    <span className="font-mono text-base font-bold text-[#111827] dark:text-[#FFF7ED] tabular-nums">
                      {formatETB(order.total)}
                    </span>
                  </div>
                </div>

                {!isCancelled && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
                    {steps.map((step, idx) => {
                      const reached = currentIdx >= idx;
                      return (
                        <div key={step} className="space-y-1">
                          <div
                            className={`h-2 rounded-full transition-colors ${
                              reached ? 'qb-progress-striped' : 'bg-gray-200 dark:bg-white/10'
                            }`}
                          />
                          <div
                            className={`text-[11px] truncate ${
                              reached
                                ? 'font-semibold text-[#111827] dark:text-[#F9FAFB]'
                                : 'text-gray-400 dark:text-gray-500'
                            }`}
                          >
                            {formatStatus(step)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="space-y-1.5 text-sm">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between gap-2 text-gray-700 dark:text-gray-300">
                      <div>
                        <span>
                          <span className="font-mono text-xs text-gray-500 dark:text-[#9CA3AF] mr-2">
                            {item.quantity}x
                          </span>
                          {getOrderDishName(item.menuItemId, item.name)}
                        </span>
                        {item.note && (
                          <span className="ml-2 text-xs text-[#F97316] font-medium">
                            ({item.note})
                          </span>
                        )}
                      </div>
                      <span className="font-mono tabular-nums shrink-0 dark:text-[#FFF7ED]">
                        {formatETB(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                  {order.discountAmount && order.discountAmount > 0 && (
                    <div className="flex justify-between text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      <span>
                        {t.cart.discount} ({order.promoCode})
                      </span>
                      <span className="font-mono tabular-nums">
                        -{formatETB(order.discountAmount)}
                      </span>
                    </div>
                  )}
                  {order.loyaltyDiscountAmount && order.loyaltyDiscountAmount > 0 && (
                    <div className="flex justify-between text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      <span>
                        {t.loyalty.discountApplied} ({order.pointsRedeemed} {t.loyalty.ptsUnit})
                      </span>
                      <span className="font-mono tabular-nums">
                        -{formatETB(order.loyaltyDiscountAmount)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 dark:text-[#9CA3AF]">
                  <div className="flex flex-wrap items-center gap-3">
                    <span>
                      {t.orders.payment}: {formatPaymentLabel(order.paymentMethodLabel)}
                    </span>
                    {order.riderName && (
                      <span>
                        · {t.orders.assignedRider}: {order.riderName}
                      </span>
                    )}
                    {order.pointsEarned && order.pointsEarned > 0 && (
                      <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#F97316] tabular-nums">
                        · <Sparkles className="w-3 h-3" />
                        +{order.pointsEarned} {t.loyalty.ptsUnit}
                      </span>
                    )}
                  </div>

                  {order.status === 'Delivered' && (
                    <div>
                      {alreadyReviewed ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600 dark:fill-emerald-400 dark:text-emerald-400" />
                          <span>{t.orders.reviewedBadge}</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setReviewingOrderId(isReviewOpen ? null : order.id)
                          }
                          className="font-semibold text-[#F97316] hover:text-[#EA580C] inline-flex items-center gap-1"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>{t.orders.rateOrder}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {isReviewOpen && !alreadyReviewed && (
                  <div className="p-4 rounded-xl bg-gray-50 dark:bg-[#0D1117] border border-gray-200 dark:border-white/10 space-y-3">
                    <div className="text-xs font-semibold text-[#111827] dark:text-[#F9FAFB]">
                      {t.orders.reviewHint}{' '}
                      {getOrderRestaurantName(order.restaurantId, order.restaurantName)}?
                    </div>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          aria-label={lang === 'am' ? `${s} ኮከብ` : `${s} stars`}
                        >
                          <Star
                            className={`w-5 h-5 ${
                              s <= rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-gray-300 dark:text-white/20'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={2}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder={t.detail.reviewPlaceholder}
                      className="qb-input-glow w-full p-2.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#171E2B] text-xs text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => submitOrderReview(order.id, order.restaurantId)}
                        className="min-h-[36px] px-4 rounded-lg bg-[#111827] dark:bg-[#F97316] text-white text-xs font-semibold"
                      >
                        {t.detail.submitReview}
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewingOrderId(null)}
                        className="min-h-[36px] px-3 rounded-lg border border-gray-200 dark:border-white/15 bg-white dark:bg-[#171E2B] text-xs font-medium text-gray-600 dark:text-gray-300"
                      >
                        {t.common.cancel}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
