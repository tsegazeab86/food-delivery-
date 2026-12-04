import React, { useState } from 'react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Info,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { authApi, setAuthToken } from '../services/api';
import type { UserRole } from '../types/quickbite';

interface AuthSplitShellProps {
  mode: 'login' | 'register';
  children: React.ReactNode;
}

const AuthSplitShell: React.FC<AuthSplitShellProps> = ({ mode, children }) => {
  const { navigate } = useRouter();
  const { t } = useLanguage();
  const isLogin = mode === 'login';

  return (
    <div className="max-w-4xl mx-auto my-6 sm:my-10 bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-3xl overflow-hidden shadow-lg grid grid-cols-1 lg:grid-cols-12 items-stretch">
      <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-[540px] bg-[#111827] dark:bg-[#0D1117] text-white flex flex-col justify-between p-7 sm:p-8 overflow-hidden">
        <SafeImage
          src={
            isLogin
              ? '/src/assets/images/hero_ethiopian_feast_1796122420832.jpg'
              : '/src/assets/images/dish_doro_wat_1796122421023.jpg'
          }
          alt={isLogin ? 'Ethiopian Injera and Beyaynetu feast' : 'Freshly simmered Doro Wat clay pot'}
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#111827] via-[#111827]/75 to-[#111827]/45"
        />
        <div aria-hidden="true" className="qb-bg-orbs" />

        <div className="relative z-10">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="font-display text-2xl font-bold tracking-tight text-white"
          >
            Quick<span className="text-[#F97316]">Bite</span>
          </button>
        </div>

        <div className="relative z-10 space-y-4 pt-10">
          <p className="font-hand text-3xl text-[#F97316] leading-none">
            {isLogin ? t.auth.welcomeHand : t.auth.joinHand}
          </p>
          <h2
            className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white"
            style={{ textWrap: 'balance' }}
          >
            {isLogin ? t.auth.loginHeadline : t.auth.registerHeadline}
          </h2>
          <p className="text-xs sm:text-sm text-gray-200/90 leading-relaxed">
            {isLogin ? t.auth.loginDesc : t.auth.registerDesc}
          </p>

          <div className="pt-3 border-t border-white/15 flex items-center gap-4 text-xs text-gray-300">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#F97316]" />
              <span>{t.auth.jwtReady}</span>
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>{t.auth.etbPricing}</span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-7 p-6 sm:p-9 lg:p-10 flex flex-col justify-center">
        <div className="flex items-center p-1 bg-gray-100 dark:bg-[#0D1117] border border-transparent dark:border-white/10 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className={`flex-1 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
              isLogin
                ? 'bg-white dark:bg-[#F97316] text-[#111827] dark:text-white shadow-xs'
                : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            {t.auth.signInTab}
          </button>
          <button
            type="button"
            onClick={() => navigate('/register')}
            className={`flex-1 min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-all duration-200 ${
              !isLogin
                ? 'bg-white dark:bg-[#F97316] text-[#111827] dark:text-white shadow-xs'
                : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
            }`}
          >
            {t.auth.registerTab}
          </button>
        </div>

        {children}
      </div>
    </div>
  );
};

export const LoginPage: React.FC = () => {
  const { loginAsPreviewRole, showToast } = useApp();
  const { lang, t } = useLanguage();
  const { navigate } = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.includes('@')) {
      setError(lang === 'am' ? 'ትክክለኛ ኢሜይል አድራሻ ያስገቡ።' : 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError(
        lang === 'am'
          ? 'የይለፍ ቃል ቢያንስ 6 ፊደላት መሆን አለበት።'
          : 'Password must be at least 6 characters.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const apiRes = await authApi.login({ email: email.trim(), password });
      if (apiRes.ok && apiRes.data) {
        setAuthToken(apiRes.data.accessToken);
        loginAsPreviewRole(apiRes.data.user.role, apiRes.data.user, apiRes.data.accessToken);
        showToast(lang === 'am' ? 'በተሳካ ሁኔታ ገብተዋል' : 'Signed in');
        navigate('/');
        return;
      }
      setError(
        apiRes.error ||
          (lang === 'am'
            ? 'የገቡት ኢሜይል ወይም የይለፍ ቃል ትክክል አይደለም። ከታች ያሉትን ሚናዎች ይሞክሩ።'
            : 'Invalid credentials or account not registered yet. Register or use a role switcher below.'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const enterPreview = (role: UserRole, path: string) => {
    loginAsPreviewRole(role);
    navigate(path);
  };

  return (
    <AuthSplitShell mode="login">
      <div className="space-y-5">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.auth.signInTitle}
          </h1>
          <p className="text-sm text-gray-500 dark:text-[#9CA3AF] mt-1">{t.auth.signInSub}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              {t.auth.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="qb-input-glow w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-pw" className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                {t.auth.passwordLabel}
              </label>
              <button
                type="button"
                onClick={() => navigate('/forgot-password')}
                className="text-xs font-semibold text-[#F97316] hover:underline"
              >
                {t.auth.forgotPassword}
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-pw"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="qb-input-glow w-full min-h-[44px] pl-10 pr-11 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-gray-700 dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-orange-50 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/30 text-xs text-orange-900 dark:text-orange-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="qb-btn-shine qb-btn-gradient-slide qb-btn-3d-press qb-btn-arrow-slide w-full min-h-[46px] rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span>{submitting ? t.auth.signingIn : t.auth.signInTab}</span>
            <ArrowRight className="w-4 h-4 qb-arrow-icon" />
          </button>
        </form>

        <div className="pt-4 border-t border-gray-200 dark:border-white/10 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 dark:text-[#9CA3AF]">
              {t.auth.quickRoles}
            </span>
            <span className="font-hand text-base text-[#F97316]">{t.auth.tryPortal}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { role: 'customer', label: t.dashboards.customerRole, path: '/' },
                { role: 'owner', label: t.dashboards.ownerRole, path: '/dashboard/owner' },
                { role: 'rider', label: t.dashboards.riderRole, path: '/dashboard/rider' },
                { role: 'admin', label: t.dashboards.adminRole, path: '/dashboard/admin' },
              ] as const
            ).map((r) => (
              <button
                key={r.role}
                type="button"
                onClick={() => enterPreview(r.role, r.path)}
                className="min-h-[40px] px-3 rounded-xl border border-gray-200 dark:border-white/15 bg-white dark:bg-[#0D1117] text-xs font-semibold text-gray-700 dark:text-gray-200 hover:border-[#F97316] hover:text-[#111827] dark:hover:text-white hover:bg-orange-50/40 dark:hover:bg-orange-500/10 transition-colors"
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </AuthSplitShell>
  );
};

export const RegisterPage: React.FC = () => {
  const { loginAsPreviewRole, showToast } = useApp();
  const { lang, t } = useLanguage();
  const { navigate } = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (name.trim().length < 2) {
      setError(lang === 'am' ? 'ሙሉ ስም ያስፈልጋል።' : 'Full name is required.');
      return;
    }
    if (!email.includes('@')) {
      setError(lang === 'am' ? 'ትክክለኛ ኢሜይል ያስገቡ።' : 'Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError(
        lang === 'am'
          ? 'የይለፍ ቃል ቢያንስ 8 ፊደላት መሆን አለበት።'
          : 'Password must be at least 8 characters.',
      );
      return;
    }
    if (password !== confirmPw) {
      setError(lang === 'am' ? 'የይለፍ ቃሎቹ አይመሳሰሉም።' : 'Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const apiRes = await authApi.register({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        password,
      });

      if (apiRes.ok && apiRes.data) {
        setAuthToken(apiRes.data.accessToken);
        loginAsPreviewRole('customer', apiRes.data.user, apiRes.data.accessToken);
        showToast(lang === 'am' ? 'መለያዎ ተመዝግቧል' : 'Account registered');
        navigate('/');
        return;
      }

      if (!apiRes.requiresBackendIntegration) {
        setError(
          apiRes.error ||
            (lang === 'am' ? 'ምዝገባውን ማጠናቀቅ አልተቻለም።' : 'Could not complete registration.'),
        );
        return;
      }

      loginAsPreviewRole('customer', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      showToast(
        lang === 'am'
          ? 'የቅድመ እይታ ደንበኛ መለያ ተፈጥሯል'
          : 'Preview customer session created',
      );
      navigate('/');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthSplitShell mode="register">
      <div className="space-y-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.auth.createTitle}
          </h1>
          <p className="text-sm text-gray-500 dark:text-[#9CA3AF] mt-1">{t.auth.createSub}</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-name" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                {t.auth.fullName}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={lang === 'am' ? 'አበበ ከበደ' : 'Abebe Kebede'}
                  className="qb-input-glow w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                {t.auth.phone}
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+251 911 234 567"
                  className="qb-input-glow w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {t.auth.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="qb-input-glow w-full min-h-[42px] pl-10 pr-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-addr" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              {t.auth.address}
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-addr"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder={lang === 'am' ? 'ቦሌ / ፒያሳ / እንጅባራ ማዕከል' : 'Bole / Piazza / Injibara Center'}
                className="qb-input-glow w-full min-h-[42px] pl-10 pr-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="reg-pw" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                {t.auth.passwordMin}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-pw"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="qb-input-glow w-full min-h-[42px] pl-9 pr-9 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-700 dark:hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="reg-pw2" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                {t.auth.confirmPassword}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-pw2"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={confirmPw}
                  onChange={(e) => setConfirmPw(e.target.value)}
                  placeholder="••••••••"
                  className="qb-input-glow w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#0D1117] border border-gray-200 dark:border-white/10 flex items-start gap-2 text-xs text-gray-600 dark:text-[#9CA3AF]">
            <Info className="w-4 h-4 text-[#F97316] shrink-0 mt-0.5" />
            <span>{t.auth.securityNote}</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="qb-btn-shine qb-btn-gradient-slide qb-btn-3d-press qb-btn-arrow-slide w-full min-h-[46px] rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <span>{submitting ? t.auth.creating : t.auth.registerTab}</span>
            <ArrowRight className="w-4 h-4 qb-arrow-icon" />
          </button>
        </form>
      </div>
    </AuthSplitShell>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const { navigate } = useRouter();
  const { lang, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) return;
    await authApi.forgotPassword(email.trim());
    setSubmitted(true);
  };

  return (
    <div className="max-w-md mx-auto my-10 bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-3xl p-7 sm:p-9 shadow-lg space-y-5">
      <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center">
        <KeyRound className="w-6 h-6" />
      </div>

      <div>
        <p className="font-hand text-2xl text-[#F97316] leading-none">{t.auth.recoveryEyebrow}</p>
        <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
          {t.auth.resetTitle}
        </h1>
        <p className="text-sm text-gray-500 dark:text-[#9CA3AF] mt-1">{t.auth.resetSub}</p>
      </div>

      {submitted ? (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-sm text-emerald-900 dark:text-emerald-200 space-y-2.5">
          <p className="font-semibold">{t.auth.resetPreparedTitle}</p>
          <p className="text-xs leading-relaxed">
            {lang === 'am'
              ? `${email} ከተመዘገበ፣ የ Express ባክኤንድ (POST /api/auth/forgot-password) የዳግም ማስጀመሪያ ሊንክ ይልካል።`
              : `If ${email} is registered, the Express backend (POST /api/auth/forgot-password) will dispatch a time-limited reset token.`}
          </p>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="mt-2 min-h-[42px] px-4 rounded-xl bg-[#111827] dark:bg-[#F97316] text-white text-xs font-semibold"
          >
            {t.auth.returnToLogin}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="fp-email" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
              {t.auth.emailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 dark:text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="fp-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="qb-input-glow w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="qb-btn-shine qb-btn-gradient-slide qb-btn-3d-press w-full min-h-[46px] rounded-xl text-white text-sm font-semibold"
          >
            {t.auth.sendReset}
          </button>

          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full text-xs font-medium text-gray-500 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white"
          >
            {t.auth.backToLogin}
          </button>
        </form>
      )}
    </div>
  );
};
