import React, { useMemo, useState } from 'react';
import { ArrowLeft, Clock, Heart, MapPin, Search, ShoppingBag, Star } from 'lucide-react';
import { DishQuickModal } from '../components/DishQuickModal';
import { FoodItemCard } from '../components/FoodItemCard';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import type { MenuItem } from '../types/quickbite';
import { formatETB } from '../utils/currency';

interface RestaurantDetailPageProps {
  restaurantId: string;
}

export const RestaurantDetailPage: React.FC<RestaurantDetailPageProps> = ({ restaurantId }) => {
  const {
    session,
    restaurants,
    menuItems,
    addToCart,
    clearCart,
    cart,
    cartCount,
    cartSubtotal,
    isFavoriteRestaurant,
    toggleFavoriteRestaurant,
    reviews,
    addReview,
    showToast,
  } = useApp();
  const { lang, t, formatCategory, getName, getDescription, getAddress } = useLanguage();
  const { navigate } = useRouter();

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [menuQuery, setMenuQuery] = useState('');
  const [conflictItem, setConflictItem] = useState<typeof menuItems[number] | null>(null);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [inspectedDish, setInspectedDish] = useState<MenuItem | null>(null);

  const restaurant = restaurants.find((r) => r.id === restaurantId);
  const isFav = restaurant ? isFavoriteRestaurant(restaurant.id) : false;

  const items = useMemo(
    () => menuItems.filter((m) => m.restaurantId === restaurantId),
    [menuItems, restaurantId],
  );

  const restaurantReviews = useMemo(
    () => reviews.filter((rev) => rev.restaurantId === restaurantId),
    [reviews, restaurantId],
  );

  const menuCategories = useMemo(
    () => ['All', ...Array.from(new Set(items.map((i) => i.category)))],
    [items],
  );

  const visibleItems = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (activeCategory !== 'All' && item.category !== activeCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.nameAm && item.nameAm.toLowerCase().includes(q)) ||
        item.description.toLowerCase().includes(q) ||
        (item.descriptionAm && item.descriptionAm.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, items, menuQuery]);

  if (!restaurant) {
    return (
      <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-10 text-center max-w-md mx-auto my-8">
        <h1 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">{t.detail.notFound}</h1>
        <button
          type="button"
          onClick={() => navigate('/restaurants')}
          className="mt-4 min-h-[44px] px-5 rounded-lg bg-[#F97316] text-white text-sm font-semibold"
        >
          {t.detail.backToAll}
        </button>
      </div>
    );
  }

  const handleAdd = (item: typeof menuItems[number]) => {
    if (cart.length > 0 && cart[0].restaurantId !== restaurant.id) {
      setConflictItem(item);
      return;
    }
    const res = addToCart(item, restaurant);
    if (!res.ok && res.error) {
      showToast(res.error);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewComment.trim().length < 3) return;
    const payload = {
      restaurantId: restaurant.id,
      customerName: session?.user.name || (lang === 'am' ? 'እንግዳ ተጠቃሚ' : 'Guest Diner'),
      rating: reviewRating,
      comment: reviewComment.trim(),
    };
    await addReview(payload);
    setReviewComment('');
    setReviewRating(5);
  };

  return (
    <div className="space-y-10">
      <button
        type="button"
        onClick={() => navigate('/restaurants')}
        className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{t.detail.backToAll}</span>
      </button>

      {/* Restaurant Overview Card */}
      <section className="bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xs">
        <div className="lg:col-span-5 min-h-[240px] bg-gray-100 dark:bg-[#0D1117]">
          <SafeImage
            src={restaurant.image}
            alt={getName(restaurant)}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="font-semibold text-gray-500 dark:text-[#9CA3AF]">
                {formatCategory(restaurant.category)}
              </span>
              <div className="flex items-center gap-3">
                <span
                  className={`font-semibold inline-flex items-center gap-1.5 ${
                    restaurant.isOpen
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {restaurant.isOpen && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                  )}
                  <span>
                    {restaurant.isOpen ? t.common.openForDelivery : t.common.currentlyClosedLabel}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => toggleFavoriteRestaurant(restaurant.id)}
                  aria-label={isFav ? t.detail.removeFavorite : t.detail.saveFavorite}
                  className="min-h-[34px] px-3 rounded-lg border border-gray-200 dark:border-white/15 hover:border-[#F97316] inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827] dark:text-[#F9FAFB] transition-colors"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      isFav ? 'fill-[#F97316] text-[#F97316]' : 'text-gray-500 dark:text-[#9CA3AF]'
                    }`}
                  />
                  <span>{isFav ? t.detail.removeFavorite : t.detail.saveFavorite}</span>
                </button>
              </div>
            </div>
            <p className="font-hand text-xl text-[#F97316] leading-none mt-2">
              {t.detail.freshPrep}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
              {getName(restaurant)}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-[#9CA3AF] mt-2 leading-relaxed">
              {getDescription(restaurant)}
            </p>
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-gray-700 dark:text-gray-300">
            <span className="inline-flex items-center gap-1 font-semibold">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-mono tabular-nums">{restaurant.rating.toFixed(1)}</span>
              <span className="text-gray-400 dark:text-[#9CA3AF] font-normal">
                ({restaurant.reviewCount})
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
              <Clock className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF]" />
              {restaurant.estimatedDeliveryTime}
            </span>
            <span className="font-mono tabular-nums">
              {t.common.delivery}: {formatETB(restaurant.deliveryFee)}
            </span>
            <span className="inline-flex items-center gap-1 text-gray-500 dark:text-[#9CA3AF]">
              <MapPin className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF]" />
              {getAddress(restaurant)}
            </span>
          </div>
        </div>
      </section>

      {/* Food Menu */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.detail.menuTitle}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-60">
              <Search className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={menuQuery}
                onChange={(e) => setMenuQuery(e.target.value)}
                placeholder={t.detail.menuSearchPlaceholder}
                aria-label={t.detail.menuSearchPlaceholder}
                className="qb-input-glow w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#171E2B] text-xs sm:text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar p-1 bg-gray-100/90 dark:bg-[#171E2B] border border-gray-200/60 dark:border-white/10 rounded-xl">
              {menuCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-all duration-200 ${
                    activeCategory === cat
                      ? 'bg-[#F97316] text-white shadow-[0_0_14px_rgba(249,115,22,0.35)]'
                      : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  {formatCategory(cat)}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="qb-stagger grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleItems.map((item) => (
            <FoodItemCard
              key={item.id}
              item={item}
              restaurantClosed={!restaurant.isOpen}
              onInspect={(selected) => setInspectedDish(selected)}
              onAddToCart={handleAdd}
            />
          ))}
        </div>

        {cartCount > 0 && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="qb-btn-shine w-full min-h-[52px] px-5 rounded-2xl bg-[#111827] dark:bg-[#F97316] hover:bg-gray-800 dark:hover:bg-[#EA580C] text-white text-sm font-semibold flex items-center justify-between transition-colors shadow-sm"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#F97316] dark:text-white" />
                <span>
                  {t.detail.viewCart} ({cartCount} {cartCount === 1 ? t.common.item : t.common.items})
                </span>
              </span>
              <span className="font-mono tabular-nums text-orange-300 dark:text-white">
                {formatETB(cartSubtotal)}
              </span>
            </button>
          </div>
        )}
      </section>

      {/* Customer Reviews & Leave a Review */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-4 border-t border-gray-200/80 dark:border-white/10">
        <div className="lg:col-span-7 space-y-4">
          <div>
            <p className="font-hand text-xl text-[#F97316] leading-none">
              {t.detail.reviewsEyebrow}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
              {t.detail.reviewsTitle} ({restaurantReviews.length})
            </h2>
          </div>

          {restaurantReviews.length === 0 ? (
            <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-2xl p-6 text-sm text-gray-500 dark:text-[#9CA3AF]">
              {t.detail.noReviews}
            </div>
          ) : (
            <div className="space-y-3">
              {restaurantReviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-5 space-y-2 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-[#111827] dark:text-[#F9FAFB]">
                      {rev.customerName}
                    </span>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-200 dark:text-white/15'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-[#9CA3AF] leading-relaxed">
                    {rev.comment}
                  </p>
                  <div className="text-[11px] font-mono text-gray-400 dark:text-gray-500">
                    {new Date(rev.createdAt).toLocaleDateString()}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="lg:col-span-5 bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-4 shadow-xs"
        >
          <h3 className="font-display text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.detail.writeReviewTitle}
          </h3>

          <div>
            <span className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
              {t.detail.ratingLabel}
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={lang === 'am' ? `${star} ኮከብ` : `${star} stars`}
                  className="p-1"
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      star <= reviewRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-gray-300 dark:text-white/20'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <textarea
              rows={3}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder={t.detail.reviewPlaceholder}
              className="qb-input-glow w-full p-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="qb-btn-shine w-full min-h-[44px] rounded-xl bg-[#111827] dark:bg-[#F97316] hover:bg-gray-800 dark:hover:bg-[#EA580C] text-white text-sm font-semibold transition-colors"
          >
            {t.detail.submitReview}
          </button>
        </form>
      </section>

      {/* Replace Cart Conflict Modal */}
      {conflictItem && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/15 rounded-xl max-w-sm w-full p-6 shadow-xl space-y-4">
            <h3 className="text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
              {t.detail.conflictTitle}
            </h3>
            <p className="text-sm text-gray-600 dark:text-[#9CA3AF]">
              {t.detail.conflictBody}{' '}
              {(() => {
                const r = restaurants.find((rest) => rest.id === cart[0]?.restaurantId);
                return r ? getName(r) : cart[0]?.restaurantName;
              })()}
              . {t.detail.conflictConfirm} {getName(conflictItem)}?
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConflictItem(null)}
                className="flex-1 min-h-[44px] rounded-lg border border-gray-200 dark:border-white/15 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  addToCart(conflictItem, restaurant);
                  setConflictItem(null);
                }}
                className="flex-1 min-h-[44px] rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold"
              >
                {t.detail.clearAndAdd}
              </button>
            </div>
          </div>
        </div>
      )}

      <DishQuickModal
        item={inspectedDish}
        restaurant={restaurant}
        onClose={() => setInspectedDish(null)}
      />
    </div>
  );
};
