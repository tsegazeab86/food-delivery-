import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { CheckCircle2, ShoppingBag } from 'lucide-react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AppProvider, useApp } from './context/AppContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { ThemeProvider } from './context/ThemeContext';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/AuthPages';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { DealsPage } from './pages/DealsPage';
import { HomePage } from './pages/HomePage';
import { OrdersPage } from './pages/OrdersPage';
import { OwnerDashboardPage } from './pages/OwnerDashboardPage';
import { PartnerPage } from './pages/PartnerPage';
import { ProfilePage } from './pages/ProfilePage';
import { RestaurantDetailPage } from './pages/RestaurantDetailPage';
import { RestaurantsPage } from './pages/RestaurantsPage';
import { RiderDashboardPage } from './pages/RiderDashboardPage';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('QuickBite UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white dark:bg-[#0D1117] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-[#171E2B] border border-gray-200 dark:border-white/10 rounded-xl p-8 text-center space-y-4">
            <h1 className="text-xl font-bold text-[#111827] dark:text-[#F9FAFB]">
              ችግር ተፈጥሯል · Something went wrong
            </h1>
            <p className="text-sm text-gray-600 dark:text-[#9CA3AF]">{this.state.errorMessage}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMessage: '' })}
              className="min-h-[42px] px-5 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-sm font-semibold transition-colors"
            >
              እንደገና ሞክር · Reload View
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const AppShell: React.FC = () => {
  const { path, navigate } = useRouter();
  const { toast, cartCount } = useApp();
  const { t } = useLanguage();

  const renderRoute = () => {
    if (path === '/dashboard/owner') return <OwnerDashboardPage />;
    if (path === '/dashboard/rider') return <RiderDashboardPage />;
    if (path === '/dashboard/admin') return <AdminDashboardPage />;

    if (path === '/') return <HomePage />;
    if (path === '/about') return <AboutPage />;
    if (path === '/deals') return <DealsPage />;
    if (path === '/contact') return <ContactPage />;
    if (path === '/partner') return <PartnerPage />;
    if (path === '/restaurants') return <RestaurantsPage />;
    if (path.startsWith('/restaurants/')) {
      const id = decodeURIComponent(path.replace('/restaurants/', '').split('/')[0] || '');
      return <RestaurantDetailPage restaurantId={id} />;
    }
    if (path === '/cart') return <CartPage />;
    if (path === '/checkout') return <CheckoutPage />;
    if (path === '/orders') return <OrdersPage />;
    if (path === '/profile') return <ProfilePage />;
    if (path === '/login') return <LoginPage />;
    if (path === '/register') return <RegisterPage />;
    if (path === '/forgot-password') return <ForgotPasswordPage />;

    return <HomePage />;
  };

  const isDashboard = path.startsWith('/dashboard/');

  return (
    <div className="min-h-screen bg-white dark:bg-[#0D1117] text-[#111827] dark:text-[#F9FAFB] flex flex-col transition-colors duration-200">
      {!isDashboard && <Navbar />}

      <div
        key={path}
        className={
          isDashboard
            ? 'flex-1 animate-page-enter'
            : 'flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-page-enter'
        }
      >
        {renderRoute()}
      </div>

      {!isDashboard && <Footer />}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-enter fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-[#111827] dark:bg-[#171E2B] text-white text-xs sm:text-sm font-medium shadow-2xl border border-gray-800 dark:border-white/15 max-w-sm flex items-center gap-3"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F97316] shrink-0" />
          <span className="flex-1 leading-snug">{toast}</span>
          {cartCount > 0 && path !== '/cart' && path !== '/checkout' && (
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="px-2.5 py-1 rounded-lg bg-[#F97316] hover:bg-[#EA580C] text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 transition-colors"
            >
              <ShoppingBag className="w-3 h-3" />
              <span>{t.nav.cart}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <LanguageProvider>
          <RouterProvider>
            <AppProvider>
              <AppShell />
            </AppProvider>
          </RouterProvider>
        </LanguageProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  );
}
