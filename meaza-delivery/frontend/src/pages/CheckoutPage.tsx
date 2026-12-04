import React, { useEffect, useState } from 'react';
import { ArrowLeft, Info, MapPin, Sparkles } from 'lucide-react';
import { LoyaltyPointsSystem } from '../components/LoyaltyPointsSystem';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { formatETB } from '../utils/currency';

export const CheckoutPage: React.FC = () => {
  const {
    session,
    cart,
    cartSubtotal,
    cartDiscount,
    cartLoyaltyDiscount,
    redeemedPoints,
    estimatedPointsEarned,
    cartDeliveryFee,
    cartTotal,
    appliedPromoCode,
    savedAddresses,
    restaurants,
    placeOrder,
  } = useApp();
  const { lang, t, formatAddressLabel, getName } = useLanguage();
  const { navigate } = useRouter();

  const defaultAddr = savedAddresses.find((a) => a.isDefault) || savedAddresses[0];

  const [customerName, setCustomerName] = useState(session?.user.name || '');
  const [customerPhone, setCustomerPhone] = useState(session?.user.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState(
    session?.user.address || defaultAddr?.street || '',
  );
  const [instructions, setInstructions] = useState(defaultAddr?.instructions || '');
  const [paymentChoice, setPaymentChoice] = useState<'cash' | 'backend_card'>('cash');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (session?.user) {
      setCustomerName((prev) => prev || session.user.name);
      setCustomerPhone((prev) => prev || session.user.phone);
      setDeliveryAddress((prev) => prev || session.user.address);
    }
  }, [session?.user]);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-8 text-center">
        <h1 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
          {t.checkout.emptyTitle}
        </h1>
        <p className="text-sm text-gray-500 dark:text-[#9CA3AF] mt-1.5">{t.checkout.emptySub}</p>
        <button
          type="button"
          onClick={() => navigate('/restaurants')}
          className="mt-5 min-h-[44px] px-5 rounded-lg bg-[#F97316] text-white text-sm font-semibold"
        >
          {t.cart.browseRestaurants}
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2) {
      setError(lang === 'am' ? 'እባክዎ ሙሉ ስምዎን ያስገቡ።' : 'Please enter your full name.');
      return;
    }
    if (customerPhone.trim().length < 7) {
      setError(
        lang === 'am' ? 'እባክዎ ትክክለኛ ስልክ ቁጥር ያስገቡ።' : 'Please enter a valid contact phone number.',
      );
      return;
    }
    if (deliveryAddress.trim().length < 5) {
      setError(
        lang === 'am'
          ? 'እባክዎ ሙሉ የአቅርቦት አድራሻ ያስገቡ።'
          : 'Please enter a complete delivery street address.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const paymentMethodLabel =
        paymentChoice === 'cash'
          ? lang === 'am'
            ? 'ሲደርስ በጥሬ ገንዘብ'
            : 'Cash on Delivery'
          : lang === 'am'
            ? 'ዲጂታል / ቴሌብር ክፍያ'
            : 'Digital / Card Payment';

      const result = await placeOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryAddress: deliveryAddress.trim(),
        deliveryInstructions: instructions.trim(),
        paymentMethodLabel,
      });

      if (!result.ok) {
        setError(
          result.error || (lang === 'am' ? 'ትዕዛዙን መላክ አልተቻለም።' : 'Could not submit order.'),
        );
        return;
      }
      navigate('/orders');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate('/cart')}
        className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t.checkout.backToCart}</span>
      </button>

      <div>
        <p className="font-hand text-xl text-[#F97316] leading-none">{t.checkout.eyebrow}</p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
          {t.checkout.title}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-4 shadow-xs">
            <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              {t.checkout.deliveryInfo}
            </h2>

            {savedAddresses.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-gray-500 dark:text-[#9CA3AF]">
                  {t.checkout.savedAddressesLabel}
                </div>
                <div className="flex flex-wrap gap-2">
                  {savedAddresses.map((addr) => {
                    const selected = deliveryAddress === addr.street;
                    return (
                      <button
                        key={addr.id}
                        type="button"
                        onClick={() => {
                          setDeliveryAddress(addr.street);
                          if (addr.instructions) setInstructions(addr.instructions);
                        }}
                        className={`min-h-[36px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                          selected
                            ? 'bg-[#111827] dark:bg-[#F97316] text-white border-[#111827] dark:border-[#F97316]'
                            : 'bg-gray-50 dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-[#F97316]'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#F97316]" />
                        <span>{addr.customLabel || formatAddressLabel(addr.label)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="chk-name" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                {t.checkout.fullName}
              </label>
              <input
                id="chk-name"
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder={lang === 'am' ? 'ትግስት ኃይሉ' : 'Tigist Hailu'}
                className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chk-phone" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                {t.checkout.phone}
              </label>
              <input
                id="chk-phone"
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+251 911 234 891"
                className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chk-addr" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                {t.checkout.address}
              </label>
              <input
                id="chk-addr"
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder={
                  lang === 'am'
                    ? 'ቦሌ አትላስ አፓርታማ 4B፣ አዲስ አበባ'
                    : 'Bole Atlas Apt 4B, Addis Ababa'
                }
                className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="chk-notes" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                {t.checkout.instructions}
              </label>
              <textarea
                id="chk-notes"
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder={t.checkout.instructionsPlaceholder}
                className="qb-input-glow w-full p-3 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>
          </div>

          <LoyaltyPointsSystem variant="checkout" />

          <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              {t.checkout.paymentMethod}
            </h2>

            <div className="space-y-2.5">
              <label className="flex items-start gap-3 p-3.5 rounded-lg border border-gray-200 dark:border-white/10 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors">
                <input
                  type="radio"
                  name="paymentChoice"
                  checked={paymentChoice === 'cash'}
                  onChange={() => setPaymentChoice('cash')}
                  className="mt-1 accent-[#F97316]"
                />
                <div>
                  <div className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                    {t.checkout.cashTitle}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-[#9CA3AF]">
                    {t.checkout.cashDesc}
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-lg border border-gray-200 dark:border-white/10 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors">
                <input
                  type="radio"
                  name="paymentChoice"
                  checked={paymentChoice === 'backend_card'}
                  onChange={() => setPaymentChoice('backend_card')}
                  className="mt-1 accent-[#F97316]"
                />
                <div>
                  <div className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB]">
                    {t.checkout.cardTitle}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-[#9CA3AF]">
                    {t.checkout.cardDesc}
                  </div>
                </div>
              </label>
            </div>

            <div className="p-3.5 rounded-lg bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/25 flex items-start gap-2.5 text-xs text-orange-900 dark:text-orange-200">
              <Info className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
              <span>{t.checkout.previewNotice}</span>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5 bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.cart.summaryTitle}
          </h2>
          <p className="text-xs text-gray-500 dark:text-[#9CA3AF]">
            {(() => {
              const r = restaurants.find((rest) => rest.id === cart[0].restaurantId);
              return r ? getName(r) : cart[0].restaurantName;
            })()}
          </p>

          <div className="divide-y divide-gray-100 dark:divide-white/10">
            {cart.map((c) => (
              <div key={c.menuItem.id} className="py-2.5 flex justify-between gap-2 text-sm">
                <div className="min-w-0">
                  <span className="text-gray-700 dark:text-gray-200">
                    <span className="font-mono text-xs text-gray-500 dark:text-[#9CA3AF] mr-1.5">
                      {c.quantity}x
                    </span>
                    {getName(c.menuItem)}
                  </span>
                  {c.note && (
                    <div className="text-[11px] text-[#F97316] font-medium mt-0.5 truncate">
                      {c.note}
                    </div>
                  )}
                </div>
                <span className="font-mono tabular-nums font-medium text-[#111827] dark:text-[#FFF7ED] shrink-0">
                  {formatETB(c.menuItem.price * c.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-gray-200 dark:border-white/10 space-y-2 text-sm">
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
            <div className="flex justify-between text-base font-bold text-[#111827] dark:text-[#F9FAFB] pt-2 border-t border-gray-200 dark:border-white/10">
              <span>{t.cart.total}</span>
              <span className="font-mono tabular-nums">{formatETB(cartTotal)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600 dark:text-[#9CA3AF] pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
                <span>{t.loyalty.pointsEarnedPreview}</span>
              </span>
              <span className="font-mono font-bold text-[#F97316] tabular-nums">
                +{estimatedPointsEarned} {t.loyalty.ptsUnit}
              </span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="qb-btn-shine qb-btn-gradient-slide qb-btn-3d-press w-full min-h-[48px] rounded-xl text-white text-sm font-semibold disabled:opacity-60"
          >
            {submitting
              ? t.checkout.submitting
              : `${t.checkout.confirmOrder} · ${formatETB(cartTotal)}`}
          </button>
        </div>
      </form>
    </div>
  );
};
