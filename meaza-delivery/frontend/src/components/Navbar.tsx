import React, { useState } from 'react';
import { Bell, Globe, Menu, ShoppingBag, Tag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { CartDrawer } from './CartDrawer';
import { NotificationDrawer } from './NotificationDrawer';

export const Navbar: React.FC = () => {
  const { path, navigate } = useRouter();
  const { session, cartCount, logout, unreadNotificationCount } = useApp();
  const { lang, setLang, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const dashboardPath =
    session?.user.role === 'owner'
      ? '/dashboard/owner'
      : session?.user.role === 'rider'
        ? '/dashboard/rider'
        : session?.user.role === 'admin'
          ? '/dashboard/admin'
          : null;

  const handleNav = (to: string) => {
    navigate(to);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Subtle Ethiopian Tibeb-inspired woven accent hairline */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full qb-tibeb-bar"
      />

      {/* Non-sticky slim utility strip for promo notice, partner/support links & notifications */}
      <div className="bg-[#111827] text-gray-200 border-b border-gray-800 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNav('/deals')}
            className="inline-flex items-center gap-1.5 text-orange-300 hover:text-white transition-colors truncate"
          >
            <Tag className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate font-medium tracking-wide">{t.nav.promoNotice}</span>
          </button>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('/partner')}
              className="hidden sm:inline-block hover:text-[#F97316] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.partner}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className="hidden sm:inline-block hover:text-[#F97316] transition-colors whitespace-nowrap shrink-0"
            >
              {t.nav.contact}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label={t.nav.notifications}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0 qb-icon-bounce-host"
            >
              <Bell className="w-3.5 h-3.5 text-[#F97316] qb-icon-bounce" />
              <span className="hidden sm:inline">{t.nav.notifications}</span>
              {unreadNotificationCount > 0 && (
                <span className="font-mono tabular-nums text-[11px] bg-[#F97316] text-white px-1.5 rounded">
                  {unreadNotificationCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main 3-Zone Sticky Header with integrated Language Switcher */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-gray-200/80 shadow-[0_1px_12px_rgba(17,24,39,0.04)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="font-display text-2xl font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-md px-1"
          >
            Quick<span className="text-[#F97316]">Bite</span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-gray-600">
            <button
              type="button"
              onClick={() => handleNav('/')}
              data-active={path === '/'}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                path === '/' ? 'text-[#111827] font-semibold' : 'hover:text-[#111827]'
              }`}
            >
              {t.nav.home}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/restaurants')}
              data-active={path.startsWith('/restaurants')}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                path.startsWith('/restaurants')
                  ? 'text-[#111827] font-semibold'
                  : 'hover:text-[#111827]'
              }`}
            >
              {t.nav.restaurants}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/deals')}
              data-active={path === '/deals'}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                path === '/deals' ? 'text-[#111827] font-semibold' : 'hover:text-[#111827]'
              }`}
            >
              {t.nav.deals}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/orders')}
              data-active={path === '/orders'}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                path === '/orders' ? 'text-[#111827] font-semibold' : 'hover:text-[#111827]'
              }`}
            >
              {t.nav.orders}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/about')}
              data-active={path === '/about'}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                path === '/about' ? 'text-[#111827] font-semibold' : 'hover:text-[#111827]'
              }`}
            >
              {t.nav.about}
            </button>

            {!session ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('/login')}
                  data-active={path === '/login'}
                  className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                    path === '/login' ? 'text-[#111827] font-semibold' : 'hover:text-[#111827]'
                  }`}
                >
                  {t.nav.login}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/register')}
                  data-active={path === '/register'}
                  className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                    path === '/register' ? 'text-[#111827] font-semibold' : 'hover:text-[#111827]'
                  }`}
                >
                  {t.nav.register}
                </button>
              </>
            ) : (
              <>
                {dashboardPath && (
                  <button
                    type="button"
                    onClick={() => handleNav(dashboardPath)}
                    data-active={path.startsWith('/dashboard')}
                    className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                      path.startsWith('/dashboard')
                        ? 'text-[#111827] font-semibold'
                        : 'hover:text-[#111827]'
                    }`}
                  >
                    {t.nav.dashboard}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleNav('/profile')}
                  data-active={path === '/profile'}
                  className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-150 ${
                    path === '/profile' ? 'text-[#111827] font-semibold' : 'hover:text-[#111827]'
                  }`}
                >
                  {session.user.name.split(' ')[0]}
                </button>
              </>
            )}
          </nav>

          {/* Zone 3: Prominent Header Language Switcher + Cart Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center gap-0.5 rounded-xl bg-gray-100 border border-gray-200/80 p-0.5 shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-gray-500 ml-1.5 mr-0.5 hidden sm:block shrink-0" />
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                  lang === 'en'
                    ? 'bg-[#111827] text-white shadow-xs'
                    : 'text-gray-600 hover:text-[#111827]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('am')}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
                  lang === 'am'
                    ? 'bg-[#F97316] text-white shadow-xs'
                    : 'text-gray-600 hover:text-[#111827]'
                }`}
              >
                አማ
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="qb-btn-shine qb-btn-3d-press qb-icon-bounce-host min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-[#111827] hover:bg-gray-800 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-[#F97316] qb-icon-bounce" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              <span className="font-mono tabular-nums text-xs bg-[#F97316] text-white px-1.5 py-0.5 rounded-md">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-gray-200 text-[#111827]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-200 bg-white px-4 py-3 space-y-1">
            {[
              { label: t.nav.home, to: '/' },
              { label: t.nav.restaurants, to: '/restaurants' },
              { label: t.nav.deals, to: '/deals' },
              { label: t.nav.orders, to: '/orders' },
              { label: t.nav.about, to: '/about' },
              { label: t.nav.partner, to: '/partner' },
              { label: t.nav.contact, to: '/contact' },
              ...(dashboardPath ? [{ label: t.nav.roleDashboard, to: dashboardPath }] : []),
              ...(session
                ? [{ label: `${t.nav.profile} (${session.user.name})`, to: '/profile' }]
                : [
                    { label: t.nav.login, to: '/login' },
                    { label: t.nav.register, to: '/register' },
                  ]),
            ].map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => handleNav(item.to)}
                className={`w-full min-h-[44px] px-3 rounded-lg text-left text-sm font-medium ${
                  path === item.to ? 'bg-orange-50 text-[#F97316] font-semibold' : 'text-gray-700'
                }`}
              >
                {item.label}
              </button>
            ))}

            {session && (
              <button
                type="button"
                onClick={() => {
                  logout();
                  handleNav('/');
                }}
                className="w-full min-h-[44px] px-3 rounded-lg text-left text-sm font-medium text-red-600"
              >
                {t.nav.signOut}
              </button>
            )}
          </div>
        )}
      </header>

      <NotificationDrawer open={notifOpen} onClose={() => setNotifOpen(false)} />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
};
