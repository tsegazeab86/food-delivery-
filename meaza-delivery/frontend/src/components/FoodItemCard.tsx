import React, { useEffect, useRef, useState } from 'react';
import { Check, Eye, Heart, Minus, Plus } from 'lucide-react';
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
  const { lang, t, formatCategory, getName, getDescription } = useLanguage();
  const [justAdded, setJustAdded] = useState(false);
  const flashTimerRef = useRef<number | null>(null);

  const disabled = !item.isAvailable || restaurantClosed;
  const isFav = isFavoriteMenuItem(item.id);
  const title = getName(item);
  const desc = getDescription(item);

  const inCartItem = cart.find((c) => c.menuItem.id === item.id);
  const qty = inCartItem?.quantity || 0;

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const triggerAddedFlash = () => {
    setJustAdded(true);
    if (flashTimerRef.current) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => setJustAdded(false), 650);
  };

  const handleAddClick = () => {
    triggerAddedFlash();
    onAddToCart(item);
  };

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
      className="qb-card-lift qb-card-spotlight group bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 flex gap-4 sm:gap-5 hover:border-[#F97316]/50 dark:hover:border-[#F97316]/65"
    >
      <div className="flex-1 min-w-0 flex flex-col justify-between relative z-[2]">
        <div>
          <div className="text-xs text-gray-500 dark:text-[#9CA3AF] flex items-center gap-1.5 flex-wrap">
            <span className="font-medium text-[#F97316] dark:text-[#D6A756]">
              {formatCategory(item.category)}
            </span>
            {restaurantName && (
              <>
                <span aria-hidden="true" className="text-gray-300 dark:text-white/20">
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
              <h3 className="font-display text-base sm:text-lg font-bold text-[#111827] dark:text-[#F9FAFB] mt-1 leading-snug group-hover:text-[#F97316] transition-colors duration-200">
                {title}
              </h3>
            </button>
          ) : (
            <h3 className="font-display text-base sm:text-lg font-bold text-[#111827] dark:text-[#F9FAFB] mt-1 leading-snug group-hover:text-[#F97316] transition-colors duration-200">
              {title}
            </h3>
          )}
          <p className="text-sm text-gray-600 dark:text-[#9CA3AF] mt-1 line-clamp-2 leading-relaxed">
            {desc}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-gray-100/80 dark:border-white/10">
          <span className="font-mono text-sm sm:text-[15px] font-bold text-[#111827] dark:text-[#FFF7ED] tabular-nums">
            {formatETB(item.price)}
          </span>

          {qty > 0 && !disabled ? (
            <div
              className={`inline-flex items-center rounded-xl p-0.5 shadow-xs transition-all duration-200 ${
                justAdded
                  ? 'qb-added-flash bg-emerald-600 text-white'
                  : 'bg-[#111827] dark:bg-[#0D1117] border border-transparent dark:border-white/15 text-white'
              }`}
            >
              <button
                type="button"
                onClick={() => decreaseQty(item.id)}
                aria-label="Decrease quantity"
                className="min-w-[34px] min-h-[36px] flex items-center justify-center rounded-lg hover:bg-white/10 active:scale-[0.94] transition-all duration-150"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center font-mono text-xs font-bold tabular-nums inline-flex items-center justify-center gap-0.5">
                {justAdded ? <Check className="w-3.5 h-3.5" /> : qty}
              </span>
              <button
                type="button"
                onClick={() => {
                  triggerAddedFlash();
                  increaseQty(item.id);
                }}
                aria-label="Increase quantity"
                className="min-w-[34px] min-h-[36px] flex items-center justify-center rounded-lg bg-[#F97316] hover:bg-[#EA580C] active:scale-[0.94] transition-all duration-150"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={disabled}
              onClick={handleAddClick}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                disabled
                  ? 'bg-gray-100 dark:bg-white/5 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                  : justAdded
                    ? 'qb-added-flash bg-emerald-600 text-white shadow-sm active:scale-[0.96]'
                    : 'qb-btn-shine bg-[#111827] dark:bg-[#F97316] hover:bg-[#F97316] dark:hover:bg-[#EA580C] text-white shadow-xs active:scale-[0.96]'
              }`}
            >
              {justAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>
                {restaurantClosed
                  ? t.common.closed
                  : !item.isAvailable
                    ? t.common.unavailable
                    : justAdded
                      ? lang === 'am'
                        ? 'ተጨምሯል'
                        : 'Added'
                      : t.common.addToCart}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-xl overflow-hidden bg-gray-100 dark:bg-[#0D1117] shrink-0">
        {onInspect ? (
          <button
            type="button"
            onClick={() => onInspect(item)}
            aria-label={title}
            className="w-full h-full block relative"
          >
            <SafeImage
              src={item.image}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#7C2D12]/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-250"
            />
            <span
              aria-hidden="true"
              className="absolute bottom-2 left-2 right-2 px-2 py-1 rounded-md bg-black/65 backdrop-blur-xs text-[10px] font-semibold text-white inline-flex items-center justify-center gap-1 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <Eye className="w-3 h-3 text-[#F97316]" />
              <span className="truncate">{lang === 'am' ? 'ይመልከቱ' : 'Tap to inspect'}</span>
            </span>
          </button>
        ) : (
          <>
            <SafeImage
              src={item.image}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-[1.06] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#7C2D12]/65 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-250 pointer-events-none"
            />
          </>
        )}
        <button
          type="button"
          onClick={() => toggleFavoriteMenuItem(item.id)}
          aria-label={isFav ? t.detail.removeFavorite : t.detail.saveFavorite}
          className="absolute top-2 right-2 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-[#0D1117]/85 backdrop-blur-md hover:bg-white dark:hover:bg-[#171E2B] shadow-xs border border-transparent dark:border-white/15 flex items-center justify-center transition-transform active:scale-95"
        >
          <Heart
            className={`w-3.5 h-3.5 transition-colors ${
              isFav
                ? 'fill-[#F97316] text-[#F97316] animate-heart-pop'
                : 'text-gray-700 dark:text-gray-200'
            }`}
          />
        </button>
      </div>
    </article>
  );
};
