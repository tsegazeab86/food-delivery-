import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Sparkles, Tag, Trash2, X } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { promoApi } from '../services/api';
import { formatETB } from '../utils/currency';

export const CartPage: React.FC = () => {
  const {
    cart,
    cartSubtotal,
    cartDiscount,
    cartLoyaltyDiscount,
    redeemedPoints,
    estimatedPointsEarned,
    cartDeliveryFee,
    cartTotal,
    appliedPromoCode,
    applyPromoCode,
    removePromoCode,
    increaseQty,
    decreaseQty,
    removeFromCart,
    clearCart,
    restaurants,
  } = useApp();
  const { t, formatCategory, getName } = useLanguage();
  const { navigate } = useRouter();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    if (!promoInput.trim()) return;
    await promoApi.validatePromo(promoInput.trim(), cartSubtotal);
    const res = applyPromoCode(promoInput);
    if (!res.ok) {
      setPromoError(res.message);
    } else {
      setPromoInput('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-2xl p-8 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center mb-4">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB]">{t.cart.emptyTitle}</h1>
        <p className="text-sm text-gray-500 dark:text-[#9CA3AF] mt-2">{t.cart.emptySub}</p>
        <button
          type="button"
          onClick={() => navigate('/restaurants')}
          className="qb-btn-shine qb-btn-gradient-slide mt-6 min-h-[44px] px-6 rounded-xl text-white text-sm font-semibold"
        >
          {t.cart.browseRestaurants}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-[#F97316] leading-none">{t.cart.eyebrow}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
            {t.cart.title}
          </h1>
          <p className="text-sm text-gray-500 dark:text-[#9CA3AF] mt-1">
            {t.cart.orderingFrom}{' '}
            {(() => {
              const r = restaurants.find((rest) => rest.id === cart[0].restaurantId);
              return r ? getName(r) : cart[0].restaurantName;
            })()}
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="min-h-[40px] px-3 rounded-lg text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 inline-flex items-center gap-1.5"
        >
          <Trash2 className="w-4 h-4" />
          <span>{t.cart.clearCart}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl divide-y divide-gray-100 dark:divide-white/10 shadow-xs">
          {cart.map((item) => (
            <div key={item.menuItem.id} className="p-4 sm:p-5 flex items-center gap-4">
              <div className="w-20 h-20 rounded-xl overflow-hidden bg-gray-100 dark:bg-[#0D1117] shrink-0">
                <SafeImage
                  src={item.menuItem.image}
                  alt={getName(item.menuItem)}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-display text-base font-bold text-[#111827] dark:text-[#F9FAFB] truncate">
                  {getName(item.menuItem)}
                </h3>
                <p className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-0.5">
                  {formatCategory(item.menuItem.category)}
                </p>
                {item.note && (
                  <p className="text-xs font-medium text-[#F97316] mt-0.5">{item.note}</p>
                )}
                <div className="font-mono text-sm font-semibold text-[#111827] dark:text-[#FFF7ED] tabular-nums mt-1.5">
                  {formatETB(item.menuItem.price)} {t.common.each}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="flex items-center border border-gray-200 dark:border-white/15 rounded-xl bg-gray-50 dark:bg-[#0D1117]">
                  <button
                    type="button"
                    onClick={() => decreaseQty(item.menuItem.id)}
                    aria-label="Decrease quantity"
                    className="min-w-[38px] min-h-[38px] flex items-center justify-center text-gray-700 dark:text-gray-200 hover:text-[#111827] dark:hover:text-white"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-7 text-center font-mono text-sm font-semibold tabular-nums dark:text-white">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => increaseQty(item.menuItem.id)}
                    aria-label="Increase quantity"
                    className="min-w-[38px] min-h-[38px] flex items-center justify-center text-gray-700 dark:text-gray-200 hover:text-[#111827] dark:hover:text-white"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.menuItem.id)}
                  aria-label="Remove item"
                  className="min-w-[38px] min-h-[38px] flex items-center justify-center text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card + Promo Code */}
        <div className="lg:col-span-4 bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-4 shadow-xs">
          <div>
            <p className="font-hand text-lg text-[#F97316] leading-none">
              {t.cart.summaryEyebrow}
            </p>
            <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
              {t.cart.summaryTitle}
            </h2>
          </div>

          <form onSubmit={handleApplyPromo} className="space-y-2">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-gray-400 dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder={t.cart.promoPlaceholder}
                  className="qb-input-glow w-full min-h-[40px] pl-8 pr-3 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-xs font-mono uppercase text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-[#111827] dark:bg-[#F97316] hover:bg-gray-800 dark:hover:bg-[#EA580C] text-white text-xs font-semibold whitespace-nowrap transition-colors"
              >
                {t.common.apply}
              </button>
            </div>
            {promoError && <p className="text-xs text-red-600 dark:text-red-400">{promoError}</p>}
            {appliedPromoCode && (
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-300">
                <span className="font-mono font-semibold">
                  {t.cart.promoApplied}: {appliedPromoCode}
                </span>
                <button
                  type="button"
                  onClick={removePromoCode}
                  aria-label={t.common.remove}
                  className="text-emerald-700 dark:text-emerald-300 hover:text-emerald-950"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </form>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-gray-600 dark:text-[#9CA3AF]">
              <span>{t.cart.subtotal}</span>
              <span className="font-mono tabular-nums">{formatETB(cartSubtotal)}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-medium">
                <span>{t.cart.discount}</span>
                <span className="font-mono tabular-nums">-{formatETB(cartDiscount)}</span>
              </div>
            )}
            {cartLoyaltyDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-medium">
                <span>
                  {t.loyalty.discountApplied} ({redeemedPoints} {t.loyalty.ptsUnit})
                </span>
                <span className="font-mono tabular-nums">-{formatETB(cartLoyaltyDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-600 dark:text-[#9CA3AF]">
              <span>{t.cart.deliveryFee}</span>
              <span className="font-mono tabular-nums">
                {cartDeliveryFee === 0 ? t.cart.free : formatETB(cartDeliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#111827] dark:text-[#F9FAFB] pt-3 border-t border-gray-200 dark:border-white/10">
              <span>{t.cart.total}</span>
              <span className="font-mono tabular-nums">{formatETB(cartTotal)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600 dark:text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
                <span>{t.loyalty.pointsEarnedPreview}</span>
              </span>
              <span className="font-mono font-bold text-[#F97316] tabular-nums">
                +{estimatedPointsEarned} {t.loyalty.ptsUnit}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="qb-btn-shine qb-btn-gradient-slide qb-btn-3d-press qb-btn-arrow-slide w-full min-h-[48px] px-5 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2"
          >
            <span>{t.cart.proceedCheckout}</span>
            <ArrowRight className="w-4 h-4 qb-arrow-icon" />
          </button>
        </div>
      </div>
    </div>
  );
};
