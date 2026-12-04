import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { useTheme } from '../context/ThemeContext';

export const Footer: React.FC = () => {
  const { navigate } = useRouter();
  const { loginAsPreviewRole } = useApp();
  const { lang, setLang, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  const openRoleDashboard = (role: 'owner' | 'rider' | 'admin', targetPath: string) => {
    loginAsPreviewRole(role);
    navigate(targetPath);
  };

  return (
    <footer className="bg-[#111827] dark:bg-[#090C12] text-gray-300 mt-16 border-t border-gray-800 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div>
          <div className="font-display text-2xl font-bold text-white tracking-tight">
            Quick<span className="text-[#F97316]">Bite</span>
          </div>
          <p className="font-hand text-xl text-[#D6A756] mt-1.5">
            {lang === 'am' ? 'በፍቅር እና በጥንቃቄ የሚደርስ' : 'Freshly plated & delivered with care'}
          </p>
          <p className="text-sm text-gray-400 mt-2.5 leading-relaxed">
            {lang === 'am'
              ? 'ደንበኞችን፣ የአካባቢ ሬስቶራንቶችን፣ አድራሾችን እና የመድረክ አስተዳዳሪዎችን የሚያገናኝ ባለብዙ ሚና የምግብ አቅርቦት መድረክ።'
              : 'A multi-role food delivery platform connecting customers, local kitchens, delivery riders, and platform administrators.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-gray-800 dark:bg-[#171E2B] rounded-lg border border-white/10">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-all duration-200 ${
                  lang === 'en' ? 'bg-[#F97316] text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLang('am')}
                className={`px-2.5 py-1 rounded text-xs font-semibold transition-all duration-200 ${
                  lang === 'am' ? 'bg-[#F97316] text-white' : 'text-gray-300 hover:text-white'
                }`}
              >
                አማርኛ
              </button>
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="px-2.5 py-1.5 rounded-lg bg-gray-800 dark:bg-[#171E2B] border border-white/10 text-xs font-semibold text-gray-200 hover:text-[#F97316] inline-flex items-center gap-1.5 transition-colors duration-200"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-[#D6A756]" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? (lang === 'am' ? 'ብርሃን' : 'Light') : (lang === 'am' ? 'ጨለማ' : 'Dark')}</span>
            </button>
          </div>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-white mb-3.5">
            {t.dashboards.customerRole}
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('/restaurants')}
                className="qb-footer-link"
              >
                {t.nav.restaurants}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/deals')}
                className="qb-footer-link"
              >
                {t.nav.deals}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="qb-footer-link"
              >
                {t.cart.title}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/orders')}
                className="qb-footer-link"
              >
                {t.nav.orders}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="qb-footer-link"
              >
                {t.nav.profile}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-white mb-3.5">
            {lang === 'am' ? 'ኩባንያ እና ዳሽቦርዶች' : 'Company & Portals'}
          </h4>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="qb-footer-link"
              >
                {t.nav.about}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/partner')}
                className="qb-footer-link"
              >
                {t.nav.partner}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="qb-footer-link"
              >
                {t.nav.contact}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openRoleDashboard('owner', '/dashboard/owner')}
                className="qb-footer-link"
              >
                {t.dashboards.ownerRole}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openRoleDashboard('rider', '/dashboard/rider')}
                className="qb-footer-link"
              >
                {t.dashboards.riderRole}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => openRoleDashboard('admin', '/dashboard/admin')}
                className="qb-footer-link"
              >
                {t.dashboards.adminRole}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-white mb-3.5">
            {lang === 'am' ? 'ስርዓት' : 'Architecture'}
          </h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            {lang === 'am' ? (
              <>
                ለ Node.js፣ Express.js፣ MySQL፣ REST API፣ JWT እና RBAC በ{' '}
                <code className="text-gray-200 font-mono">src/services/api.ts</code> የተዘጋጀ።
              </>
            ) : (
              <>
                Prepared for Node.js, Express.js, MySQL, REST API, JWT authentication, and RBAC via{' '}
                <code className="text-gray-200 font-mono">src/services/api.ts</code>. Initial
                preview runs on local sample data.
              </>
            )}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="qb-divider-shimmer" aria-hidden="true" />
      </div>

      <div className="py-5 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
        <span>© {new Date().getFullYear()} QuickBite Food Delivery Platform.</span>
        <span>{t.common.previewModeNotice}</span>
      </div>
    </footer>
  );
};
