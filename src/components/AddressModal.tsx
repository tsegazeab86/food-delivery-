import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, MapPin, Plus, X } from 'lucide-react';
import type { DeliveryAddress, Language } from '../types/delivery';
import { t } from '../data/translations';

interface AddressModalProps {
  open: boolean;
  lang: Language;
  addresses: DeliveryAddress[];
  selectedId: string;
  onSelect: (addr: DeliveryAddress) => void;
  onAddAddress: (addr: DeliveryAddress) => void;
  onClose: () => void;
}

export const AddressModal: React.FC<AddressModalProps> = ({
  open,
  lang,
  addresses,
  selectedId,
  onSelect,
  onAddAddress,
  onClose,
}) => {
  const copy = t(lang);
  const [creating, setCreating] = useState(false);
  const [district, setDistrict] = useState('');
  const [street, setStreet] = useState('');
  const [note, setNote] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!district.trim() || !street.trim()) return;
    const custom: DeliveryAddress = {
      id: `addr-custom-${Date.now()}`,
      label: {
        am: `${district.trim()} · ${street.trim()}`,
        en: `${district.trim()} · ${street.trim()}`,
      },
      district: { am: district.trim(), en: district.trim() },
      street: { am: street.trim(), en: street.trim() },
      buildingNote: {
        am: note.trim() || 'በስልክ ይደውሉ',
        en: note.trim() || 'Call upon arrival',
      },
      coords: { x: 65, y: 42 },
    };
    onAddAddress(custom);
    setDistrict('');
    setStreet('');
    setNote('');
    setCreating(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="addr-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={copy.selectAddressTitle}
          onClick={onClose}
        >
          <motion.div
            key="addr-sheet"
            initial={{ opacity: 0, y: 36, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 28, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[88vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0">
              <div className="w-10 h-1.5 rounded-full bg-zinc-300" />
            </div>

            <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#1C1613]">{copy.selectAddressTitle}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.cancel}
                className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center text-zinc-500 hover:text-[#1C1613]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {!creating ? (
                <>
                  <div className="space-y-2.5">
                    {addresses.map((addr) => {
                      const active = addr.id === selectedId;
                      return (
                        <motion.button
                          key={addr.id}
                          whileHover={{ y: -1 }}
                          whileTap={{ scale: 0.985 }}
                          type="button"
                          onClick={() => {
                            onSelect(addr);
                            onClose();
                          }}
                          className={`w-full min-h-[60px] p-3.5 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                            active
                              ? 'border-[#C83A1E] bg-[#C83A1E]/6'
                              : 'border-zinc-200 bg-white hover:border-zinc-300'
                          }`}
                        >
                          <MapPin
                            className={`w-5 h-5 mt-0.5 shrink-0 ${
                              active ? 'text-[#C83A1E]' : 'text-zinc-400'
                            }`}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-semibold text-[#1C1613] truncate">
                              {addr.label[lang]}
                            </div>
                            <div className="text-xs text-zinc-600 mt-0.5">{addr.street[lang]}</div>
                            <div className="text-xs text-zinc-400 mt-0.5">
                              {addr.buildingNote[lang]}
                            </div>
                          </div>
                          {active && <Check className="w-5 h-5 text-[#C83A1E] shrink-0 mt-0.5" />}
                        </motion.button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="w-full min-h-[48px] mt-2 px-4 py-2.5 rounded-xl border border-dashed border-zinc-300 text-sm font-medium text-zinc-800 hover:border-zinc-400 hover:bg-[#F7F5F0] flex items-center justify-center gap-2 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{copy.customAddressAdd}</span>
                  </button>
                </>
              ) : (
                <form onSubmit={handleSave} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      {copy.districtLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder={lang === 'am' ? 'ለምሳሌ፡ ቀበሌ 02 / ኮሶበር' : 'e.g. Kebele 02 / Kosober'}
                      className="w-full min-h-[44px] rounded-xl border border-zinc-200 bg-[#F7F5F0] px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C83A1E]/30 focus:border-[#C83A1E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      {copy.streetLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder={
                        lang === 'am'
                          ? 'ለምሳሌ፡ ከእንጅባራ ዩኒቨርሲቲ በር ፊት ለፊት'
                          : 'e.g. Opposite Injibara University Gate'
                      }
                      className="w-full min-h-[44px] rounded-xl border border-zinc-200 bg-[#F7F5F0] px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C83A1E]/30 focus:border-[#C83A1E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                      {copy.noteLabel}
                    </label>
                    <input
                      type="text"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder={lang === 'am' ? 'ለምሳሌ፡ 2ኛ ፎቅ ቢሮ 204' : 'e.g. 2nd floor, Suite 204'}
                      className="w-full min-h-[44px] rounded-xl border border-zinc-200 bg-[#F7F5F0] px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C83A1E]/30 focus:border-[#C83A1E]"
                    />
                  </div>

                  <div className="flex items-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setCreating(false)}
                      className="flex-1 min-h-[44px] rounded-xl border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
                    >
                      {copy.cancel}
                    </button>
                    <button
                      type="submit"
                      className="flex-1 min-h-[44px] rounded-xl bg-[#C83A1E] hover:bg-[#A62E17] text-white text-sm font-semibold"
                    >
                      {copy.saveAddress}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
