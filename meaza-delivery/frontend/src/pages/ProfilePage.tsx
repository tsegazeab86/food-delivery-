import React, { useEffect, useState } from 'react';
import { Heart, MapPin, Plus, ShieldCheck, Trash2, User } from 'lucide-react';
import { LoyaltyPointsSystem } from '../components/LoyaltyPointsSystem';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import type { AddressLabel } from '../types/quickbite';
import { formatETB } from '../utils/currency';

export const ProfilePage: React.FC = () => {
  const {
    session,
    updateCurrentProfile,
    loginAsPreviewRole,
    logout,
    savedAddresses,
    addSavedAddress,
    deleteSavedAddress,
    setDefaultAddress,
    favoriteRestaurantIds,
    favoriteMenuItemIds,
    restaurants,
    menuItems,
    toggleFavoriteRestaurant,
    toggleFavoriteMenuItem,
    addToCart,
    showToast,
  } = useApp();
  const { lang, t, formatAddressLabel, formatRole, getName, getAddress } = useLanguage();
  const { navigate } = useRouter();

  const [name, setName] = useState(session?.user.name || '');
  const [phone, setPhone] = useState(session?.user.phone || '');
  const [address, setAddress] = useState(session?.user.address || '');
  const [error, setError] = useState<string | null>(null);

  const [newLabel, setNewLabel] = useState<AddressLabel>('Home');
  const [newStreet, setNewStreet] = useState('');
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    setName(session?.user.name || '');
    setPhone(session?.user.phone || '');
    setAddress(session?.user.address || '');
  }, [session?.user.id, session?.user.name, session?.user.phone, session?.user.address]);

  if (!session) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-3xl p-8 text-center shadow-sm space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center mx-auto">
          <User className="w-6 h-6" />
        </div>
        <div>
          <p className="font-hand text-xl text-[#F97316] leading-none">{t.profile.signInEyebrow}</p>
          <h1 className="font-display text-xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
            {t.profile.signInTitle}
          </h1>
        </div>
        <p className="text-sm text-gray-600 dark:text-[#9CA3AF]">{t.profile.signInSub}</p>
        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="qb-btn-shine flex-1 min-h-[44px] rounded-xl bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold transition-colors"
          >
            {t.nav.login}
          </button>
          <button
            type="button"
            onClick={() => loginAsPreviewRole('customer')}
            className="flex-1 min-h-[44px] rounded-xl border border-gray-200 dark:border-white/15 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          >
            {t.profile.previewCustomer}
          </button>
        </div>
      </div>
    );
  }

  const favRestaurants = restaurants.filter((r) => favoriteRestaurantIds.includes(r.id));
  const favDishes = menuItems.filter((m) => favoriteMenuItemIds.includes(m.id));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError(
        lang === 'am' ? 'ስም ቢያንስ 2 ፊደላት መሆን አለበት።' : 'Name must be at least 2 characters.',
      );
      return;
    }
    await updateCurrentProfile({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
    });
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newStreet.trim().length < 4) return;
    const payload = {
      label: newLabel,
      street: newStreet.trim(),
      instructions: newNote.trim() || undefined,
      isDefault: savedAddresses.length === 0,
    };
    await addSavedAddress(payload);
    setNewStreet('');
    setNewNote('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-hand text-xl text-[#F97316] leading-none">{t.profile.eyebrow}</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
            {t.profile.title}
          </h1>
          <p className="text-sm text-gray-500 dark:text-[#9CA3AF] mt-1">
            {t.profile.roleLabel}:{' '}
            <span className="font-semibold text-[#111827] dark:text-[#FFF7ED] capitalize">
              {formatRole(session.user.role)}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="min-h-[40px] px-4 rounded-xl border border-gray-200 dark:border-white/15 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
        >
          {t.nav.signOut}
        </button>
      </div>

      {/* Account Info Form */}
      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-4 shadow-xs"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              {t.profile.fullName}
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              {t.profile.email}
            </label>
            <input
              id="prof-email"
              type="email"
              disabled
              value={session.user.email}
              className="w-full min-h-[44px] px-3.5 rounded-lg border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-[#0D1117]/60 text-sm text-gray-500 dark:text-[#9CA3AF]"
            />
          </div>

          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              {t.profile.phone}
            </label>
            <input
              id="prof-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prof-addr" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              {t.profile.defaultAddress}
            </label>
            <input
              id="prof-addr"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
            />
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="qb-btn-shine qb-btn-gradient-slide min-h-[44px] px-6 rounded-lg text-white text-sm font-semibold"
        >
          {t.profile.saveProfile}
        </button>
      </form>

      {/* QuickBite Loyalty Points & Per-Order Ledger */}
      <LoyaltyPointsSystem variant="tracker" />

      {/* Saved Delivery Addresses */}
      <section className="bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-5 shadow-xs">
        <div>
          <p className="font-hand text-lg text-[#F97316] leading-none">
            {t.profile.addressesEyebrow}
          </p>
          <h2 className="font-display text-xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
            {t.profile.addressesTitle}
          </h2>
        </div>

        <div className="space-y-2.5">
          {savedAddresses.map((addr) => (
            <div
              key={addr.id}
              className="p-4 rounded-xl border border-gray-200 dark:border-white/10 dark:bg-[#0D1117]/50 flex flex-wrap items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
                      {addr.customLabel || formatAddressLabel(addr.label)}
                    </span>
                    {addr.isDefault && (
                      <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        · {t.profile.defaultBadge}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-[#9CA3AF] mt-0.5">
                    {addr.street}
                  </div>
                  {addr.instructions && (
                    <div className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                      {addr.instructions}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!addr.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefaultAddress(addr.id)}
                    className="min-h-[34px] px-3 rounded-lg border border-gray-200 dark:border-white/15 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5"
                  >
                    {t.profile.setDefault}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteSavedAddress(addr.id)}
                  aria-label={t.common.delete}
                  className="min-w-[34px] min-h-[34px] rounded-lg border border-gray-200 dark:border-white/15 text-gray-400 hover:text-red-600 dark:hover:text-red-400 flex items-center justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddAddress} className="pt-4 border-t border-gray-100 dark:border-white/10 space-y-3">
          <h3 className="text-xs font-bold text-[#111827] dark:text-[#F9FAFB] uppercase tracking-wide">
            {t.profile.addAddressTitle}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value as AddressLabel)}
              aria-label={t.profile.addressLabel}
              className="min-h-[42px] px-3 rounded-lg border border-gray-300 dark:border-white/15 text-sm bg-white dark:bg-[#0D1117] text-[#111827] dark:text-[#F9FAFB]"
            >
              {(['Home', 'Work', 'Campus', 'Other'] as AddressLabel[]).map((lbl) => (
                <option key={lbl} value={lbl}>
                  {formatAddressLabel(lbl)}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={newStreet}
              onChange={(e) => setNewStreet(e.target.value)}
              placeholder={t.profile.streetPlaceholder}
              className="qb-input-glow sm:col-span-2 min-h-[42px] px-3.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder={t.profile.noteLabel}
              className="qb-input-glow flex-1 min-h-[42px] px-3.5 rounded-lg border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[42px] px-4 rounded-lg bg-[#111827] dark:bg-[#F97316] hover:bg-gray-800 dark:hover:bg-[#EA580C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.profile.addAddressBtn}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Saved Favorites */}
      <section className="bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-5 shadow-xs">
        <div>
          <p className="font-hand text-lg text-[#F97316] leading-none">
            {t.profile.favoritesEyebrow}
          </p>
          <h2 className="font-display text-xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
            {t.profile.favoritesTitle}
          </h2>
        </div>

        {favRestaurants.length === 0 && favDishes.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-[#9CA3AF]">{t.profile.noFavorites}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-[#9CA3AF]">
                {t.profile.favRestaurants} ({favRestaurants.length})
              </h3>
              {favRestaurants.map((r) => (
                <div
                  key={r.id}
                  className="p-3 rounded-xl border border-gray-200 dark:border-white/10 dark:bg-[#0D1117]/50 flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/restaurants/${r.id}`)}
                    className="text-left min-w-0"
                  >
                    <div className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] truncate hover:text-[#F97316]">
                      {getName(r)}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-[#9CA3AF] truncate">
                      {getAddress(r)}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavoriteRestaurant(r.id)}
                    aria-label={t.detail.removeFavorite}
                    className="p-1.5 text-[#F97316]"
                  >
                    <Heart className="w-4 h-4 fill-[#F97316]" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-[#9CA3AF]">
                {t.profile.favDishes} ({favDishes.length})
              </h3>
              {favDishes.map((dish) => {
                const rest = restaurants.find((r) => r.id === dish.restaurantId);
                return (
                  <div
                    key={dish.id}
                    className="p-3 rounded-xl border border-gray-200 dark:border-white/10 dark:bg-[#0D1117]/50 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#111827] dark:text-[#F9FAFB] truncate">
                        {getName(dish)}
                      </div>
                      <div className="text-xs font-mono text-gray-600 dark:text-[#9CA3AF] tabular-nums">
                        {formatETB(dish.price)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {rest && (
                        <button
                          type="button"
                          onClick={() => {
                            const res = addToCart(dish, rest);
                            if (!res.ok && res.error) showToast(res.error);
                          }}
                          className="min-h-[32px] px-2.5 rounded-lg bg-[#F97316] text-white text-xs font-semibold"
                        >
                          {t.common.addToCart}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleFavoriteMenuItem(dish.id)}
                        aria-label={t.detail.removeFavorite}
                        className="p-1.5 text-[#F97316]"
                      >
                        <Heart className="w-4 h-4 fill-[#F97316]" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Role Dashboard Preview Switcher */}
      <div className="bg-gray-50 dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-[#111827] dark:text-[#F9FAFB]">
          <ShieldCheck className="w-4 h-4 text-[#F97316]" />
          <span>{t.profile.switchRoleTitle}</span>
        </div>
        <p className="text-xs text-gray-600 dark:text-[#9CA3AF]">{t.profile.switchRoleSub}</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              { role: 'customer', label: t.dashboards.customerRole, path: '/profile' },
              { role: 'owner', label: t.dashboards.ownerRole, path: '/dashboard/owner' },
              { role: 'rider', label: t.dashboards.riderRole, path: '/dashboard/rider' },
              { role: 'admin', label: t.dashboards.adminRole, path: '/dashboard/admin' },
            ] as const
          ).map((r) => (
            <button
              key={r.role}
              type="button"
              onClick={() => {
                loginAsPreviewRole(r.role);
                navigate(r.path);
              }}
              className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
                session.user.role === r.role
                  ? 'bg-[#111827] dark:bg-[#F97316] text-white border-[#111827] dark:border-[#F97316]'
                  : 'bg-white dark:bg-[#0D1117] text-gray-700 dark:text-gray-200 border-gray-200 dark:border-white/15 hover:bg-gray-100 dark:hover:bg-white/5'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
