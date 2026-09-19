import { supabase } from "../lib/supabase";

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
  status: "free" | "pending" | "active" | "expired" | "cancelled" | "rejected";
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
  subscriptionStatus: "active" | "free" | "pending" | "expired" | "cancelled" | "rejected";
  plan: string;
  subscriptionEnd?: string | null;
}

export const subscriptionService = {
  /**
   * Centralized method to query user subscription status from the database.
   * Subscription status is evaluated mathematically against expiration dates.
   */
  async getUserSubscription(userId: string): Promise<UserSubscription> {
    if (!userId) {
      return {
        userId: "",
        plan: "Free",
        status: "free",
        startDate: null,
        endDate: null,
        expiresAt: null,
        isActive: false
      };
    }

    try {
      // 1. Query public.subscriptions table for the latest subscription
      const { data: subData, error: subError } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!subError && subData) {
        const rawStatus = (subData.status || "free").toLowerCase() as any;
        const plan = subData.plan || "Free";
        const startDate = subData.starts_at || subData.start_date || subData.created_at || null;
        const endDate = subData.expires_at || subData.end_date || null;

        let isActive = rawStatus === "active";
        if (isActive && endDate) {
          const expTime = new Date(endDate).getTime();
          if (!isNaN(expTime) && expTime <= Date.now()) {
            isActive = false;
          }
        }

        const finalStatus = (rawStatus === "active" && !isActive) ? "expired" : rawStatus;

        return {
          id: subData.id,
          userId,
          plan,
          status: finalStatus,
          startDate,
          endDate,
          expiresAt: endDate,
          isActive
        };
      }
    } catch (e) {
      console.warn("getUserSubscription query error:", e);
    }

    // 2. Fallback to public.profiles table
    try {
      const { data: profile, error: profError } = await supabase
        .from("profiles")
        .select("subscription_status, plan, subscription_start, subscription_end")
        .eq("id", userId)
        .maybeSingle();

      if (!profError && profile) {
        const rawStatus = (profile.subscription_status || "free").toLowerCase() as any;
        const plan = profile.plan || "Free";
        const startDate = profile.subscription_start || null;
        const endDate = profile.subscription_end || null;

        let isActive = rawStatus === "active" && plan !== "Free";
        if (isActive && endDate) {
          const expTime = new Date(endDate).getTime();
          if (!isNaN(expTime) && expTime <= Date.now()) {
            isActive = false;
          }
        }

        const finalStatus = (rawStatus === "active" && !isActive) ? "expired" : rawStatus;

        return {
          userId,
          plan: isActive ? plan : "Free",
          status: finalStatus,
          startDate,
          endDate,
          expiresAt: endDate,
          isActive
        };
      }
    } catch (e) {
      console.warn("getUserSubscription profiles query error:", e);
    }

    return {
      userId,
      plan: "Free",
      status: "free",
      startDate: null,
      endDate: null,
      expiresAt: null,
      isActive: false
    };
  },

  /**
   * Centralized helper: checks if status = 'active' AND (expires_at is null OR expires_at > now())
   */
  async hasActiveSubscription(userId: string): Promise<boolean> {
    if (!userId) return false;
    const sub = await this.getUserSubscription(userId);
    return sub.isActive;
  },

  /**
   * Fetch user entitlements from the database (single source of truth for test & feature access)
   */
  async getUserEntitlements(userId: string): Promise<UserEntitlements> {
    if (!userId) {
      return {
        userId: "",
        role: "student",
        isPremium: false,
        unlockedTestIds: [1],
        subscriptionStatus: "free",
        plan: "Free",
        subscriptionEnd: null
      };
    }

    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id, role, plan, subscription_status, subscription_end, unlocked_test_id, free_mock_used, email")
        .eq("id", userId)
        .maybeSingle();

      const sub = await this.getUserSubscription(userId);
      const role: "admin" | "student" = profile?.role === "admin" ? "admin" : "student";

      // Admin role bypasses test restrictions for administrative view,
      // but subscription status itself remains sub.status!
      const canAccessAllTests = role === "admin" || sub.isActive;

      let unlockedTestIds: number[] = [];
      if (canAccessAllTests) {
        unlockedTestIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      } else {
        // Free candidate access: Test 1 is always unlocked, plus unlocked_test_id if present
        const customUnlocked = profile?.unlocked_test_id ? Number(profile.unlocked_test_id) : 1;
        unlockedTestIds = Array.from(new Set([1, customUnlocked]));
      }

      return {
        userId,
        role,
        isPremium: canAccessAllTests,
        unlockedTestIds,
        subscriptionStatus: sub.status,
        plan: sub.isActive ? sub.plan : "Free",
        subscriptionEnd: sub.expiresAt
      };
    } catch (err) {
      console.warn("getUserEntitlements DB query error:", err);
    }

    // Default safe entitlement fallback
    return {
      userId,
      role: "student",
      isPremium: false,
      unlockedTestIds: [1],
      subscriptionStatus: "free",
      plan: "Free",
      subscriptionEnd: null
    };
  },

  /**
   * Fetch current subscription for user
   */
  async getSubscription(userId: string): Promise<SupabaseSubscription | null> {
    const { data, error } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", userId)
      .eq("status", "active")
      .order("end_date", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.warn("Subscriptions query notice:", error.message);
      return null;
    }
    return data as SupabaseSubscription | null;
  },

  /**
   * Upgrade user profile plan and insert active subscription log
   */
  async upgradeUserPlan(userId: string, plan: string, durationDays?: number): Promise<boolean> {
    const days = durationDays || (plan.includes("3_months") || plan.includes("2199") || plan.includes("90") ? 90 : 30);
    const now = new Date();
    const startDate = now.toISOString();
    const endDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000).toISOString();

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        plan: plan as any,
        subscription_status: "active",
        subscription_start: startDate,
        subscription_end: endDate
      })
      .eq("id", userId);

    if (profileError) {
      console.warn("Profile plan upgrade update notice:", profileError.message);
      return false;
    }

    const { error: subError } = await supabase
      .from("subscriptions")
      .insert({
        user_id: userId,
        plan,
        status: "active",
        start_date: startDate,
        end_date: endDate
      });

    if (subError) {
      console.warn("Subscription record creation notice:", subError.message);
    }

    return true;
  },

  /**
   * Log a payment transaction in public.payments table
   */
  async recordPayment(
    userId: string,
    amount: number,
    paymentMethod: string,
    transactionId: string,
    senderNumber?: string,
    plan: string = "Premium",
    status: string = "pending"
  ): Promise<boolean> {
    const { error } = await supabase
      .from("payments")
      .insert({
        user_id: userId,
        amount,
        payment_method: paymentMethod,
        transaction_id: transactionId,
        sender_number: senderNumber || null,
        plan,
        status
      });

    if (error) {
      console.warn("Supabase payments table log notice:", error.message);
      return false;
    }
    return true;
  },

  /**
   * Check if user's subscription is active
   */
  async checkSubscriptionActive(userId: string): Promise<boolean> {
    return await this.hasActiveSubscription(userId);
  }
};

