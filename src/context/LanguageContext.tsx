import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  TRANSLATIONS,
  localizeAddressLabel,
  localizeCategory,
  localizeOrderStatus,
  localizeRiderStatus,
  localizeUserRole,
} from '../i18n/translations';
import type {
  AddressLabel,
  Language,
  OrderStatus,
  RiderProfile,
  UserRole,
} from '../types/quickbite';

interface LocalizedNamed {
  name: string;
  nameAm?: string;
}

interface LocalizedDescribed {
  description: string;
  descriptionAm?: string;
}

interface LocalizedAddress {
  address: string;
  addressAm?: string;
}

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (typeof TRANSLATIONS)[Language];
  formatStatus: (status: OrderStatus) => string;
  formatCategory: (name: string) => string;
  formatAddressLabel: (label: AddressLabel) => string;
  formatRiderStatus: (status: RiderProfile['status']) => string;
  formatRole: (role: UserRole) => string;
  getName: (item: LocalizedNamed) => string;
  getDescription: (item: LocalizedDescribed) => string;
  getAddress: (item: LocalizedAddress) => string;
}

const LANG_STORAGE_KEY = 'qb_lang';

const getInitialLanguage = (): Language => {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'am') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'am';
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => setLang(lang === 'en' ? 'am' : 'en');

  const value: LanguageContextValue = {
    lang,
    setLang,
    toggleLang,
    t: TRANSLATIONS[lang],
    formatStatus: (s) => localizeOrderStatus(s, lang),
    formatCategory: (c) => localizeCategory(c, lang),
    formatAddressLabel: (l) => localizeAddressLabel(l, lang),
    formatRiderStatus: (rs) => localizeRiderStatus(rs, lang),
    formatRole: (r) => localizeUserRole(r, lang),
    getName: (item) => (lang === 'am' && item.nameAm ? item.nameAm : item.name),
    getDescription: (item) =>
      lang === 'am' && item.descriptionAm ? item.descriptionAm : item.description,
    getAddress: (item) => (lang === 'am' && item.addressAm ? item.addressAm : item.address),
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return ctx;
}
