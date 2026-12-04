import React, { useMemo, useState } from 'react';
import { Search, Utensils } from 'lucide-react';
import { DishQuickModal } from '../components/DishQuickModal';
import { FoodItemCard } from '../components/FoodItemCard';
import { RestaurantCard } from '../components/RestaurantCard';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import type { MenuItem } from '../types/quickbite';

export const RestaurantsPage: React.FC = () => {
  const {
    restaurants,
    categories,
    menuItems,
    searchQuery,
    setSearchQuery,
    addToCart,
    isFavoriteRestaurant,
    showToast,
  } = useApp();
  const { t, formatCategory, getName } = useLanguage();
  const { navigate } = useRouter();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortMode, setSortMode] = useState<'recommended' | 'rating' | 'fee'>('recommended');
  const [inspectedDish, setInspectedDish] = useState<MenuItem | null>(null);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = restaurants.filter((r) => {
      if (onlyOpen && !r.isOpen) return false;
      if (onlyFavorites && !isFavoriteRestaurant(r.id)) return false;
      if (selectedCategory !== 'All' && r.category !== selectedCategory) return false;
      if (!q) return true;
      const inRest =
        r.name.toLowerCase().includes(q) ||
        (r.nameAm && r.nameAm.toLowerCase().includes(q)) ||
        r.category.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.descriptionAm && r.descriptionAm.toLowerCase().includes(q));
      const inMenu = menuItems.some(
        (m) =>
          m.restaurantId === r.id &&
          (m.name.toLowerCase().includes(q) ||
            (m.nameAm && m.nameAm.toLowerCase().includes(q)) ||
            m.category.toLowerCase().includes(q) ||
            m.description.toLowerCase().includes(q) ||
            (m.descriptionAm && m.descriptionAm.toLowerCase().includes(q))),
      );
      return inRest || inMenu;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'rating') return b.rating - a.rating;
      if (sortMode === 'fee') return a.deliveryFee - b.deliveryFee;
      return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) || b.rating - a.rating;
    });
  }, [
    isFavoriteRestaurant,
    menuItems,
    onlyFavorites,
    onlyOpen,
    restaurants,
    searchQuery,
    selectedCategory,
    sortMode,
  ]);

  const matchingMenuItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return menuItems.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        (m.nameAm && m.nameAm.toLowerCase().includes(q)) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        (m.descriptionAm && m.descriptionAm.toLowerCase().includes(q)),
    );
  }, [menuItems, searchQuery]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-[#F97316] leading-none">{t.restaurants.eyebrow}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
            {t.restaurants.title}
          </h1>
          <p className="text-sm text-gray-600 dark:text-[#9CA3AF] mt-1">{t.restaurants.subtitle}</p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.restaurants.searchPlaceholder}
            aria-label={t.restaurants.searchPlaceholder}
            className="qb-input-glow w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/15 text-sm text-[#111827] dark:text-[#F9FAFB] placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Category, Open, Favorites & Sort Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 bg-gray-100/90 dark:bg-[#171E2B] border border-gray-200/60 dark:border-white/10 rounded-xl">
          {['All', ...categories.map((c) => c.name)].map((catName) => {
            const active = selectedCategory === catName;
            return (
              <button
                key={catName}
                type="button"
                onClick={() => setSelectedCategory(catName)}
                className={`min-h-[38px] px-4 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  active
                    ? 'bg-[#F97316] text-white shadow-[0_0_16px_rgba(249,115,22,0.35)]'
                    : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                {formatCategory(catName)}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={onlyOpen}
              onChange={(e) => setOnlyOpen(e.target.checked)}
              className="w-4 h-4 accent-[#F97316] rounded"
            />
            <span>{t.restaurants.openOnly}</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={onlyFavorites}
              onChange={(e) => setOnlyFavorites(e.target.checked)}
              className="w-4 h-4 accent-[#F97316] rounded"
            />
            <span>{t.restaurants.favoritesOnly}</span>
          </label>

          <select
            aria-label="Sort restaurants"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as 'recommended' | 'rating' | 'fee')}
            className="min-h-[38px] px-3 rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#171E2B] text-xs sm:text-sm font-medium text-[#111827] dark:text-[#F9FAFB] focus:outline-none focus:ring-2 focus:ring-[#F97316]/30"
          >
            <option value="recommended">{t.restaurants.sortRecommended}</option>
            <option value="rating">{t.restaurants.sortRating}</option>
            <option value="fee">{t.restaurants.sortFee}</option>
          </select>
        </div>
      </div>

      {/* Matching Dishes when searching */}
      {matchingMenuItems.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.restaurants.matchingDishes} ({matchingMenuItems.length})
          </h2>
          <div className="qb-stagger grid grid-cols-1 md:grid-cols-2 gap-4">
            {matchingMenuItems.map((item) => {
              const rest = restaurants.find((r) => r.id === item.restaurantId);
              if (!rest) return null;
              return (
                <FoodItemCard
                  key={item.id}
                  item={item}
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
      )}

      {/* Restaurant Grid */}
      {filteredRestaurants.length === 0 ? (
        <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-10 text-center">
          <Utensils className="w-7 h-7 mx-auto text-gray-400 dark:text-[#9CA3AF] mb-3" />
          <h3 className="text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.restaurants.emptyTitle}
          </h3>
          <p className="text-sm text-gray-500 dark:text-[#9CA3AF] mt-1">{t.restaurants.emptySub}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setOnlyOpen(false);
              setOnlyFavorites(false);
              setSearchQuery('');
            }}
            className="mt-5 min-h-[44px] px-5 rounded-lg bg-[#111827] dark:bg-[#F97316] text-white text-xs font-semibold hover:bg-gray-800 dark:hover:bg-[#EA580C] transition-colors"
          >
            {t.restaurants.resetFilters}
          </button>
        </div>
      ) : (
        <div className="qb-stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((rest) => (
            <RestaurantCard
              key={rest.id}
              restaurant={rest}
              onSelect={(id) => navigate(`/restaurants/${id}`)}
            />
          ))}
        </div>
      )}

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
