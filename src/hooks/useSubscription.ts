import { useSupabase } from "../context/SupabaseContext";

export function useSubscription() {
  const {
    user,
    upgradeSubscription,
    unlockFreeTest
  } = useSupabase();

  const role = (user && !user.isAnonymous) ? (user.role || "student") : "student";
  const subscriptionStatus = (user?.subscriptionStatus || "free").toLowerCase();
  const isAdminUser = Boolean(user && !user.isAnonymous && role === "admin");
  const hasActiveSubscription = subscriptionStatus === "active" || subscriptionStatus === "premium" || subscriptionStatus === "pro" || subscriptionStatus === "vip";
  const isPremium = isAdminUser || hasActiveSubscription;
  const freeMockUsed = Boolean(user?.unlocked_test_id && user.unlocked_test_id > 1);

  return {
    role,
    plan: subscriptionStatus,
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

