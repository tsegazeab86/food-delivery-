import type { Language, LoyaltyTier } from '../types/quickbite';

/** 1 loyalty point earned per 10 ETB of net food subtotal */
export const LOYALTY_EARN_ETB_STEP = 10;

/** 1 loyalty point redeems for 0.50 ETB (2 points = 1 ETB) */
export const LOYALTY_ETB_PER_POINT = 0.5;

export const LOYALTY_TIERS: {
  tier: LoyaltyTier;
  minPoints: number;
  nextTier?: LoyaltyTier;
  nextThreshold?: number;
}[] = [
  { tier: 'Bronze', minPoints: 0, nextTier: 'Silver', nextThreshold: 250 },
  { tier: 'Silver', minPoints: 250, nextTier: 'Gold', nextThreshold: 600 },
  { tier: 'Gold', minPoints: 600 },
];

export function calculatePointsEarned(netFoodSubtotal: number): number {
  if (netFoodSubtotal <= 0) return 0;
  return Math.floor(netFoodSubtotal / LOYALTY_EARN_ETB_STEP);
}

export function calculateLoyaltyDiscountETB(points: number): number {
  if (points <= 0) return 0;
  return Math.floor(points * LOYALTY_ETB_PER_POINT * 100) / 100;
}

export function getMaxRedeemablePoints(
  availableBalance: number,
  remainingFoodSubtotal: number,
): number {
  if (availableBalance < 2 || remainingFoodSubtotal <= 0) return 0;
  const maxBySubtotal = Math.floor(remainingFoodSubtotal / LOYALTY_ETB_PER_POINT);
  const capped = Math.min(availableBalance, maxBySubtotal);
  // Snap down to even points so every redemption yields whole ETB amounts
  return Math.floor(capped / 2) * 2;
}

export function getLoyaltyTierInfo(lifetimeEarnedPoints: number) {
  let current = LOYALTY_TIERS[0];
  for (const t of LOYALTY_TIERS) {
    if (lifetimeEarnedPoints >= t.minPoints) {
      current = t;
    }
  }

  const nextThreshold = current.nextThreshold ?? current.minPoints;
  const pointsToNext = current.nextThreshold
    ? Math.max(0, current.nextThreshold - lifetimeEarnedPoints)
    : 0;

  let progressPct = 100;
  if (current.nextThreshold) {
    const span = current.nextThreshold - current.minPoints;
    const gained = Math.max(0, lifetimeEarnedPoints - current.minPoints);
    progressPct = Math.min(100, Math.round((gained / span) * 100));
  }

  return {
    tier: current.tier,
    minPoints: current.minPoints,
    nextTier: current.nextTier,
    nextThreshold,
    pointsToNext,
    progressPct,
  };
}

export function localizeLoyaltyTier(tier: LoyaltyTier, lang: Language): string {
  if (lang === 'en') return tier;
  const map: Record<LoyaltyTier, string> = {
    Bronze: 'ነሐስ',
    Silver: 'ብር',
    Gold: 'ወርቅ',
  };
  return map[tier] || tier;
}
