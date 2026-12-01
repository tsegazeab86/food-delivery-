import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Banknote,
  Building2,
  Check,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CartItem,
  DeliveryAddress,
  Language,
  PaymentMethod,
  PromoValidation,
  Restaurant,
} from '../types/delivery';
import { t } from '../data/translations';

interface CartCheckoutDrawerProps {
  open: boolean;
  lang: Language;
  cart: CartItem[];
  restaurant: Restaurant | null;
  address: DeliveryAddress;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onClearCart: () => void;
  onOpenAddressModal: () => void;
  onOrderPlaced: (orderId: string) => void;
}

export const CartCheckoutDrawer: React.FC<CartCheckoutDrawerProps> = ({
  open,
  lang,
  cart,
  restaurant,
  address,
  onClose,
  onUpdateQty,
  onClearCart,
  onOpenAddressModal,
  onOrderPlaced,
}) => {
  const copy = t(lang);
  const [promoInput, setPromoInput] = useState('');
  const [promoState, setPromoState] = useState<PromoValidation | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [tip, setTip] = useState<number>(20);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('telebirr');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const baseDeliveryFee = restaurant ? restaurant.deliveryFee : 30;
  const deliveryFee = subtotal >= 1000 ? 0 : baseDeliveryFee;
  const serviceFee = Math.round(subtotal * 0.04);
  const discount = promoState?.valid ? promoState.discountAmount : 0;
  const total = Math.max(0, subtotal - discount + deliveryFee + serviceFee + tip);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    try {
      const res = await fetch('/api/promo/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoInput, subtotal }),
      });
      const data: PromoValidation = await res.json();
      setPromoState(data);
    } catch {
      setPromoState({
        valid: false,
        code: promoInput,
        discountAmount: 0,
        label: { am: '', en: '' },
        error: { am: 'ኮዱን ማረጋገጥ አልተቻለም', en: 'Unable to validate promo code' },
      });
    } finally {
      setPromoLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!restaurant || cart.length === 0 || submitting) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          restaurantId: restaurant.id,
          items: cart.map((c) => ({
            menuItemId: c.menuItem.id,
            quantity: c.quantity,
            portion: c.portion,
            spiceLevel: c.spiceLevel,
            addonIds: c.selectedAddons.map((a) => a.id),
            note: c.note,
          })),
          addressId: address.id.startsWith('addr-custom-') ? undefined : address.id,
          customAddress: address.id.startsWith('addr-custom-') ? address : undefined,
          paymentMethod,
          promoCode: promoState?.valid ? promoState.code : undefined,
          tip,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        throw new Error(data.error || 'Failed to place order');
      }
      setPromoState(null);
      setPromoInput('');
      onClearCart();
      onClose();
      onOrderPlaced(data.order.id);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : lang === 'am'
            ? 'ትዕዛዝ መላክ አልተቻለም'
            : 'Failed to place order',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cart-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={copy.yourCart}
          onClick={onClose}
        >
          <motion.div
            key="cart-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 340, damping: 34 }}
            className="w-full sm:max-w-md bg-white h-full flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-lg font-bold text-[#1C1613]">{copy.yourCart}</h2>
                {restaurant && cart.length > 0 && (
                  <p className="text-xs text-zinc-500 mt-0.5">{restaurant.name[lang]}</p>
                )}
              </div>
              <div className="flex items-center gap-1">
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="min-h-[44px] px-3 text-xs font-medium text-zinc-500 hover:text-[#C83A1E] flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{copy.clearCart}</span>
                  </button>
                )}
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={onClose}
                  aria-label={copy.cancel}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-500 hover:text-[#1C1613]"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#F7F5F0] flex items-center justify-center text-zinc-400 mb-4">
                  <ShoppingBag className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[#1C1613]">{copy.emptyCartTitle}</h3>
                <p className="text-sm text-zinc-500 mt-1.5 max-w-xs">{copy.emptyCartDesc}</p>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={onClose}
                  className="mt-6 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1C1613] text-white text-sm font-semibold hover:bg-[#2F2520] transition-colors"
                >
                  {copy.browseMenu}
                </motion.button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                  {/* Delivery Address Strip */}
                  <div className="p-3.5 rounded-xl bg-[#F7F5F0] border border-zinc-200/80 flex items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <MapPin className="w-4 h-4 text-[#C83A1E] shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-xs text-zinc-500">{copy.deliveringTo}</div>
                        <div className="text-sm font-semibold text-[#1C1613] truncate">
                          {address.label[lang]}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenAddressModal}
                      className="min-h-[40px] px-3 text-xs font-semibold text-[#C83A1E] hover:bg-[#C83A1E]/10 rounded-lg shrink-0 transition-colors"
                    >
                      {copy.changeAddress}
                    </button>
                  </div>

                  {/* Cart Line Items */}
                  <div className="divide-y divide-zinc-100">
                    <AnimatePresence initial={false}>
                      {cart.map((item) => (
                        <motion.div
                          key={item.cartItemId}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.18 }}
                          className="py-3.5 flex items-start justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold text-[#1C1613]">
                              {item.menuItem.name[lang]}
                            </div>
                            <div className="text-xs text-zinc-500 mt-0.5 space-x-1.5">
                              <span>
                                {item.portion === 'large'
                                  ? copy.portionLarge
                                  : copy.portionRegular}
                              </span>
                              {item.menuItem.spiceOptions && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>
                                    {item.spiceLevel === 'mild'
                                      ? copy.spiceMild
                                      : item.spiceLevel === 'hot'
                                        ? copy.spiceHot
                                        : copy.spiceMedium}
                                  </span>
                                </>
                              )}
                            </div>
                            {item.selectedAddons.length > 0 && (
                              <div className="text-xs text-zinc-500 mt-0.5">
                                + {item.selectedAddons.map((a) => a.name[lang]).join(', ')}
                              </div>
                            )}
                            {item.note && (
                              <div className="text-xs text-zinc-400 italic mt-0.5">“{item.note}”</div>
                            )}
                            <div className="font-mono text-xs font-semibold text-[#1C1613] tabular-nums mt-1.5">
                              {item.unitPrice * item.quantity} {copy.currency}
                            </div>
                          </div>

                          <div className="flex items-center border border-zinc-200 rounded-lg bg-[#F7F5F0] shrink-0">
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() => onUpdateQty(item.cartItemId, -1)}
                              aria-label="Decrease quantity"
                              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-600 hover:text-[#1C1613]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </motion.button>
                            <span className="w-6 text-center font-mono text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <motion.button
                              whileTap={{ scale: 0.85 }}
                              type="button"
                              onClick={() => onUpdateQty(item.cartItemId, 1)}
                              aria-label="Increase quantity"
                              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-zinc-600 hover:text-[#1C1613]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </motion.button>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Promo Code */}
                  <div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder={copy.promoCodePlaceholder}
                        className="flex-1 min-h-[44px] rounded-xl border border-zinc-200 bg-[#F7F5F0] px-3.5 text-sm text-[#1C1613] uppercase placeholder:normal-case placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#C83A1E]/30 focus:border-[#C83A1E]"
                      />
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        type="button"
                        onClick={handleApplyPromo}
                        disabled={promoLoading}
                        className="min-h-[44px] px-4 rounded-xl bg-[#1C1613] hover:bg-[#2F2520] text-white text-xs font-semibold whitespace-nowrap shrink-0 disabled:opacity-50 transition-colors"
                      >
                        {copy.applyPromo}
                      </motion.button>
                    </div>
                    {promoState && (
                      <div
                        className={`mt-2 text-xs flex items-center justify-between ${
                          promoState.valid ? 'text-[#15803D]' : 'text-[#C83A1E]'
                        }`}
                      >
                        <span>
                          {promoState.valid
                            ? `${copy.promoApplied}: ${promoState.label[lang]} (-${promoState.discountAmount} ${copy.currency})`
                            : promoState.error?.[lang]}
                        </span>
                        {promoState.valid && (
                          <button
                            type="button"
                            onClick={() => {
                              setPromoState(null);
                              setPromoInput('');
                            }}
                            className="underline font-medium ml-2"
                          >
                            {copy.removePromo}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Driver Tip */}
                  <div>
                    <div className="text-xs font-semibold text-zinc-700 mb-2">{copy.driverTip}</div>
                    <div className="grid grid-cols-4 gap-2">
                      {[0, 20, 50, 100].map((val) => {
                        const active = tip === val;
                        return (
                          <motion.button
                            key={val}
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() => setTip(val)}
                            className={`min-h-[40px] rounded-xl border font-mono text-xs font-semibold tabular-nums transition-colors ${
                              active
                                ? 'border-[#1C1613] bg-[#1C1613] text-white'
                                : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                            }`}
                          >
                            {val === 0 ? '0' : `${val} ${copy.currency}`}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Payment Method */}
                  <div>
                    <div className="text-xs font-semibold text-zinc-700 mb-2">
                      {copy.paymentMethod}
                    </div>
                    <div className="space-y-2">
                      {(
                        [
                          { id: 'telebirr', label: copy.payTelebirr, icon: Smartphone },
                          { id: 'cbebirr', label: copy.payCbe, icon: Building2 },
                          { id: 'cash', label: copy.payCash, icon: Banknote },
                        ] as const
                      ).map((pm) => {
                        const Icon = pm.icon;
                        const active = paymentMethod === pm.id;
                        return (
                          <motion.button
                            key={pm.id}
                            whileTap={{ scale: 0.985 }}
                            type="button"
                            onClick={() => setPaymentMethod(pm.id)}
                            className={`w-full min-h-[48px] px-3.5 rounded-xl border flex items-center justify-between transition-colors ${
                              active
                                ? 'border-[#C83A1E] bg-[#C83A1E]/6 text-[#1C1613]'
                                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Icon
                                className={`w-4 h-4 ${
                                  active ? 'text-[#C83A1E]' : 'text-zinc-400'
                                }`}
                              />
                              <span className="text-sm font-medium">{pm.label}</span>
                            </div>
                            {active && <Check className="w-4 h-4 text-[#C83A1E]" />}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Totals Summary */}
                  <div className="pt-3 border-t border-zinc-200 space-y-2 text-sm">
                    <div className="flex justify-between text-zinc-600">
                      <span>{copy.subtotal}</span>
                      <span className="font-mono tabular-nums">
                        {subtotal} {copy.currency}
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-600">
                      <span>{copy.deliveryFee}</span>
                      <span className="font-mono tabular-nums">
                        {deliveryFee === 0 ? copy.freeDelivery : `${deliveryFee} ${copy.currency}`}
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-600">
                      <span>{copy.serviceFee}</span>
                      <span className="font-mono tabular-nums">
                        {serviceFee} {copy.currency}
                      </span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-[#15803D] font-medium">
                        <span>{copy.discount}</span>
                        <span className="font-mono tabular-nums">
                          -{discount} {copy.currency}
                        </span>
                      </div>
                    )}
                    {tip > 0 && (
                      <div className="flex justify-between text-zinc-600">
                        <span>{copy.driverTip}</span>
                        <span className="font-mono tabular-nums">
                          {tip} {copy.currency}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-bold text-[#1C1613] pt-2 border-t border-zinc-200">
                      <span>{copy.total}</span>
                      <span className="font-mono tabular-nums">
                        {total} {copy.currency}
                      </span>
                    </div>
                  </div>

                  {submitError && (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                      {submitError}
                    </div>
                  )}
                </div>

                {/* Bottom CTA */}
                <div className="p-4 pb-safe border-t border-zinc-200 bg-white shrink-0">
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    type="button"
                    disabled={submitting}
                    onClick={handlePlaceOrder}
                    className="w-full min-h-[50px] px-5 rounded-xl bg-[#C83A1E] hover:bg-[#A62E17] text-white font-semibold text-sm flex items-center justify-between transition-colors disabled:opacity-60 shadow-lg shadow-[#C83A1E]/25"
                  >
                    <span>{submitting ? copy.placingOrder : copy.placeOrder}</span>
                    <span className="font-mono tabular-nums">
                      {total} {copy.currency}
                    </span>
                  </motion.button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
