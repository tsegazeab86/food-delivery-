import React, { useEffect, useRef, useState } from 'react';
import { Bell, Globe, Menu, Moon, ShoppingBag, Sun, Tag, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { useTheme } from '../context/ThemeContext';
import { CartDrawer } from './CartDrawer';
import { NotificationDrawer } from './NotificationDrawer';

export const Navbar: React.FC = () => {
  const { path, navigate } = useRouter();
  const { session, cartCount, logout, unreadNotificationCount } = useApp();
  const { lang, setLang, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [badgeBouncing, setBadgeBouncing] = useState(false);
  const prevCartCountRef = useRef(cartCount);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setBadgeBouncing(true);
      const timer = window.setTimeout(() => setBadgeBouncing(false), 420);
      prevCartCountRef.current = cartCount;
      return () => window.clearTimeout(timer);
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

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
      <div aria-hidden="true" className="h-[3px] w-full qb-tibeb-bar" />

      {/* Non-sticky slim utility strip for promo notice, partner/support links & notifications */}
      <div className="bg-[#111827] dark:bg-[#090C12] text-gray-200 border-b border-gray-800 dark:border-white/10 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => handleNav('/deals')}
            className="inline-flex items-center gap-1.5 text-orange-300 hover:text-white transition-colors duration-200 truncate"
          >
            <Tag className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate font-medium tracking-wide">{t.nav.promoNotice}</span>
          </button>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('/partner')}
              className="hidden sm:inline-block hover:text-[#F97316] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              {t.nav.partner}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/contact')}
              className="hidden sm:inline-block hover:text-[#F97316] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              {t.nav.contact}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              aria-label={t.nav.notifications}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors duration-200 whitespace-nowrap shrink-0 qb-icon-bounce-host"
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

      {/* Main 3-Zone Sticky Glassmorphic Header */}
      <header
        className={`sticky top-0 z-40 backdrop-blur-[12px] border-b transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'bg-white/85 dark:bg-[#0D1117]/85 border-gray-200/90 dark:border-white/15 shadow-[0_10px_30px_-10px_rgba(17,24,39,0.16)] dark:shadow-[0_12px_32px_-10px_rgba(0,0,0,0.75)]'
            : 'bg-white/75 dark:bg-[#0D1117]/75 border-gray-200/70 dark:border-white/10 shadow-[0_1px_12px_rgba(17,24,39,0.04)]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="font-display text-2xl font-bold tracking-tight text-[#111827] dark:text-[#F9FAFB] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-md px-1"
          >
            Quick<span className="text-[#F97316]">Bite</span>
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links with Sliding Underline */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-gray-600 dark:text-[#9CA3AF]">
            <button
              type="button"
              onClick={() => handleNav('/')}
              data-active={path === '/'}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 ${
                path === '/'
                  ? 'text-[#111827] dark:text-[#FFF7ED] font-semibold'
                  : 'hover:text-[#111827] dark:hover:text-[#F9FAFB]'
              }`}
            >
              {t.nav.home}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/restaurants')}
              data-active={path.startsWith('/restaurants')}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 ${
                path.startsWith('/restaurants')
                  ? 'text-[#111827] dark:text-[#FFF7ED] font-semibold'
                  : 'hover:text-[#111827] dark:hover:text-[#F9FAFB]'
              }`}
            >
              {t.nav.restaurants}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/deals')}
              data-active={path === '/deals'}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 ${
                path === '/deals'
                  ? 'text-[#111827] dark:text-[#FFF7ED] font-semibold'
                  : 'hover:text-[#111827] dark:hover:text-[#F9FAFB]'
              }`}
            >
              {t.nav.deals}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/orders')}
              data-active={path === '/orders'}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 ${
                path === '/orders'
                  ? 'text-[#111827] dark:text-[#FFF7ED] font-semibold'
                  : 'hover:text-[#111827] dark:hover:text-[#F9FAFB]'
              }`}
            >
              {t.nav.orders}
            </button>
            <button
              type="button"
              onClick={() => handleNav('/about')}
              data-active={path === '/about'}
              className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 ${
                path === '/about'
                  ? 'text-[#111827] dark:text-[#FFF7ED] font-semibold'
                  : 'hover:text-[#111827] dark:hover:text-[#F9FAFB]'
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
                  className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 ${
                    path === '/login'
                      ? 'text-[#111827] dark:text-[#FFF7ED] font-semibold'
                      : 'hover:text-[#111827] dark:hover:text-[#F9FAFB]'
                  }`}
                >
                  {t.nav.login}
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('/register')}
                  data-active={path === '/register'}
                  className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 ${
                    path === '/register'
                      ? 'text-[#111827] dark:text-[#FFF7ED] font-semibold'
                      : 'hover:text-[#111827] dark:hover:text-[#F9FAFB]'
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
                    className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 ${
                      path.startsWith('/dashboard')
                        ? 'text-[#111827] dark:text-[#FFF7ED] font-semibold'
                        : 'hover:text-[#111827] dark:hover:text-[#F9FAFB]'
                    }`}
                  >
                    {t.nav.dashboard}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleNav('/profile')}
                  data-active={path === '/profile'}
                  className={`qb-nav-link whitespace-nowrap shrink-0 py-1.5 transition-colors duration-200 ${
                    path === '/profile'
                      ? 'text-[#111827] dark:text-[#FFF7ED] font-semibold'
                      : 'hover:text-[#111827] dark:hover:text-[#F9FAFB]'
                  }`}
                >
                  {session.user.name.split(' ')[0]}
                </button>
              </>
            )}
          </nav>

          {/* Zone 3: Theme Toggle, Tactile Language Switcher & Cart Action */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="min-w-[36px] min-h-[36px] rounded-xl bg-gray-100 dark:bg-[#171E2B] border border-gray-200/80 dark:border-white/10 text-gray-700 dark:text-[#D6A756] hover:border-[#F97316]/60 flex items-center justify-center transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center gap-0.5 rounded-xl bg-gray-100 dark:bg-[#171E2B] border border-gray-200/80 dark:border-white/10 p-0.5 shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-gray-500 dark:text-[#9CA3AF] ml-1.5 mr-0.5 hidden sm:block shrink-0" />
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 ${
                  lang === 'en'
                    ? 'bg-[#111827] dark:bg-[#F9FAFB] text-white dark:text-[#0D1117] shadow-xs scale-[1.02]'
                    : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('am')}
                className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-95 ${
                  lang === 'am'
                    ? 'bg-[#F97316] text-white shadow-xs scale-[1.02]'
                    : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                አማ
              </button>
            </div>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="qb-btn-shine qb-btn-3d-press qb-icon-bounce-host min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-[#111827] dark:bg-[#171E2B] hover:bg-gray-800 dark:hover:bg-[#1E2738] border border-transparent dark:border-white/10 text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 text-[#F97316] qb-icon-bounce" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              <span
                key={cartCount}
                className={`font-mono tabular-nums text-xs bg-[#F97316] text-white px-1.5 py-0.5 rounded-md ${
                  badgeBouncing ? 'qb-cart-badge-bounce' : ''
                }`}
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-gray-200 dark:border-white/15 text-[#111827] dark:text-[#F9FAFB]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-200 dark:border-white/10 bg-white dark:bg-[#0D1117] px-4 py-3 space-y-1">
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
                className={`w-full min-h-[44px] px-3 rounded-lg text-left text-sm font-medium transition-colors ${
                  path === item.to
                    ? 'bg-orange-50 dark:bg-[#171E2B] text-[#F97316] font-semibold'
                    : 'text-gray-700 dark:text-gray-300'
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
                className="w-full min-h-[44px] px-3 rounded-lg text-left text-sm font-medium text-red-600 dark:text-red-400"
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
