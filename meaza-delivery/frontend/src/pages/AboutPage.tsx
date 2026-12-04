import React from 'react';
import { ArrowRight, Bike, ChefHat, ShieldCheck, ShoppingBag } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';

export const AboutPage: React.FC = () => {
  const { navigate } = useRouter();
  const { restaurants, categories, loginAsPreviewRole } = useApp();
  const { t } = useLanguage();

  const pillars = [
    {
      num: '01.',
      title: t.about.pillar1Title,
      description: t.about.pillar1Desc,
      icon: ShoppingBag,
      actionLabel: t.about.pillar1Action,
      onAction: () => navigate('/restaurants'),
    },
    {
      num: '02.',
      title: t.about.pillar2Title,
      description: t.about.pillar2Desc,
      icon: ChefHat,
      actionLabel: t.about.pillar2Action,
      onAction: () => {
        loginAsPreviewRole('owner');
        navigate('/dashboard/owner');
      },
    },
    {
      num: '03.',
      title: t.about.pillar3Title,
      description: t.about.pillar3Desc,
      icon: Bike,
      actionLabel: t.about.pillar3Action,
      onAction: () => {
        loginAsPreviewRole('rider');
        navigate('/dashboard/rider');
      },
    },
    {
      num: '04.',
      title: t.about.pillar4Title,
      description: t.about.pillar4Desc,
      icon: ShieldCheck,
      actionLabel: t.about.pillar4Action,
      onAction: () => {
        loginAsPreviewRole('admin');
        navigate('/dashboard/admin');
      },
    },
  ];

  return (
    <div className="space-y-14">
      {/* Editorial Hero Split */}
      <div className="qb-ambient-glow">
        <section className="qb-hero-mesh bg-gray-50/90 dark:bg-[#171E2B]/95 border border-gray-200/90 dark:border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xs">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center qb-hero-stagger">
            <p className="font-hand text-2xl sm:text-[26px] font-semibold text-[#F97316] leading-none">
              {t.about.eyebrow}
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#111827] dark:text-[#F9FAFB] mt-2.5 leading-[1.1] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {t.about.title}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-[#9CA3AF] mt-4 leading-relaxed max-w-lg">
              {t.about.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/restaurants')}
                className="qb-btn-shine qb-btn-gradient-slide qb-btn-arrow-slide min-h-[46px] px-6 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <span>{t.about.exploreRestaurants}</span>
                <ArrowRight className="w-4 h-4 qb-arrow-icon" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/partner')}
                className="min-h-[46px] px-6 rounded-xl bg-white dark:bg-[#0D1117] border border-gray-200 dark:border-white/15 hover:border-gray-300 dark:hover:border-[#F97316] text-[#111827] dark:text-[#F9FAFB] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                {t.about.partnerWithUs}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-[400px] bg-gray-100 dark:bg-[#0D1117]">
            <SafeImage
              src="/src/assets/images/dish_ethiopian_coffee_1796123023566.jpg"
              alt="Freshly brewed coffee and hospitality on QuickBite"
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <p className="font-hand text-2xl text-orange-300 leading-none">{t.about.imageTag}</p>
              <p className="text-xs text-white/85 mt-1">{t.about.imageSub}</p>
            </div>
          </div>
        </section>
      </div>

      {/* Platform Key Figures */}
      <section className="qb-stagger grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="qb-card-stack bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-5 shadow-xs">
          <div className="text-xs font-medium text-gray-500 dark:text-[#9CA3AF]">
            {t.about.statKitchens}
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] font-mono tabular-nums mt-1.5">
            {restaurants.length}
          </div>
          <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-1">
            {t.about.statKitchensSub}
          </div>
        </div>

        <div className="qb-card-stack bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-5 shadow-xs">
          <div className="text-xs font-medium text-gray-500 dark:text-[#9CA3AF]">
            {t.about.statCategories}
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] font-mono tabular-nums mt-1.5">
            {categories.length}
          </div>
          <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-1">
            {t.about.statCategoriesSub}
          </div>
        </div>

        <div className="qb-card-stack bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-5 shadow-xs">
          <div className="text-xs font-medium text-gray-500 dark:text-[#9CA3AF]">
            {t.about.statStages}
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] font-mono tabular-nums mt-1.5">
            7
          </div>
          <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-1">
            {t.about.statStagesSub}
          </div>
        </div>

        <div className="qb-card-stack bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-5 shadow-xs">
          <div className="text-xs font-medium text-gray-500 dark:text-[#9CA3AF]">
            {t.about.statCurrency}
          </div>
          <div className="font-display text-2xl sm:text-3xl font-bold text-[#F97316] font-mono tabular-nums mt-1.5">
            ETB
          </div>
          <div className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-1">
            {t.about.statCurrencySub}
          </div>
        </div>
      </section>

      {/* Four Roles, One Connected Workflow */}
      <section className="space-y-6">
        <div>
          <p className="font-hand text-xl text-[#F97316] leading-none">{t.about.howEyebrow}</p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
            {t.about.howTitle}
          </h2>
        </div>

        <div className="qb-stagger grid grid-cols-1 md:grid-cols-2 gap-5">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.num}
                className="qb-card-lift bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 flex flex-col justify-between gap-5 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-[#F97316]">
                      {pillar.num}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#111827] dark:text-[#F9FAFB]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-[#9CA3AF] leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={pillar.onAction}
                    className="qb-btn-arrow-slide text-xs font-semibold text-[#111827] dark:text-[#FFF7ED] hover:text-[#F97316] inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>{pillar.actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 qb-arrow-icon" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Architecture Readiness Banner */}
      <div className="qb-ambient-glow">
        <section className="qb-card-sheen qb-cta-gradient-glow relative bg-[#111827] dark:bg-[#171E2B] border border-white/10 text-white rounded-3xl p-7 sm:p-11 overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div
            aria-hidden="true"
            className="qb-tibeb-bar absolute top-0 left-0 right-0 h-[3px]"
          />
          <div aria-hidden="true" className="qb-bg-orbs" />
          <div className="relative z-10 max-w-xl">
            <p className="font-hand text-2xl text-[#F97316] leading-none">{t.about.engEyebrow}</p>
            <h2
              className="font-display text-2xl sm:text-3xl font-bold mt-2 leading-tight text-[#FFF7ED]"
              style={{ textWrap: 'balance' }}
            >
              {t.about.engTitle}
            </h2>
            <p className="text-sm text-gray-300 dark:text-[#9CA3AF] mt-3 leading-relaxed">
              {t.about.engDesc}
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="qb-btn-shine qb-btn-gradient-slide qb-cta-gradient-glow min-h-[46px] px-6 rounded-xl border border-[#F97316]/40 text-white text-sm font-semibold whitespace-nowrap"
            >
              {t.about.signInPreview}
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="qb-btn-morph-pill qb-cta-gradient-glow min-h-[46px] px-6 rounded-xl bg-white/10 border border-white/20 hover:bg-white hover:text-[#111827] text-white text-sm font-semibold whitespace-nowrap"
            >
              {t.about.contactSupport}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
