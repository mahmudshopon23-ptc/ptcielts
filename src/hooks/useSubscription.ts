import { useSupabase } from "../context/SupabaseContext";

export function useSubscription() {
  const {
    user,
    upgradeSubscription,
    unlockFreeTest
  } = useSupabase();

  const role = user?.role || "student";
  const subscriptionStatus = (user?.subscriptionStatus || "free").toLowerCase();
  const hasActiveSubscription = subscriptionStatus === "active";
  const isPremium = role === "admin" || hasActiveSubscription;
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

