export type AllowedPlanId =
  | "practice_1_month_699"
  | "complete_1_month_999"
  | "complete_3_months_2199";

export interface BillingPlanConfig {
  id: AllowedPlanId;
  name: string;
  amount: number;
  durationDays: number;
}

export const BILLING_PLANS: Record<AllowedPlanId, BillingPlanConfig> = {
  practice_1_month_699: {
    id: "practice_1_month_699",
    name: "1 Month Practice Pass",
    amount: 699,
    durationDays: 30,
  },
  complete_1_month_999: {
    id: "complete_1_month_999",
    name: "1 Month Complete + Course",
    amount: 999,
    durationDays: 30,
  },
  complete_3_months_2199: {
    id: "complete_3_months_2199",
    name: "3 Months Complete Scholar",
    amount: 2199,
    durationDays: 90,
  },
};

export function getBillingPlan(planId: unknown): BillingPlanConfig | null {
  if (typeof planId !== "string") return null;
  const trimmed = planId.trim() as AllowedPlanId;
  return Object.prototype.hasOwnProperty.call(BILLING_PLANS, trimmed)
    ? BILLING_PLANS[trimmed]
    : null;
}

export interface ProfileEntitlementInput {
  role?: string | null;
  plan?: string | null;
  subscription_status?: string | null;
  subscription_start?: string | null;
  subscription_end?: string | null;
  unlocked_test_id?: number | null;
}

export type CanonicalSubscriptionStatus =
  | "free"
  | "pending"
  | "active"
  | "expired"
  | "cancelled"
  | "rejected";

export interface EvaluatedEntitlement {
  role: "admin" | "student";
  isAdmin: boolean;
  hasActiveSubscription: boolean;
  isExpired: boolean;
  isPremium: boolean;
  plan: string;
  status: CanonicalSubscriptionStatus;
  startDate: string | null;
  endDate: string | null;
  unlockedTestIds: number[];
}

export function evaluateProfileEntitlement(
  profile?: ProfileEntitlementInput | null,
  nowMs: number = Date.now()
): EvaluatedEntitlement {
  const roleLower = (profile?.role || "").trim().toLowerCase();
  const isAdmin = roleLower === "admin";
  const role: "admin" | "student" = isAdmin ? "admin" : "student";

  const rawPlan = (profile?.plan || "Free").trim() || "Free";
  const planLower = rawPlan.toLowerCase();
  const rawStatus = (profile?.subscription_status || "free").trim().toLowerCase();

  const startDate = profile?.subscription_start || null;
  const endDate = profile?.subscription_end || null;
  const expiryMs = endDate ? new Date(endDate).getTime() : NaN;
  const hasInvalidEnd = Boolean(endDate && Number.isNaN(expiryMs));
  const isExpired = Boolean(endDate && !Number.isNaN(expiryMs) && expiryMs <= nowMs);

  const isPaidPlan = planLower !== "" && planLower !== "free";
  const hasActiveSubscription =
    isPaidPlan && rawStatus === "active" && !hasInvalidEnd && !isExpired;

  let status: CanonicalSubscriptionStatus = "free";
  if (hasActiveSubscription) {
    status = "active";
  } else if (rawStatus === "expired" || (rawStatus === "active" && isPaidPlan && (isExpired || hasInvalidEnd))) {
    status = "expired";
  } else if (rawStatus === "pending") {
    status = "pending";
  } else if (rawStatus === "cancelled") {
    status = "cancelled";
  } else if (rawStatus === "rejected") {
    status = "rejected";
  } else {
    status = "free";
  }

  const isPremium = isAdmin || hasActiveSubscription;

  let unlockedTestIds: number[];
  if (isPremium) {
    unlockedTestIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  } else if (isExpired || status === "expired") {
    // Expired subscriptions must not retain unlocked_test_id=10 access
    unlockedTestIds = [1];
  } else {
    const customUnlocked = profile?.unlocked_test_id ? Number(profile.unlocked_test_id) : 1;
    // Never treat unlocked_test_id=10 on an inactive/free profile as granting all 10 tests
    if (!Number.isNaN(customUnlocked) && customUnlocked >= 2 && customUnlocked <= 9) {
      unlockedTestIds = [1, customUnlocked];
    } else {
      unlockedTestIds = [1];
    }
  }

  return {
    role,
    isAdmin,
    hasActiveSubscription,
    isExpired: status === "expired",
    isPremium,
    plan: hasActiveSubscription ? rawPlan : "Free",
    status,
    startDate,
    endDate,
    unlockedTestIds,
  };
}

export function canAccessTestNumber(
  entitlement: EvaluatedEntitlement,
  testNum: number
): boolean {
  if (testNum === 1) return true;
  if (entitlement.isPremium) return true;
  if (entitlement.isExpired) return false;
  return entitlement.unlockedTestIds.includes(testNum);
}
