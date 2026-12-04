import React, { useState } from 'react';
import { Check, Copy, Tag } from 'lucide-react';
import { DishQuickModal } from '../components/DishQuickModal';
import { FoodItemCard } from '../components/FoodItemCard';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import type { MenuItem } from '../types/quickbite';
import { formatETB } from '../utils/currency';

export const DealsPage: React.FC = () => {
  const {
    promos,
    appliedPromoCode,
    applyPromoCode,
    menuItems,
    restaurants,
    addToCart,
    showToast,
  } = useApp();
  const { lang, t, getName } = useLanguage();
  const { navigate } = useRouter();
  const [inspectedDish, setInspectedDish] = useState<MenuItem | null>(null);

  const valueDishes = menuItems.filter((m) => m.price < 600 && m.isAvailable).slice(0, 4);

  const handleCopy = (code: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(lang === 'am' ? `ኮድ ${code} ተቀድቷል` : `Copied code ${code}`);
  };

  return (
    <div className="space-y-12">
      {/* Deals Split Banner */}
      <div className="qb-ambient-glow">
        <section className="qb-hero-mesh bg-gray-50/90 dark:bg-[#171E2B]/95 border border-gray-200/90 dark:border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xs">
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center qb-hero-stagger">
            <p className="font-hand text-2xl font-semibold text-[#F97316] leading-none">
              {t.deals.eyebrow}
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-2.5 leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              {t.deals.title}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-[#9CA3AF] mt-3 leading-relaxed max-w-xl">
              {t.deals.subtitle}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/restaurants')}
                className="qb-btn-shine qb-btn-gradient-slide qb-btn-3d-press min-h-[44px] px-5 rounded-xl text-white text-sm font-semibold"
              >
                {t.home.orderNow}
              </button>
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="min-h-[44px] px-5 rounded-xl bg-white dark:bg-[#0D1117] border border-gray-200 dark:border-white/15 hover:border-gray-300 dark:hover:border-[#F97316] text-[#111827] dark:text-[#F9FAFB] text-sm font-semibold transition-colors"
              >
                {t.nav.cart}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] bg-gray-100 dark:bg-[#0D1117]">
            <SafeImage
              src="/src/assets/images/hero_ethiopian_feast_1796122420832.jpg"
              alt={t.deals.title}
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <p className="font-hand text-2xl text-orange-300 leading-none">{t.deals.heroTag}</p>
            </div>
          </div>
        </section>
      </div>

      {/* Active Promo Vouchers */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F9FAFB]">
          {t.deals.activePromosTitle}
        </h2>

        <div className="qb-stagger grid grid-cols-1 md:grid-cols-2 gap-5">
          {promos.map((promo) => {
            const isApplied = appliedPromoCode === promo.code;
            return (
              <article
                key={promo.code}
                data-active={isApplied}
                className="qb-card-lift qb-border-marching bg-white dark:bg-[#171E2B] rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-xs"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-semibold text-[#F97316] inline-flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      <span>{lang === 'am' ? promo.badgeAm : promo.badgeEn}</span>
                    </span>
                    <span className="font-mono tabular-nums text-gray-500 dark:text-[#9CA3AF]">
                      {t.deals.minOrder}: {formatETB(promo.minOrder)}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#111827] dark:text-[#F9FAFB]">
                    {lang === 'am' ? promo.titleAm : promo.titleEn}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-[#9CA3AF] leading-relaxed">
                    {lang === 'am' ? promo.descriptionAm : promo.descriptionEn}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono text-sm font-bold tracking-wider px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-[#0D1117] text-[#111827] dark:text-[#FFF7ED] border border-transparent dark:border-white/10">
                    {promo.code}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(promo.code)}
                      className="min-h-[38px] px-3 rounded-xl border border-gray-200 dark:border-white/15 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 inline-flex items-center gap-1.5"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{t.deals.copyCode}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const res = applyPromoCode(promo.code);
                        if (!res.ok) showToast(res.message);
                      }}
                      className={`qb-btn-3d-press min-h-[38px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                        isApplied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#111827] dark:bg-[#F97316] hover:bg-[#F97316] dark:hover:bg-[#EA580C] text-white'
                      }`}
                    >
                      {isApplied && <Check className="w-3.5 h-3.5" />}
                      <span>{isApplied ? t.deals.appliedCode : t.deals.applyCode}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="qb-divider-shimmer" aria-hidden="true" />

      {/* Value Dishes Under 600 ETB */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F9FAFB]">
          {t.deals.valueDishesTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {valueDishes.map((dish) => {
            const rest = restaurants.find((r) => r.id === dish.restaurantId);
            if (!rest) return null;
            return (
              <FoodItemCard
                key={dish.id}
                item={dish}
                restaurantName={getName(rest)}
                restaurantClosed={!rest.isOpen}
                onInspect={(selected) => setInspectedDish(selected)}
                onAddToCart={(selected) => {
                  const res = addToCart(selected, rest);
                  if (!res.ok && res.error) showToast(res.error);
                }}
              />
            );
          })}
        </div>
      </section>

      <DishQuickModal
        item={inspectedDish}
        restaurant={
          inspectedDish ? restaurants.find((r) => r.id === inspectedDish.restaurantId) : undefined
        }
        onClose={() => setInspectedDish(null)}
      />
    </div>
  );
};
