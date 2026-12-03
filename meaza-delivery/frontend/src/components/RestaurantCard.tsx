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
      className="qb-card-lift qb-card-spotlight group bg-white border border-gray-200/90 rounded-2xl overflow-hidden cursor-pointer hover:border-[#F97316]/60 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316]"
    >
      <div className="relative aspect-[16/10] w-full bg-gray-100 overflow-hidden">
        <SafeImage
          src={restaurant.image}
          alt={title}
          className={`w-full h-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05] ${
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
          className="qb-icon-bounce-host absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white/90 backdrop-blur-md hover:bg-white shadow-sm flex items-center justify-center transition-transform active:scale-95"
        >
          <Heart
            className={`w-4 h-4 qb-icon-bounce transition-colors ${
              isFav ? 'fill-[#F97316] text-[#F97316] animate-heart-pop' : 'text-gray-700'
            }`}
          />
        </button>

        {restaurant.isOpen && (
          <div className="qb-btn-arrow-slide absolute bottom-3 left-4 right-4 flex items-center justify-between text-white opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 pointer-events-none">
            <span className="qb-corner-brackets px-2.5 py-1 text-xs font-semibold tracking-wide inline-flex items-center gap-1.5 bg-black/45 backdrop-blur-xs rounded-md">
              <span>{lang === 'am' ? 'ዝርዝር ምግብ ይመልከቱ' : 'Explore Menu'}</span>
              <ArrowRight className="w-3.5 h-3.5 qb-arrow-icon" />
            </span>
          </div>
        )}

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
            <span className="font-medium text-gray-500">
              {formatCategory(restaurant.category)} · {addr.split(',')[0]}
            </span>
            <span
              className={`font-semibold whitespace-nowrap ${
                restaurant.isOpen ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {restaurant.isOpen ? t.common.open : t.common.closed}
            </span>
          </div>

          <h3 className="font-display text-lg font-bold text-[#111827] mt-1.5 leading-snug group-hover:text-[#F97316] transition-colors">
            {title}
          </h3>
          <p className="text-sm text-gray-600 mt-1.5 line-clamp-2 leading-relaxed">{desc}</p>
        </div>

        <div className="pt-3.5 border-t border-gray-100 flex items-center justify-between text-xs text-gray-700">
          <span className="inline-flex items-center gap-1 font-semibold">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span className="font-mono tabular-nums">{restaurant.rating.toFixed(1)}</span>
            <span className="text-gray-400 font-normal">({restaurant.reviewCount})</span>
          </span>

          <div className="flex items-center gap-2 font-mono tabular-nums text-gray-600">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-gray-400" />
              {restaurant.estimatedDeliveryTime}
            </span>
            <span aria-hidden="true" className="text-gray-300">
              ·
            </span>
            <span>
              {formatETB(restaurant.deliveryFee)} {t.common.fee}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
};
