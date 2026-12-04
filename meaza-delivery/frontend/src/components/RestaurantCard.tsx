import React from 'react';
import { ArrowRight, Clock, Heart, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import type { Restaurant } from '../types/quickbite';
import { formatETB } from '../utils/currency';
import { SafeImage } from './SafeImage';

interface RestaurantCardProps {
  restaurant: Restaurant;
  onSelect: (restaurantId: string) => void;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant, onSelect }) => {
  const { isFavoriteRestaurant, toggleFavoriteRestaurant } = useApp();
  const { lang, t, formatCategory, getName, getDescription, getAddress } = useLanguage();
  const isFav = isFavoriteRestaurant(restaurant.id);
  const title = getName(restaurant);
  const desc = getDescription(restaurant);
  const addr = getAddress(restaurant);

  const handleSpotlightMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  return (
    <article
      onClick={() => onSelect(restaurant.id)}
      onMouseMove={handleSpotlightMove}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(restaurant.id);
        }
      }}
      className="qb-card-lift qb-card-spotlight group bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl overflow-hidden cursor-pointer hover:border-[#F97316]/60 dark:hover:border-[#F97316]/70 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
    >
      <div className="relative aspect-[16/10] w-full bg-gray-100 dark:bg-[#0D1117] overflow-hidden">
        <SafeImage
          src={restaurant.image}
          alt={title}
          className={`w-full h-full object-cover transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] ${
            !restaurant.isOpen ? 'grayscale opacity-75' : ''
          }`}
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavoriteRestaurant(restaurant.id);
          }}
          aria-label={isFav ? t.detail.removeFavorite : t.detail.saveFavorite}
          className="qb-icon-bounce-host absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 dark:bg-[#0D1117]/85 backdrop-blur-md hover:bg-white dark:hover:bg-[#171E2B] shadow-sm border border-transparent dark:border-white/15 flex items-center justify-center transition-transform active:scale-95"
        >
          <Heart
            className={`w-4 h-4 qb-icon-bounce transition-colors ${
              isFav
                ? 'fill-[#F97316] text-[#F97316] animate-heart-pop'
                : 'text-gray-700 dark:text-gray-200'
            }`}
          />
        </button>

        {!restaurant.isOpen && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-4">
            <span className="text-xs font-semibold text-white tracking-wide">
              {t.common.currentlyClosed}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4 relative z-[2]">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-gray-500 dark:text-[#9CA3AF]">
              {formatCategory(restaurant.category)} · {addr.split(',')[0]}
            </span>
            <span
              className={`font-semibold whitespace-nowrap inline-flex items-center gap-1.5 ${
                restaurant.isOpen
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-red-600 dark:text-red-400'
              }`}
            >
              {restaurant.isOpen && (
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"
                />
              )}
              <span>{restaurant.isOpen ? t.common.open : t.common.closed}</span>
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-[#111827] dark:text-[#F9FAFB] mt-1.5 leading-snug group-hover:text-[#F97316] transition-colors duration-200">
            {title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-[#9CA3AF] mt-1.5 line-clamp-2 leading-relaxed">
            {desc}
          </p>
        </div>

        <div className="pt-3.5 border-t border-gray-100 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs text-gray-700 dark:text-gray-300">
            <span className="inline-flex items-center gap-1 font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span className="font-mono tabular-nums">{restaurant.rating.toFixed(1)}</span>
              <span className="text-gray-400 dark:text-[#9CA3AF] font-normal">
                ({restaurant.reviewCount})
              </span>
            </span>

            <div className="flex items-center gap-2 font-mono tabular-nums text-gray-600 dark:text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-gray-400 dark:text-[#9CA3AF]" />
                {restaurant.estimatedDeliveryTime}
              </span>
              <span aria-hidden="true" className="text-gray-300 dark:text-white/20">
                ·
              </span>
              <span>
                {formatETB(restaurant.deliveryFee)} {t.common.fee}
              </span>
            </div>
          </div>

          <div className="qb-btn-arrow-slide flex items-center justify-between text-xs font-semibold text-[#F97316]">
            <span>{lang === 'am' ? 'ዝርዝር ምግብ ይመልከቱ' : 'Explore Menu'}</span>
            <ArrowRight className="w-4 h-4 qb-arrow-icon" />
          </div>
        </div>
      </div>
    </article>
  );
};
