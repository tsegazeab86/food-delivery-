import React, { useEffect, useState } from 'react';
import { Flame, Heart, Minus, Plus, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import type { MenuItem, Restaurant } from '../types/quickbite';
import { formatETB } from '../utils/currency';
import { SafeImage } from './SafeImage';

interface DishQuickModalProps {
  item: MenuItem | null;
  restaurant?: Restaurant;
  onClose: () => void;
}

export const DishQuickModal: React.FC<DishQuickModalProps> = ({
  item,
  restaurant,
  onClose,
}) => {
  const {
    addToCart,
    increaseQty,
    cart,
    isFavoriteMenuItem,
    toggleFavoriteMenuItem,
    showToast,
  } = useApp();
  const { lang, t, formatCategory, getName, getDescription } = useLanguage();
  const [qty, setQty] = useState(1);
  const [selectedNote, setSelectedNote] = useState<string>('');

  useEffect(() => {
    setQty(1);
    setSelectedNote('');
  }, [item?.id]);

  if (!item) return null;

  const isFav = isFavoriteMenuItem(item.id);
  const title = getName(item);
  const desc = getDescription(item);
  const disabled = !item.isAvailable || (restaurant ? !restaurant.isOpen : false);

  const quickNotes =
    lang === 'am'
      ? ['ተጨማሪ ሚጥሚጣ', 'አዋዜ ለብቻ', 'ተጨማሪ እንጀራ', 'ቅቤ በትንሹ']
      : ['Extra Mitmita', 'Awaze on Side', 'Extra Injera', 'Light Kibe'];

  const handleConfirmAdd = () => {
    if (!restaurant) return;
    const cleanNote = selectedNote.trim() || undefined;
    const alreadyInCart = cart.some((c) => c.menuItem.id === item.id);
    if (!alreadyInCart) {
      const res = addToCart(item, restaurant, cleanNote);
      if (!res.ok) {
        if (res.error) showToast(res.error);
        return;
      }
      for (let i = 1; i < qty; i += 1) {
        increaseQty(item.id);
      }
    } else {
      if (cleanNote) {
        addToCart(item, restaurant, cleanNote);
        for (let i = 1; i < qty; i += 1) {
          increaseQty(item.id);
        }
      } else {
        for (let i = 0; i < qty; i += 1) {
          increaseQty(item.id);
        }
      }
      showToast(
        lang === 'am' ? `${qty}x ${title} ወደ ጋሪ ተጨምሯል` : `Added ${qty}x ${title} to cart`,
      );
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />

      <div className="animate-modal-enter relative z-10 w-full max-w-lg bg-white dark:bg-[#171E2B] rounded-3xl overflow-hidden shadow-2xl border border-gray-200/80 dark:border-white/15">
        <div className="relative aspect-[16/10] w-full bg-gray-100 dark:bg-[#0D1117]">
          <SafeImage src={item.image} alt={title} className="w-full h-full object-cover" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
          />

          <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggleFavoriteMenuItem(item.id)}
              aria-label={isFav ? t.detail.removeFavorite : t.detail.saveFavorite}
              className="w-9 h-9 rounded-full bg-white/95 dark:bg-[#0D1117]/85 hover:bg-white dark:hover:bg-[#171E2B] shadow-sm flex items-center justify-center transition-transform active:scale-95"
            >
              <Heart
                className={`w-4 h-4 ${
                  isFav ? 'fill-[#F97316] text-[#F97316]' : 'text-gray-700 dark:text-gray-200'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-9 h-9 rounded-full bg-white/95 dark:bg-[#0D1117]/85 hover:bg-white dark:hover:bg-[#171E2B] shadow-sm flex items-center justify-center text-gray-800 dark:text-gray-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="absolute bottom-4 left-5 right-5 text-white">
            <div className="text-xs font-medium text-orange-300 flex items-center gap-2">
              <span>{formatCategory(item.category)}</span>
              {restaurant && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{getName(restaurant)}</span>
                </>
              )}
            </div>
            <h2 className="font-display text-2xl font-bold leading-tight mt-0.5">{title}</h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-gray-600 dark:text-[#9CA3AF] leading-relaxed">{desc}</p>

          {/* Interactive Prep Preference Chips */}
          <div className="space-y-2">
            <div className="text-xs font-semibold text-gray-700 dark:text-gray-300 inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#F97316]" />
              <span>{lang === 'am' ? 'የአዘገጃጀት ምርጫ (አማራጭ)' : 'Kitchen Preference (Optional)'}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {quickNotes.map((note) => {
                const active = selectedNote === note;
                return (
                  <button
                    key={note}
                    type="button"
                    onClick={() => setSelectedNote(active ? '' : note)}
                    className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold border transition-all duration-150 ${
                      active
                        ? 'bg-[#111827] dark:bg-[#F97316] text-white border-[#111827] dark:border-[#F97316]'
                        : 'bg-gray-50 dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-[#F97316]'
                    }`}
                  >
                    {note}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-white/10 flex items-center justify-between gap-4">
            <div className="flex items-center border border-gray-200 dark:border-white/15 rounded-xl bg-gray-50 dark:bg-[#0D1117] p-0.5">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="min-w-[38px] min-h-[38px] flex items-center justify-center text-gray-700 dark:text-gray-200 hover:text-[#111827] dark:hover:text-white"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-mono text-sm font-bold tabular-nums dark:text-white">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(12, q + 1))}
                aria-label="Increase quantity"
                className="min-w-[38px] min-h-[38px] flex items-center justify-center text-gray-700 dark:text-gray-200 hover:text-[#111827] dark:hover:text-white"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={disabled}
              onClick={handleConfirmAdd}
              className={`flex-1 min-h-[46px] px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 ${
                disabled
                  ? 'bg-gray-100 dark:bg-white/5 text-gray-400 cursor-not-allowed'
                  : 'qb-btn-shine bg-[#F97316] hover:bg-[#EA580C] text-white shadow-sm active:scale-[0.97]'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>
                {disabled
                  ? t.common.unavailable
                  : `${t.common.addToCart} · ${formatETB(item.price * qty)}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
