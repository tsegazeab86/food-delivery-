import React, { useState } from 'react';
import { ArrowLeft, LogOut, Menu, Moon, Sun, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { useTheme } from '../context/ThemeContext';
import type { UserRole } from '../types/quickbite';

export interface DashboardNavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface DashboardLayoutProps {
  roleLabel: string;
  requiredRole: UserRole;
  navItems: DashboardNavItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  roleLabel,
  requiredRole,
  navItems,
  activeTab,
  onSelectTab,
  children,
}) => {
  const { session, loginAsPreviewRole, logout } = useApp();
  const { lang, setLang, t } = useLanguage();
  const { navigate } = useRouter();
  const { isDark, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const hasPermission = session?.user.role === requiredRole;

  if (!hasPermission) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-[#0D1117] flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl max-w-md w-full p-8 text-center shadow-sm space-y-4">
          <h1 className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB]">
            {roleLabel} · {t.dashboards.accessRequired}
          </h1>
          <p className="text-sm text-gray-600 dark:text-[#9CA3AF] leading-relaxed">{t.dashboards.rbacNote}</p>
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => loginAsPreviewRole(requiredRole)}
              className="qb-btn-shine min-h-[44px] w-full rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold transition-colors"
            >
              {t.dashboards.previewAs} {roleLabel}
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="min-h-[44px] w-full rounded-lg border border-gray-200 dark:border-white/10 text-sm font-medium text-gray-700 dark:text-[#F9FAFB] hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
            >
              {t.dashboards.goToLogin}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-xs text-gray-500 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-[#F9FAFB] pt-1 transition-colors"
            >
              {t.dashboards.backStorefront}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0D1117] dark:text-[#F9FAFB] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#111827] dark:bg-[#0B0F17] dark:border-r dark:border-white/10 text-gray-200 flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div aria-hidden="true" className="h-[3px] w-full qb-tibeb-bar" />
          <div className="h-16 px-5 border-b border-gray-800 flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="font-display text-xl font-bold text-white tracking-tight"
            >
              Quick<span className="text-[#F97316]">Bite</span>
            </button>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-gray-400 hover:text-white p-1"
              aria-label="Close Sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-5 py-3 border-b border-gray-800 text-xs text-gray-400">
            <div className="font-semibold text-white">{session.user.name}</div>
            <div className="mt-0.5">{roleLabel}</div>
          </div>

          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`qb-icon-bounce-host w-full min-h-[44px] px-3.5 rounded-lg text-sm font-medium flex items-center gap-3 transition-colors ${
                    active
                      ? 'qb-btn-gradient-slide text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0 qb-icon-bounce" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 border-t border-gray-800 space-y-1">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full min-h-[42px] px-3.5 rounded-lg text-sm text-gray-300 hover:bg-gray-800 hover:text-white flex items-center gap-2.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.dashboards.storefront}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="w-full min-h-[42px] px-3.5 rounded-lg text-sm text-red-400 hover:bg-gray-800 flex items-center gap-2.5"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.nav.signOut}</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white/90 dark:bg-[#171E2B]/85 backdrop-blur-[12px] border-b border-gray-200 dark:border-white/10 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open Navigation"
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg border border-gray-200 dark:border-white/10 text-[#111827] dark:text-[#F9FAFB]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-gray-500 dark:text-[#9CA3AF]">
              <span>{roleLabel}</span>
              <span className="mx-2 text-gray-300 dark:text-white/20">/</span>
              <span className="font-semibold text-[#111827] dark:text-[#F9FAFB]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="min-w-[36px] min-h-[36px] rounded-lg border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-700 dark:text-[#D6A756] hover:border-[#F97316]/50 flex items-center justify-center transition-colors"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <div className="inline-flex items-center rounded-lg bg-gray-100 dark:bg-white/5 dark:border dark:border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                  lang === 'en'
                    ? 'bg-white dark:bg-[#F97316] text-[#111827] dark:text-white shadow-xs'
                    : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('am')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                  lang === 'am'
                    ? 'bg-white dark:bg-[#F97316] text-[#111827] dark:text-white shadow-xs'
                    : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                አማ
              </button>
            </div>
            <span className="text-xs text-gray-500 dark:text-[#9CA3AF] hidden sm:inline">
              {t.common.previewModeNotice}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
};
