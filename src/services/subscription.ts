import { supabase } from "../lib/supabase";
import {
  CanonicalSubscriptionStatus,
  evaluateProfileEntitlement,
  ProfileEntitlementInput,
} from "../lib/billing";

export interface SupabaseSubscription {
  id: string;
  user_id: string;
  plan: string;
  status: string;
  start_date: string;
  end_date: string;
}

export interface UserSubscription {
  id?: string;
  userId: string;
  plan: string;
  status: CanonicalSubscriptionStatus;
  startDate?: string | null;
  endDate?: string | null;
  expiresAt?: string | null;
  isActive: boolean;
}

export interface SupabasePayment {
  id: string;
  user_id: string;
  amount: number;
  payment_method: string;
  transaction_id: string;
  status: string;
  created_at: string;
}

export interface UserEntitlements {
  userId: string;
  role: "admin" | "student";
  isPremium: boolean;
  unlockedTestIds: number[];
  subscriptionStatus: CanonicalSubscriptionStatus;
  plan: string;
  subscriptionEnd?: string | null;
}

function emptyUserSubscription(userId: string): UserSubscription {
  return {
    userId,
    plan: "Free",
    status: "free",
    startDate: null,
    endDate: null,
    expiresAt: null,
    isActive: false,
  };
}

export function buildUserSubscriptionFromProfile(
  userId: string,
  profile?: ProfileEntitlementInput | null,
  nowMs: number = Date.now()
): UserSubscription {
  if (!userId || !profile) {
    return emptyUserSubscription(userId);
  }

  const entitlement = evaluateProfileEntitlement(profile, nowMs);
  return {
    userId,
    plan: entitlement.plan,
    status: entitlement.status,
    startDate: entitlement.startDate,
    endDate: entitlement.endDate,
    expiresAt: entitlement.endDate,
    isActive: entitlement.hasActiveSubscription,
  };
}

export function buildUserEntitlementsFromProfile(
  userId: string,
  profile?: ProfileEntitlementInput | null,
  nowMs: number = Date.now()
): UserEntitlements {
  if (!userId || !profile) {
    return {
      userId,
      role: "student",
      isPremium: false,
      unlockedTestIds: [1],
      subscriptionStatus: "free",
      plan: "Free",
      subscriptionEnd: null,
    };
  }

  const entitlement = evaluateProfileEntitlement(profile, nowMs);
  return {
    userId,
    role: entitlement.role,
    isPremium: entitlement.isPremium,
    unlockedTestIds: entitlement.unlockedTestIds,
    subscriptionStatus: entitlement.status,
    plan: entitlement.plan,
    subscriptionEnd: entitlement.endDate,
  };
}

export const subscriptionService = {
  /**
   * Canonical subscription lookup reading strictly from public.profiles.
   * Access is active only when plan != 'Free', subscription_status == 'active',
   * and subscription_end is either null or in the future.
   */
  async getUserSubscription(userId: string): Promise<UserSubscription> {
    if (!userId) {
      return emptyUserSubscription("");
    }

    try {
      const { data: profile, error: profError } = await supabase
        .from("profiles")
        .select("role, subscription_status, plan, subscription_start, subscription_end, unlocked_test_id")
        .eq("id", userId)
        .maybeSingle();

      if (!profError && profile) {
        return buildUserSubscriptionFromProfile(userId, profile);
      }
    } catch (e) {
      console.warn("getUserSubscription profiles query error:", e);
    }

    return emptyUserSubscription(userId);
  },

  /**
   * Centralized helper: checks if status = 'active', plan != 'Free', AND (subscription_end is null OR subscription_end > now())
   */
  async hasActiveSubscription(userId: string): Promise<boolean> {
    if (!userId) return false;
    const sub = await this.getUserSubscription(userId);
    return sub.isActive;
  },

  /**
   * Fetch user entitlements from public.profiles (single source of truth for test & feature access)
   */
  async getUserEntitlements(userId: string): Promise<UserEntitlements> {
    if (!userId) {
      return buildUserEntitlementsFromProfile("", null);
    }

    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("id, role, plan, subscription_status, subscription_start, subscription_end, unlocked_test_id, free_mock_used, email")
        .eq("id", userId)
        .maybeSingle();

      if (!error && profile) {
        return buildUserEntitlementsFromProfile(userId, profile);
      }
    } catch (err) {
      console.warn("getUserEntitlements DB query error:", err);
    }

    return buildUserEntitlementsFromProfile(userId, null);
  },

  /**
   * Read-only compatibility helper returning active profile subscription state without touching subscriptions table.
   */
  async getSubscription(userId: string): Promise<SupabaseSubscription | null> {
    const sub = await this.getUserSubscription(userId);
    if (!sub.isActive) return null;
    return {
      id: userId,
      user_id: userId,
      plan: sub.plan,
      status: sub.status,
      start_date: sub.startDate || "",
      end_date: sub.endDate || "",
    };
  },

  /**
   * Browser-side plan upgrades are intentionally disabled.
   * Paid plan upgrades occur strictly on the server after admin verification.
   */
  async upgradeUserPlan(_userId: string, _plan: string, _durationDays?: number): Promise<boolean> {
    console.warn("Client-side plan upgrades are disabled; subscriptions are activated strictly server-side.");
    return false;
  },

  /**
   * Direct browser-side payment inserts are intentionally disabled.
   * Manual payments must be submitted through POST /api/payments/manual-submit.
   */
  async recordPayment(
    _userId: string,
    _amount: number,
    _paymentMethod: string,
    _transactionId: string,
    _senderNumber?: string,
    _plan: string = "Free",
    _status: string = "pending"
  ): Promise<boolean> {
    console.warn("Direct client-side payment inserts are disabled; use /api/payments/manual-submit.");
    return false;
  },

  /**
   * Check if user's subscription is active
   */
  async checkSubscriptionActive(userId: string): Promise<boolean> {
    return await this.hasActiveSubscription(userId);
  },
};
