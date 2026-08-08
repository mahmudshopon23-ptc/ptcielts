import { useSupabase } from "../context/SupabaseContext";

export function useSubscription() {
  const {
    user,
    upgradeSubscription,
    unlockFreeTest
  } = useSupabase();

  const plan = user?.subscriptionStatus || "free";
  const isPremium = Boolean(plan && plan.toLowerCase() !== "free" && plan.toLowerCase() !== "none");
  const freeMockUsed = user?.unlocked_test_id === 999;

  return {
    plan,
    isPremium,
    freeMockUsed,
    upgradeSubscription,
    unlockFreeTest,
    canAccessPremium: isPremium,
    isFreeTrialAvailable: !freeMockUsed
  };
}
