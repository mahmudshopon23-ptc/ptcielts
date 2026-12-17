import { useSupabase } from "../context/SupabaseContext";
import { evaluateProfileEntitlement } from "../lib/billing";

export function useSubscription() {
  const {
    user,
    profile,
    upgradeSubscription,
    unlockFreeTest
  } = useSupabase();

  const isRealUser = Boolean(user && !user.isAnonymous);
  const entitlement = isRealUser ? evaluateProfileEntitlement(profile) : null;
  const role = isRealUser ? (entitlement?.role || user?.role || "student") : "student";
  const subscriptionStatus = isRealUser ? (entitlement?.status || "free") : "free";
  const isAdminUser = Boolean(isRealUser && role === "admin");
  const hasActiveSubscription = Boolean(isRealUser && entitlement?.hasActiveSubscription);
  const isPremium = isAdminUser || hasActiveSubscription;
  const freeMockUsed = Boolean(profile?.free_mock_used);

  return {
    role,
    plan: hasActiveSubscription ? (entitlement?.plan || "Free") : "Free",
    subscriptionStatus,
    hasActiveSubscription,
    isPremium,
    freeMockUsed,
    upgradeSubscription,
    unlockFreeTest,
    canAccessPremium: isPremium,
    isFreeTrialAvailable: !freeMockUsed
  };
}
