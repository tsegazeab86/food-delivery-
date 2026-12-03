import React from 'react';
import { Heart, Minus, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import type { MenuItem } from '../types/quickbite';
import { formatETB } from '../utils/currency';
import { SafeImage } from './SafeImage';

interface FoodItemCardProps {
  item: MenuItem;
  restaurantName?: string;
  restaurantClosed?: boolean;
  onAddToCart: (item: MenuItem) => void;
  onInspect?: (item: MenuItem) => void;
}

export const FoodItemCard: React.FC<FoodItemCardProps> = ({
  item,
  restaurantName,
  restaurantClosed,
  onAddToCart,
  onInspect,
}) => {
  const {
    cart,
    increaseQty,
    decreaseQty,
    isFavoriteMenuItem,
    toggleFavoriteMenuItem,
  } = useApp();
  const { t, formatCategory, getName, getDescription } = useLanguage();
  const disabled = !item.isAvailable || restaurantClosed;
  const isFav = isFavoriteMenuItem(item.id);
  const title = getName(item);
  const desc = getDescription(item);

  const inCartItem = cart.find((c) => c.menuItem.id === item.id);
  const qty = inCartItem?.quantity || 0;

  const handleSpotlightMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
    e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  return (
    <article
      onMouseMove={handleSpotlightMove}
      className="qb-card-lift qb-card-spotlight group bg-white border border-gray-200/90 rounded-2xl p-4 sm:p-5 flex gap-4 sm:gap-5 hover:border-[#F97316]/45"
    >
      <div className="flex-1 min-w-0 flex flex-col justify-between relative z-[2]">
        <div>
          <div className="text-xs text-gray-500 flex items-center gap-1.5 flex-wrap">
            <span className="font-medium">{formatCategory(item.category)}</span>
            {restaurantName && (
              <>
                <span aria-hidden="true" className="text-gray-300">
                  ·
                </span>
                <span className="truncate">{restaurantName}</span>
              </>
            )}
          </div>
          {onInspect ? (
            <button
              type="button"
              onClick={() => onInspect(item)}
              className="text-left block w-full focus:outline-none"
            >
              <h3 className="font-display text-base sm:text-lg font-bold text-[#111827] mt-1 leading-snug group-hover:text-[#F97316] transition-colors">
                {title}
              </h3>
            </button>
          ) : (
            <h3 className="font-display text-base sm:text-lg font-bold text-[#111827] mt-1 leading-snug group-hover:text-[#F97316] transition-colors">
              {title}
            </h3>
          )}
          <p className="text-sm text-gray-600 mt-1 line-clamp-2 leading-relaxed">{desc}</p>
        </div>

        <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-gray-100/80">
          <span className="font-mono text-sm sm:text-[15px] font-bold text-[#111827] tabular-nums">
            {formatETB(item.price)}
          </span>

          {qty > 0 && !disabled ? (
            <div className="inline-flex items-center rounded-xl bg-[#111827] text-white p-0.5 shadow-xs">
              <button
                type="button"
                onClick={() => decreaseQty(item.id)}
                aria-label="Decrease quantity"
                className="min-w-[34px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-gray-800 transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center font-mono text-xs font-bold tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => increaseQty(item.id)}
                aria-label="Increase quantity"
                className="min-w-[34px] min-h-[36px] flex items-center justify-center rounded-lg bg-[#F97316] hover:bg-[#EA580C] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onAddToCart(item)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-150 ${
                disabled
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'qb-btn-shine qb-btn-jelly bg-[#111827] hover:bg-[#F97316] text-white shadow-xs active:scale-[0.97]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {restaurantClosed
                  ? t.common.closed
                  : !item.isAvailable
                    ? t.common.unavailable
                    : t.common.addToCart}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-gray-100 shrink-0">
        {onInspect ? (
          <button
            type="button"
            onClick={() => onInspect(item)}
            aria-label={title}
            className="w-full h-full block"
          >
            <SafeImage
              src={item.image}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
            />
          </button>
        ) : (
          <SafeImage
            src={item.image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
          />
        )}
        <button
          type="button"
          onClick={() => toggleFavoriteMenuItem(item.id)}
          aria-label={isFav ? t.detail.removeFavorite : t.detail.saveFavorite}
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md hover:bg-white shadow-xs flex items-center justify-center transition-transform active:scale-95"
        >
          <Heart
            className={`w-3.5 h-3.5 transition-colors ${
              isFav ? 'fill-[#F97316] text-[#F97316] animate-heart-pop' : 'text-gray-700'
            }`}
          />
        </button>
      </div>
    </article>
  );
};
