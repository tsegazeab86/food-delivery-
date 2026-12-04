import React from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Sparkles, Tag, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { formatETB } from '../utils/currency';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ open, onClose }) => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    cartDiscount,
    cartLoyaltyDiscount,
    redeemedPoints,
    estimatedPointsEarned,
    cartDeliveryFee,
    cartTotal,
    appliedPromoCode,
    applyPromoCode,
    increaseQty,
    decreaseQty,
    removeFromCart,
    clearCart,
  } = useApp();
  const { lang, t, getName } = useLanguage();
  const { navigate } = useRouter();

  if (!open) return null;

  const freeDeliveryTarget = 350;
  const remainingForFreeDel = Math.max(0, freeDeliveryTarget - cartSubtotal);
  const progressPct = Math.min(100, Math.round((cartSubtotal / freeDeliveryTarget) * 100));

  const goTo = (to: string) => {
    onClose();
    navigate(to);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={onClose} />

      <aside className="animate-drawer-enter relative z-10 w-full max-w-md bg-white dark:bg-[#0D1117] h-full shadow-2xl border-l border-gray-200 dark:border-white/10 flex flex-col">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                {t.cart.title}
              </h2>
              <p className="text-xs text-gray-500 dark:text-[#9CA3AF] font-mono tabular-nums">
                {cartCount} {cartCount === 1 ? t.common.item : t.common.items}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {cart.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-700 px-2 py-1"
              >
                {t.cart.clearCart}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close cart"
              className="min-w-[36px] min-h-[36px] rounded-lg border border-gray-200 dark:border-white/15 flex items-center justify-center text-gray-500 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Interactive FREEDEL threshold tracker */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-gray-50 dark:bg-[#171E2B] border-b border-gray-200/80 dark:border-white/10 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-gray-700 dark:text-gray-300">
                {remainingForFreeDel > 0
                  ? lang === 'am'
                    ? `ለነፃ አቅርቦት (FREEDEL) ${formatETB(remainingForFreeDel)} ይቀርዎታል`
                    : `Add ${formatETB(remainingForFreeDel)} more to unlock FREEDEL`
                  : lang === 'am'
                    ? 'ነፃ አቅርቦት (FREEDEL) ለማግኘት ብቁ ነዎት!'
                    : 'Unlocked FREEDEL zero delivery fee!'}
              </span>
              {remainingForFreeDel === 0 && appliedPromoCode !== 'FREEDEL' && (
                <button
                  type="button"
                  onClick={() => applyPromoCode('FREEDEL')}
                  className="text-[11px] font-bold text-[#F97316] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <Tag className="w-3 h-3" />
                  <span>{t.common.apply}</span>
                </button>
              )}
            </div>
            <div className="h-2 w-full rounded-full bg-gray-200 dark:bg-white/10 overflow-hidden">
              <div
                className="qb-progress-striped h-full rounded-full transition-transform duration-300 origin-left"
                style={{ transform: `scaleX(${progressPct / 100})` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="text-center py-14 px-4 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center mx-auto">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="font-display text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                {t.cart.emptyTitle}
              </h3>
              <p className="text-xs text-gray-500 dark:text-[#9CA3AF] leading-relaxed">
                {t.cart.emptySub}
              </p>
              <button
                type="button"
                onClick={() => goTo('/restaurants')}
                className="qb-btn-shine min-h-[42px] px-5 rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-xs font-semibold transition-colors"
              >
                {t.cart.browseRestaurants}
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const title = getName(item.menuItem);
              return (
                <div
                  key={item.menuItem.id}
                  className="p-3.5 rounded-2xl border border-gray-200/90 dark:border-white/10 bg-white dark:bg-[#171E2B] flex items-center gap-3.5"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 dark:bg-[#0D1117] shrink-0">
                    <SafeImage
                      src={item.menuItem.image}
                      alt={title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-sm font-bold text-[#111827] dark:text-[#F9FAFB] truncate">
                      {title}
                    </h3>
                    {item.note && (
                      <div className="text-[11px] font-medium text-[#F97316] truncate mt-0.5">
                        {item.note}
                      </div>
                    )}
                    <div className="font-mono text-xs font-semibold text-gray-600 dark:text-[#9CA3AF] tabular-nums mt-0.5">
                      {formatETB(item.menuItem.price * item.quantity)}
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <div className="inline-flex items-center border border-gray-200 dark:border-white/15 rounded-lg bg-gray-50 dark:bg-[#0D1117]">
                        <button
                          type="button"
                          onClick={() => decreaseQty(item.menuItem.id)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-700 dark:text-gray-200 hover:text-[#111827] dark:hover:text-white"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-bold tabular-nums dark:text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => increaseQty(item.menuItem.id)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-gray-700 dark:text-gray-200 hover:text-[#111827] dark:hover:text-white"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.menuItem.id)}
                        aria-label="Remove item"
                        className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#171E2B] space-y-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-gray-600 dark:text-[#9CA3AF]">
                <span>{t.cart.subtotal}</span>
                <span className="font-mono tabular-nums">{formatETB(cartSubtotal)}</span>
              </div>
              {cartDiscount > 0 && (
                <div className="flex justify-between text-emerald-700 dark:text-emerald-400 font-medium">
                  <span>
                    {t.cart.discount} ({appliedPromoCode})
                  </span>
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
              <div className="flex justify-between text-sm font-bold text-[#111827] dark:text-[#F9FAFB] pt-2 border-t border-gray-100 dark:border-white/10">
                <span>{t.cart.total}</span>
                <span className="font-mono tabular-nums">{formatETB(cartTotal)}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-gray-600 dark:text-[#9CA3AF] pt-0.5">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#F97316]" />
                  <span>{t.loyalty.pointsEarnedPreview}</span>
                </span>
                <span className="font-mono font-bold text-[#F97316] tabular-nums">
                  +{estimatedPointsEarned} {t.loyalty.ptsUnit}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => goTo('/cart')}
                className="min-h-[44px] rounded-xl border border-gray-200 dark:border-white/15 hover:border-gray-300 dark:hover:border-white/30 text-[#111827] dark:text-[#F9FAFB] text-xs font-semibold transition-colors"
              >
                {t.detail.viewCart}
              </button>
              <button
                type="button"
                onClick={() => goTo('/checkout')}
                className="qb-btn-shine qb-btn-gradient-slide qb-btn-arrow-slide min-h-[44px] rounded-xl text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <span>{lang === 'am' ? 'ክፍያ ቀጥል' : 'Checkout'}</span>
                <ArrowRight className="w-3.5 h-3.5 qb-arrow-icon" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
