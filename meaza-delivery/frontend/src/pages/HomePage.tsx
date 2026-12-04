import React, { useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Search, UtensilsCrossed } from 'lucide-react';
import { DishQuickModal } from '../components/DishQuickModal';
import { FoodItemCard } from '../components/FoodItemCard';
import { RestaurantCard } from '../components/RestaurantCard';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import type { MenuItem } from '../types/quickbite';
import { formatETB } from '../utils/currency';

const HERO_SPOTLIGHTS = [
  {
    id: 'spot-1',
    restaurantId: 'rest-1',
    image: '/src/assets/images/hero_ethiopian_feast_1796122420832.jpg',
    titleEn: 'Mesob Grand Injera Feast',
    titleAm: 'ባህላዊ የመሶብ ማዕድ',
    subEn: 'Doro Wat, Shiro Tegamino & Teff Injera · Agew Mesob House',
    subAm: 'ዶሮ ወጥ፣ ሽሮ ተጋሚኖ እና ነጭ ጤፍ እንጀራ · አገው መሶብ ቤት',
    price: 680,
  },
  {
    id: 'spot-2',
    restaurantId: 'rest-2',
    image: '/src/assets/images/dish_tibs_skillet_1796122421895.jpg',
    titleEn: 'Sizzling Shekla Beef Tibs',
    titleAm: 'የሸክላ ሥጋ ጥብስ',
    subEn: 'Charcoal clay-pot tenderloin & awaze · Shekla Clay Grill',
    subAm: 'በከሰል ሸክላ የበሰለ የበሬ ጥብስ እና አዋዜ · የሸክላ ጥብስ ቤት',
    price: 650,
  },
  {
    id: 'spot-3',
    restaurantId: 'rest-3',
    image: '/src/assets/images/dish_kitfo_special_1796122422225.jpg',
    titleEn: 'Special Gurage Kitfo',
    titleAm: 'ስፔሻል የጉራጌ ክትፎ',
    subEn: 'Spiced niter kibbeh, ayib, gomen & kocho · Gurage Kitfo',
    subAm: 'በቅቤና ሚጥሚጣ የተለወሰ ክትፎ ከአይብ እና ቆጮ ጋር',
    price: 740,
  },
];

export const HomePage: React.FC = () => {
  const {
    categories,
    restaurants,
    menuItems,
    addToCart,
    setSearchQuery,
    showToast,
  } = useApp();
  const { lang, t, formatCategory, getName } = useLanguage();
  const { navigate } = useRouter();
  const [heroSearch, setHeroSearch] = useState('');
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [dishFilter, setDishFilter] = useState<'all' | 'wats' | 'grill' | 'budget'>('all');
  const [inspectedDish, setInspectedDish] = useState<MenuItem | null>(null);

  const featuredRestaurants = restaurants.filter((r) => r.isFeatured).slice(0, 3);

  const filteredDishes = useMemo(() => {
    const base = menuItems.filter((m) => m.isAvailable);
    if (dishFilter === 'wats') {
      return base.filter(
        (m) => m.category === 'Traditional Wats' || m.category === 'Fasting & Injera',
      );
    }
    if (dishFilter === 'grill') {
      return base.filter((m) => m.category === 'Tibs & Grill' || m.category === 'Kitfo & Kurt');
    }
    if (dishFilter === 'budget') {
      return base.filter((m) => m.price <= 500);
    }
    return base.filter((m) => m.isPopular).slice(0, 4);
  }, [dishFilter, menuItems]);

  const activeSpotlight = HERO_SPOTLIGHTS[spotlightIdx];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(heroSearch.trim());
    navigate('/restaurants');
  };

  const inspectedRestaurant = inspectedDish
    ? restaurants.find((r) => r.id === inspectedDish.restaurantId)
    : undefined;

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Interactive Editorial Ethiopian Hero Split with Warm Radial Ambient Glow */}
      <div className="qb-ambient-glow">
        <section className="relative qb-hero-mesh bg-[#FAFAFA] dark:bg-[#171E2B]/95 border border-gray-200/90 dark:border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-[0_20px_50px_-24px_rgba(17,24,39,0.14)] dark:shadow-[0_24px_56px_-22px_rgba(0,0,0,0.75)]">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-14 flex flex-col justify-center qb-hero-stagger">
            <p className="font-hand text-2xl sm:text-[28px] font-semibold text-[#F97316] leading-none">
              {t.home.eyebrow}
            </p>

            <h1
              className="font-display text-[clamp(2.1rem,3.6vw,3.25rem)] font-bold text-[#111827] dark:text-[#F9FAFB] mt-3 leading-[1.08] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {t.home.heroPrefix}{' '}
              <span className="relative inline-block">
                <span className="font-hand text-[1.16em] font-bold text-[#F97316]">
                  {t.home.heroHand}
                </span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 14"
                  fill="none"
                  className="qb-hand-underline w-full h-3 text-[#F97316]/75 -mt-1"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 10.5C58 3.5 142 2.5 218 8.5"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              {t.home.heroSuffix}
            </h1>

            <p className="text-sm sm:text-base text-gray-600 dark:text-[#9CA3AF] mt-4 leading-relaxed max-w-lg">
              {t.home.heroSub}
            </p>

            <form onSubmit={handleSearchSubmit} className="mt-7 flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder={t.home.searchPlaceholder}
                  aria-label={t.home.searchPlaceholder}
                  className="qb-input-glow w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-white dark:bg-[#0D1117] border border-gray-300 dark:border-white/15 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="qb-btn-shine qb-btn-gradient-slide qb-btn-3d-press min-h-[48px] px-6 rounded-xl text-white text-sm font-semibold whitespace-nowrap shrink-0"
              >
                {t.home.findFood}
              </button>
            </form>

            <div className="mt-8 pt-5 border-t border-gray-200/80 dark:border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs text-gray-600 dark:text-[#9CA3AF]">
              <div className="inline-flex items-center gap-2.5">
                <div className="qb-avatar-stack flex items-center" aria-hidden="true">
                  <span className="w-6 h-6 rounded-full bg-[#F97316] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-[#171E2B]">
                    አ
                  </span>
                  <span className="w-6 h-6 rounded-full bg-[#111827] dark:bg-[#D6A756] text-white dark:text-[#0D1117] text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-[#171E2B]">
                    ት
                  </span>
                  <span className="w-6 h-6 rounded-full bg-[#EA580C] text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-[#171E2B]">
                    ዳ
                  </span>
                </div>
                <span className="font-mono tabular-nums font-semibold text-[#111827] dark:text-[#FFF7ED]">
                  {t.home.etaLabel}
                </span>
              </div>
              <span aria-hidden="true" className="text-gray-300 dark:text-white/20">
                ·
              </span>
              <span>
                {restaurants.length} {t.home.partnersCount}
              </span>
              <span aria-hidden="true" className="text-gray-300 dark:text-white/20">
                ·
              </span>
              <span>{t.home.stagesLabel}</span>
            </div>
          </div>

          {/* Interactive Featured Dish Card ("Mesob Grand Injera Feast") with Levitate Hover & Warm Glow */}
          <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-[480px] p-4 sm:p-6 flex items-stretch">
            <div className="qb-spotlight-float relative w-full rounded-2xl overflow-hidden bg-gray-900 border border-white/15 shadow-[0_18px_40px_-14px_rgba(249,115,22,0.22)] group">
              <SafeImage
                key={activeSpotlight.id}
                src={activeSpotlight.image}
                alt={lang === 'am' ? activeSpotlight.titleAm : activeSpotlight.titleEn}
                className="w-full h-full object-cover qb-hero-kenburns"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/10"
              />

              {/* Top-right interactive spotlight controls */}
              <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setSpotlightIdx(
                      (prev) => (prev - 1 + HERO_SPOTLIGHTS.length) % HERO_SPOTLIGHTS.length,
                    )
                  }
                  aria-label="Previous dish spotlight"
                  className="w-9 h-9 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-white hover:bg-[#F97316] hover:border-[#F97316] flex items-center justify-center transition-colors duration-200"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setSpotlightIdx((prev) => (prev + 1) % HERO_SPOTLIGHTS.length)}
                  aria-label="Next dish spotlight"
                  className="w-9 h-9 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-white hover:bg-[#F97316] hover:border-[#F97316] flex items-center justify-center transition-colors duration-200"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="qb-glass-panel rounded-2xl px-4 py-3.5 text-white max-w-md w-full space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-hand text-2xl text-orange-300 leading-none">
                      {lang === 'am' ? activeSpotlight.titleAm : activeSpotlight.titleEn}
                    </p>
                    <span className="font-mono text-xs font-bold text-[#FFF7ED] tabular-nums">
                      {formatETB(activeSpotlight.price)}
                    </span>
                  </div>
                  <p className="text-xs text-white/90 leading-relaxed">
                    {lang === 'am' ? activeSpotlight.subAm : activeSpotlight.subEn}
                  </p>
                  <div className="pt-1.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {HERO_SPOTLIGHTS.map((spot, i) => (
                        <button
                          key={spot.id}
                          type="button"
                          onClick={() => setSpotlightIdx(i)}
                          aria-label={`Spotlight ${i + 1}`}
                          className={`h-1.5 rounded-full transition-all duration-200 ${
                            spotlightIdx === i
                              ? 'w-6 bg-[#F97316]'
                              : 'w-2 bg-white/40 hover:bg-white/75'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/restaurants/${activeSpotlight.restaurantId}`)}
                      className="qb-btn-shine qb-btn-arrow-slide px-3.5 py-1.5 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-xs font-semibold text-white inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <span>{lang === 'am' ? 'ኩሽናውን ክፈት' : 'Order Dish'}</span>
                      <ArrowRight className="w-3.5 h-3.5 qb-arrow-icon" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Popular Ethiopian Food Categories ("Browse by craving") */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-gray-100 dark:border-white/10 pb-4">
          <div>
            <p className="font-hand text-xl text-[#F97316] leading-none">{t.home.catEyebrow}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1 tracking-tight">
              {t.home.catTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              navigate('/restaurants');
            }}
            className="qb-btn-arrow-slide text-sm font-semibold text-[#F97316] hover:text-[#EA580C] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{t.home.viewAll}</span>
            <ArrowRight className="w-4 h-4 qb-arrow-icon" />
          </button>
        </div>

        <div className="qb-stagger grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSearchQuery(cat.name);
                navigate('/restaurants');
              }}
              className="qb-card-stack group bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-3 text-left hover:border-[#F97316] dark:hover:border-[#F97316]/80 flex flex-col gap-3"
            >
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-gray-100 dark:bg-[#0D1117]">
                <SafeImage
                  src={cat.image}
                  alt={lang === 'am' && cat.nameAm ? cat.nameAm : formatCategory(cat.name)}
                  className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                />
              </div>
              <div>
                <div className="font-display text-sm font-bold text-[#111827] dark:text-[#F9FAFB] group-hover:text-[#F97316] transition-colors duration-200 truncate">
                  {lang === 'am' && cat.nameAm ? cat.nameAm : formatCategory(cat.name)}
                </div>
                <div className="text-xs text-gray-500 dark:text-[#9CA3AF] font-mono tabular-nums mt-0.5">
                  {cat.itemCount} {t.common.items}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Ethiopian Kitchens */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4 border-b border-gray-100 dark:border-white/10 pb-4">
          <div>
            <p className="font-hand text-xl text-[#F97316] leading-none">{t.home.featEyebrow}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1 tracking-tight">
              {t.home.featTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              navigate('/restaurants');
            }}
            className="qb-btn-arrow-slide text-sm font-semibold text-[#F97316] hover:text-[#EA580C] inline-flex items-center gap-1 whitespace-nowrap"
          >
            <span>{t.home.browseAll}</span>
            <ArrowRight className="w-4 h-4 qb-arrow-icon" />
          </button>
        </div>

        <div className="qb-stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredRestaurants.map((rest) => (
            <RestaurantCard
              key={rest.id}
              restaurant={rest}
              onSelect={(id) => navigate(`/restaurants/${id}`)}
            />
          ))}
        </div>
      </section>

      {/* Interactive Signature Ethiopian Dishes with Smooth Pill Filter Tabs ("Chef's picks this week") */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-gray-100 dark:border-white/10 pb-4">
          <div>
            <p className="font-hand text-xl text-[#F97316] leading-none">{t.home.popEyebrow}</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1 tracking-tight">
              {t.home.popTitle}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-gray-100/90 dark:bg-[#171E2B] border border-gray-200/60 dark:border-white/10 rounded-xl overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', labelEn: 'Chef Picks', labelAm: 'የሼፍ ምርጫ' },
                { id: 'wats', labelEn: 'Wats & Injera', labelAm: 'ወጥ እና በያይነቱ' },
                { id: 'grill', labelEn: 'Tibs & Kitfo', labelAm: 'ጥብስ እና ክትፎ' },
                { id: 'budget', labelEn: 'Under 500 ETB', labelAm: 'ከ 500 ETB በታች' },
              ] as const
            ).map((tab) => {
              const active = dishFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDishFilter(tab.id)}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? 'bg-[#F97316] text-white shadow-[0_0_18px_rgba(249,115,22,0.42)] scale-[1.02]'
                      : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F9FAFB]'
                  }`}
                >
                  {lang === 'am' ? tab.labelAm : tab.labelEn}
                </button>
              );
            })}
          </div>
        </div>

        <div className="qb-stagger grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredDishes.map((dish) => {
            const rest = restaurants.find((r) => r.id === dish.restaurantId);
            if (!rest) return null;
            return (
              <FoodItemCard
                key={dish.id}
                item={dish}
                restaurantName={getName(rest)}
                restaurantClosed={!rest.isOpen}
                onInspect={(selected) => setInspectedDish(selected)}
                onAddToCart={(selectedItem) => {
                  const res = addToCart(selectedItem, rest);
                  if (!res.ok && res.error) showToast(res.error);
                }}
              />
            );
          })}
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-[#9CA3AF] pt-1">
          <span className="inline-flex items-center gap-1.5">
            <UtensilsCrossed className="w-3.5 h-3.5 text-[#F97316]" />
            <span>
              {lang === 'am'
                ? 'ዝርዝር መረጃ እና የቅመም ምርጫ ለማየት በማንኛውም ምግብ ላይ ይጫኑ።'
                : 'Tap any dish image or title to inspect ingredients and customize kitchen notes.'}
            </span>
          </span>
        </div>
      </section>

      {/* Role Portals Section ("Built for kitchens, riders & guests") with Warm Ambient Glow & Hover Gradient Border Glow */}
      <div className="qb-ambient-glow">
        <section className="qb-card-sheen qb-cta-gradient-glow relative bg-[#111827] dark:bg-[#171E2B] border border-white/10 text-white rounded-3xl p-7 sm:p-12 overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div
            aria-hidden="true"
            className="qb-tibeb-bar absolute top-0 left-0 right-0 h-[3px]"
          />
          <div aria-hidden="true" className="qb-bg-orbs" />
          <div className="relative z-10 max-w-xl">
            <p className="font-hand text-2xl text-[#F97316] leading-none">{t.home.promoEyebrow}</p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold mt-2.5 leading-tight tracking-wide text-[#FFF7ED]"
              style={{ textWrap: 'balance' }}
            >
              {t.home.promoTitle}
            </h2>
            <p className="text-sm text-gray-300 dark:text-[#9CA3AF] mt-3 leading-relaxed tracking-wide">
              {t.home.promoSub}
            </p>
          </div>
          <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/restaurants')}
              className="qb-btn-shine qb-btn-gradient-slide qb-cta-gradient-glow min-h-[46px] px-6 py-2.5 rounded-xl border border-[#F97316]/40 text-white text-sm font-semibold whitespace-nowrap"
            >
              {t.home.orderNow}
            </button>
            <button
              type="button"
              onClick={() => navigate('/partner')}
              className="qb-btn-morph-pill qb-cta-gradient-glow min-h-[46px] px-6 py-2.5 rounded-xl bg-white/10 border border-white/20 hover:bg-white hover:text-[#111827] text-white text-sm font-semibold whitespace-nowrap"
            >
              {t.home.partnerCta}
            </button>
          </div>
        </section>
      </div>

      <DishQuickModal
        item={inspectedDish}
        restaurant={inspectedRestaurant}
        onClose={() => setInspectedDish(null)}
      />
    </div>
  );
};
