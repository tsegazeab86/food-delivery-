import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Minus, Plus, X } from 'lucide-react';
import type { Language, MenuAddon, MenuItem, Restaurant } from '../types/delivery';
import { t } from '../data/translations';
import { FoodImage } from './CulinaryArt';

interface DishCustomizeSheetProps {
  dish: MenuItem | null;
  restaurant: Restaurant | null;
  lang: Language;
  onClose: () => void;
  onConfirm: (payload: {
    dish: MenuItem;
    restaurant: Restaurant;
    quantity: number;
    portion: 'regular' | 'large';
    spiceLevel: 'mild' | 'medium' | 'hot';
    selectedAddons: MenuAddon[];
    note: string;
    unitPrice: number;
  }) => void;
}

export const DishCustomizeSheet: React.FC<DishCustomizeSheetProps> = ({
  dish,
  restaurant,
  lang,
  onClose,
  onConfirm,
}) => {
  const copy = t(lang);
  const [quantity, setQuantity] = useState(1);
  const [portion, setPortion] = useState<'regular' | 'large'>('regular');
  const [spiceLevel, setSpiceLevel] = useState<'mild' | 'medium' | 'hot'>('medium');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    setQuantity(1);
    setPortion('regular');
    setSpiceLevel('medium');
    setSelectedAddonIds([]);
    setNote('');
  }, [dish?.id]);

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <AnimatePresence>
      {dish && restaurant && (
        <motion.div
          key="dish-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={dish.name[lang]}
          onClick={onClose}
        >
          <motion.div
            key="dish-sheet"
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 32, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile grab handle */}
            <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-zinc-300" />
            </div>

            {/* Media header */}
            <div className="relative h-48 sm:h-52 w-full bg-[#EFECE5] shrink-0 overflow-hidden">
              <FoodImage
                src={dish.image}
                illustration={dish.illustration}
                alt={dish.name[lang]}
                className="w-full h-full object-cover"
              />
              <motion.button
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                type="button"
                onClick={onClose}
                aria-label={copy.cancel}
                className="absolute top-3 right-3 min-w-[44px] min-h-[44px] rounded-full bg-white/95 text-zinc-900 shadow-md flex items-center justify-center hover:bg-white transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            {/* Scrollable options */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              <div>
                <p className="text-xs font-medium text-zinc-500">
                  {restaurant.name[lang]}
                  {dish.calories ? ` · ${dish.calories} kcal` : ''}
                </p>
                <div className="flex items-start justify-between gap-4 mt-1">
                  <h2 className="text-xl font-bold text-[#1C1613] leading-snug">
                    {dish.name[lang]}
                  </h2>
                  <span className="font-mono text-base font-semibold text-[#1C1613] tabular-nums whitespace-nowrap">
                    {dish.price} {copy.currency}
                  </span>
                </div>
                <p className="text-sm text-zinc-600 mt-2 leading-relaxed">
                  {dish.description[lang]}
                </p>
              </div>

              <hr className="border-zinc-200/80" />

              {/* Portion Selector */}
              <div>
                <h3 className="text-sm font-semibold text-[#1C1613] mb-2.5">{copy.portionSize}</h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'regular', label: copy.portionRegular, price: dish.price },
                      {
                        id: 'large',
                        label: copy.portionLarge,
                        price: Math.round(dish.price * 1.35),
                      },
                    ] as const
                  ).map((opt) => {
                    const active = portion === opt.id;
                    return (
                      <motion.button
                        key={opt.id}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        type="button"
                        onClick={() => setPortion(opt.id)}
                        className={`min-h-[48px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex flex-col justify-center ${
                          active
                            ? 'border-[#C83A1E] bg-[#C83A1E]/6 text-[#1C1613]'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300'
                        }`}
                      >
                        <span className="text-sm font-medium">{opt.label}</span>
                        <span className="text-xs font-mono text-zinc-500 tabular-nums mt-0.5">
                          {opt.price} {copy.currency}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Spice Selector */}
              {dish.spiceOptions && (
                <div>
                  <h3 className="text-sm font-semibold text-[#1C1613] mb-2.5">{copy.spiceLevel}</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'mild', label: copy.spiceMild },
                        { id: 'medium', label: copy.spiceMedium },
                        { id: 'hot', label: copy.spiceHot },
                      ] as const
                    ).map((sp) => {
                      const active = spiceLevel === sp.id;
                      return (
                        <motion.button
                          key={sp.id}
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.97 }}
                          type="button"
                          onClick={() => setSpiceLevel(sp.id)}
                          className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-xs font-medium text-center transition-colors ${
                            active
                              ? 'border-[#C83A1E] bg-[#C83A1E] text-white shadow-xs'
                              : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50'
                          }`}
                        >
                          {sp.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Add-ons */}
              {dish.addons.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#1C1613] mb-2">{copy.addonsTitle}</h3>
                  <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-xl overflow-hidden">
                    {dish.addons.map((addon) => {
                      const checked = selectedAddonIds.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className="w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-3 bg-white hover:bg-[#F7F5F0] text-left transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span
                              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                                checked
                                  ? 'bg-[#C83A1E] border-[#C83A1E] text-white'
                                  : 'border-zinc-300 bg-white'
                              }`}
                            >
                              {checked && <Check className="w-3.5 h-3.5" />}
                            </span>
                            <span className="text-sm text-[#1C1613]">{addon.name[lang]}</span>
                          </div>
                          <span className="text-xs font-mono font-medium text-zinc-600 tabular-nums whitespace-nowrap">
                            +{addon.price} {copy.currency}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Kitchen Note */}
              <div>
                <label
                  htmlFor="chef-note"
                  className="block text-sm font-semibold text-[#1C1613] mb-2"
                >
                  {copy.chefNoteLabel}
                </label>
                <textarea
                  id="chef-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={copy.chefNotePlaceholder}
                  className="w-full rounded-xl border border-zinc-200 bg-[#F7F5F0] px-3.5 py-2.5 text-sm text-[#1C1613] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#C83A1E]/30 focus:border-[#C83A1E]"
                />
              </div>
            </div>

            {/* Sticky Bottom Action Bar */}
            {(() => {
              const basePrice =
                portion === 'large' ? Math.round(dish.price * 1.35) : dish.price;
              const selectedAddons = dish.addons.filter((a) => selectedAddonIds.includes(a.id));
              const addonsCost = selectedAddons.reduce((sum, a) => sum + a.price, 0);
              const unitPrice = basePrice + addonsCost;
              const total = unitPrice * quantity;

              return (
                <div className="border-t border-zinc-200 bg-white px-5 py-4 pb-safe flex items-center gap-3 shrink-0">
                  <div className="flex items-center border border-zinc-200 rounded-xl bg-[#F7F5F0]">
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-700 hover:text-[#1C1613]"
                    >
                      <Minus className="w-4 h-4" />
                    </motion.button>
                    <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.85 }}
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      aria-label="Increase quantity"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center text-zinc-700 hover:text-[#1C1613]"
                    >
                      <Plus className="w-4 h-4" />
                    </motion.button>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    type="button"
                    onClick={() =>
                      onConfirm({
                        dish,
                        restaurant,
                        quantity,
                        portion,
                        spiceLevel,
                        selectedAddons,
                        note: note.trim(),
                        unitPrice,
                      })
                    }
                    className="flex-1 min-h-[48px] px-5 rounded-xl bg-[#C83A1E] hover:bg-[#A62E17] text-white font-semibold text-sm flex items-center justify-between gap-2 transition-colors shadow-md shadow-[#C83A1E]/20"
                  >
                    <span>{copy.addToCart}</span>
                    <span className="font-mono tabular-nums">
                      {total} {copy.currency}
                    </span>
                  </motion.button>
                </div>
              );
            })()}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
