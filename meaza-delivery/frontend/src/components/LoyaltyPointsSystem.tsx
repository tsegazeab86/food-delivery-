import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Award, ChevronDown, ChevronUp, Gift, RotateCcw, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';
import { loyaltyApi } from '../services/api';
import { formatETB } from '../utils/currency';
import {
  calculateLoyaltyDiscountETB,
  getLoyaltyTierInfo,
  localizeLoyaltyTier,
} from '../utils/loyalty';

interface LoyaltyPointsSystemProps {
  variant?: 'tracker' | 'checkout';
  compact?: boolean;
}

export const LoyaltyPointsSystem: React.FC<LoyaltyPointsSystemProps> = ({
  variant = 'tracker',
  compact = false,
}) => {
  const {
    loyaltyTransactions,
    loyaltyPointsBalance,
    loyaltyLifetimeEarned,
    redeemedPoints,
    maxRedeemablePoints,
    cartLoyaltyDiscount,
    estimatedPointsEarned,
    cartSubtotal,
    applyLoyaltyPoints,
    clearLoyaltyPoints,
  } = useApp();
  const { lang, t } = useLanguage();
  const { navigate } = useRouter();

  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'earned' | 'redeemed'>('all');
  const [ledgerExpanded, setLedgerExpanded] = useState(!compact);

  const tierInfo = useMemo(
    () => getLoyaltyTierInfo(loyaltyLifetimeEarned),
    [loyaltyLifetimeEarned],
  );

  const availableEtbValue = useMemo(
    () => calculateLoyaltyDiscountETB(loyaltyPointsBalance),
    [loyaltyPointsBalance],
  );

  const filteredTransactions = useMemo(() => {
    if (ledgerFilter === 'all') return loyaltyTransactions;
    return loyaltyTransactions.filter((tx) => tx.type === ledgerFilter);
  }, [loyaltyTransactions, ledgerFilter]);

  if (variant === 'checkout') {
    const presetCandidates = [50, 100, 200].filter((pts) => pts < maxRedeemablePoints);

    const handleSelectPoints = (pts: number) => {
      applyLoyaltyPoints(pts);
      void loyaltyApi.validateRedemption(pts, cartSubtotal);
    };

    return (
      <section className="bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center shrink-0">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
                {t.loyalty.checkoutTitle}
              </h2>
              <p className="text-xs text-gray-500 dark:text-[#9CA3AF] mt-0.5">
                {t.loyalty.checkoutSub}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-[#9CA3AF]">
              {t.loyalty.availableShort}
            </div>
            <div className="font-mono text-sm font-bold text-[#111827] dark:text-[#F9FAFB] tabular-nums">
              {loyaltyPointsBalance} {t.loyalty.ptsUnit}{' '}
              <span className="text-gray-500 dark:text-[#9CA3AF] font-normal">
                ({formatETB(availableEtbValue)})
              </span>
            </div>
          </div>
        </div>

        {maxRedeemablePoints < 2 ? (
          <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#0D1117] border border-gray-200 dark:border-white/10 text-xs text-gray-600 dark:text-[#9CA3AF]">
            {t.loyalty.insufficientPoints}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={clearLoyaltyPoints}
                className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  redeemedPoints === 0
                    ? 'bg-[#111827] dark:bg-[#F97316] text-white border-[#111827] dark:border-[#F97316]'
                    : 'bg-gray-50 dark:bg-[#0D1117] text-gray-700 dark:text-gray-300 border-gray-200 dark:border-white/10 hover:border-[#F97316]'
                }`}
              >
                {t.loyalty.noDiscount}
              </button>

              {presetCandidates.map((pts) => {
                const active = redeemedPoints === pts;
                const etbOff = calculateLoyaltyDiscountETB(pts);
                return (
                  <button
                    key={pts}
                    type="button"
                    onClick={() => handleSelectPoints(pts)}
                    className={`qb-btn-3d-press min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors font-mono tabular-nums ${
                      active
                        ? 'bg-[#F97316] text-white border-[#F97316]'
                        : 'bg-gray-50 dark:bg-[#0D1117] text-[#111827] dark:text-[#F9FAFB] border-gray-200 dark:border-white/10 hover:border-[#F97316]'
                    }`}
                  >
                    {pts} {t.loyalty.ptsUnit} (-{formatETB(etbOff)})
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleSelectPoints(maxRedeemablePoints)}
                className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold whitespace-nowrap shrink-0 transition-colors font-mono tabular-nums ${
                  redeemedPoints === maxRedeemablePoints
                    ? 'bg-[#F97316] text-white border-[#F97316]'
                    : 'bg-gray-50 dark:bg-[#0D1117] text-[#111827] dark:text-[#F9FAFB] border-gray-200 dark:border-white/10 hover:border-[#F97316]'
                }`}
              >
                {t.loyalty.maxRedeem}: {maxRedeemablePoints} {t.loyalty.ptsUnit} (-
                {formatETB(calculateLoyaltyDiscountETB(maxRedeemablePoints))})
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-[#0D1117] border border-gray-200/90 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <label htmlFor="loyalty-range" className="font-semibold text-gray-700 dark:text-gray-300">
                  {t.loyalty.customPointsLabel}
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-[#111827] dark:text-[#FFF7ED] tabular-nums">
                    {redeemedPoints} {t.loyalty.ptsUnit} → -{formatETB(cartLoyaltyDiscount)}
                  </span>
                  {redeemedPoints > 0 && (
                    <button
                      type="button"
                      onClick={clearLoyaltyPoints}
                      aria-label={t.loyalty.clearPoints}
                      className="text-gray-500 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white p-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <input
                id="loyalty-range"
                type="range"
                min={0}
                max={maxRedeemablePoints}
                step={2}
                value={redeemedPoints}
                onChange={(e) => handleSelectPoints(Number(e.target.value))}
                className="w-full accent-[#F97316] cursor-pointer"
              />
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-gray-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-gray-500 dark:text-[#9CA3AF]">
            {t.loyalty.earnRateLabel} · {t.loyalty.redeemRateLabel}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#111827] dark:text-[#F9FAFB]">
            <Sparkles className="w-3.5 h-3.5 text-[#F97316]" />
            <span>{t.loyalty.pointsEarnedPreview}:</span>
            <span className="font-mono font-bold text-[#F97316] tabular-nums">
              +{estimatedPointsEarned} {t.loyalty.ptsUnit}
            </span>
          </span>
        </div>
      </section>
    );
  }

  // Variant === 'tracker' (Profile, Orders summary & ledger)
  const visibleTransactions = ledgerExpanded
    ? filteredTransactions
    : filteredTransactions.slice(0, 3);

  return (
    <section className="bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs">
      {/* Contrast summary card with Conic Border + Ambient Orbs + Glass Badge */}
      <div className="qb-card-conic-border rounded-2xl p-[1.5px]">
        <div className="qb-card-sheen relative rounded-[15px] bg-[#111827] dark:bg-[#0D1117] text-white p-5 sm:p-6 space-y-4 overflow-hidden">
          <div className="qb-bg-orbs" aria-hidden="true" />
          <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-hand text-xl text-[#F97316] leading-none">{t.loyalty.eyebrow}</p>
              <h2 className="font-display text-xl sm:text-2xl font-bold mt-1">{t.loyalty.title}</h2>
              <p className="text-xs text-gray-300 mt-1 max-w-xl">{t.loyalty.subtitle}</p>
            </div>

            <div className="qb-glass-panel px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs font-semibold text-orange-300 shrink-0">
              <Award className="w-4 h-4 text-[#F97316]" />
              <span>
                {t.loyalty.tierLabel}: {localizeLoyaltyTier(tierInfo.tier, lang)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/10 relative z-10">
            <div>
              <div className="text-[11px] uppercase tracking-wide text-gray-400">
                {t.loyalty.availablePoints}
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums mt-0.5">
                {loyaltyPointsBalance}{' '}
                <span className="text-sm font-medium text-[#F97316]">{t.loyalty.ptsUnit}</span>
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-wide text-gray-400">
                {t.loyalty.redeemValueLabel}
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums mt-0.5">
                {formatETB(availableEtbValue)}
              </div>
            </div>

            <div>
              <div className="text-[11px] uppercase tracking-wide text-gray-400">
                {t.loyalty.lifetimeEarned}
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-bold text-gray-200 tabular-nums mt-0.5">
                {loyaltyLifetimeEarned}{' '}
                <span className="text-sm font-medium text-gray-400">{t.loyalty.ptsUnit}</span>
              </div>
            </div>
          </div>

          {/* Tier progression bar */}
          <div className="space-y-2 pt-1 relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-300">
              <span>
                {tierInfo.nextTier ? (
                  <>
                    <span className="font-mono font-bold text-white tabular-nums">
                      {tierInfo.pointsToNext}
                    </span>{' '}
                    {t.loyalty.nextTierHint}{' '}
                    <span className="font-semibold text-[#F97316]">
                      {localizeLoyaltyTier(tierInfo.nextTier, lang)}
                    </span>
                  </>
                ) : (
                  t.loyalty.topTierHint
                )}
              </span>
              <span className="font-mono tabular-nums text-gray-400">
                {t.loyalty.earnRateLabel} · {t.loyalty.redeemRateLabel}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="qb-progress-striped h-full rounded-full origin-left transition-transform duration-300"
                style={{ transform: `scaleX(${tierInfo.progressPct / 100})` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Points Earned & Redeemed Per Order Ledger */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.loyalty.ledgerTitle}
          </h3>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center bg-gray-100 dark:bg-[#0D1117] border border-transparent dark:border-white/10 p-1 rounded-xl">
              {(
                [
                  { id: 'all', label: t.common.all },
                  { id: 'earned', label: t.loyalty.earnedLabel },
                  { id: 'redeemed', label: t.loyalty.redeemedLabel },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setLedgerFilter(tab.id)}
                  className={`min-h-[30px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                    ledgerFilter === tab.id
                      ? 'bg-[#F97316] text-white shadow-xs'
                      : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {compact && filteredTransactions.length > 3 && (
              <button
                type="button"
                onClick={() => setLedgerExpanded((v) => !v)}
                className="min-h-[34px] px-2.5 rounded-lg border border-gray-200 dark:border-white/15 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/5 inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>{ledgerExpanded ? t.common.back : t.loyalty.viewFullLedger}</span>
                {ledgerExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            )}
          </div>
        </div>

        {visibleTransactions.length === 0 ? (
          <div className="p-5 rounded-xl border border-gray-200 dark:border-white/10 text-center text-xs text-gray-500 dark:text-[#9CA3AF]">
            {t.loyalty.ledgerEmpty}
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-white/10 border border-gray-200/80 dark:border-white/10 rounded-xl overflow-hidden">
            {visibleTransactions.map((tx) => {
              const isEarned = tx.type === 'earned';
              return (
                <div
                  key={tx.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 bg-white dark:bg-[#0D1117]/60 hover:bg-gray-50/70 dark:hover:bg-white/[0.03] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                        isEarned
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                          : 'bg-orange-50 dark:bg-orange-500/15 text-[#F97316]'
                      }`}
                    >
                      {isEarned ? (
                        <ArrowUpRight className="w-4 h-4" />
                      ) : (
                        <ArrowDownLeft className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#111827] dark:text-[#F9FAFB] truncate">
                        {lang === 'am' ? tx.descriptionAm : tx.descriptionEn}
                      </div>
                      <div className="text-[11px] font-mono text-gray-500 dark:text-[#9CA3AF] truncate">
                        {tx.orderNumber ? `${tx.orderNumber} · ` : ''}
                        {new Date(tx.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`font-mono text-sm font-bold tabular-nums ${
                        isEarned ? 'text-emerald-700 dark:text-emerald-400' : 'text-[#F97316]'
                      }`}
                    >
                      {isEarned ? '+' : '-'}
                      {tx.points} {t.loyalty.ptsUnit}
                    </div>
                    {tx.etbValue !== undefined && tx.etbValue > 0 && (
                      <div className="font-mono text-[11px] text-gray-500 dark:text-[#9CA3AF] tabular-nums">
                        {isEarned ? '≈ ' : '-'}
                        {formatETB(tx.etbValue)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {compact && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => navigate('/profile')}
              className="text-xs font-semibold text-[#F97316] hover:text-[#EA580C]"
            >
              {t.loyalty.viewFullLedger} →
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
