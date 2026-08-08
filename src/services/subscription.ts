import { supabase } from "../lib/supabase";

export interface SupabaseSubscription {
  id: string;
  user_id: string;
  plan: string;
  status: string;
  start_date: string;
  end_date: string;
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

export const subscriptionService = {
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
      console.warn("Note: Subscriptions table query bypassed (using local defaults):", error.message);
      return null;
    }
    return data as SupabaseSubscription | null;
  },

  /**
   * Upgrade user profile plan and insert active subscription log
   */
  async upgradeUserPlan(userId: string, plan: string, durationDays: number = 30): Promise<boolean> {
    const now = new Date();
    const startDate = now.toISOString();
    const endDate = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000).toISOString();

    // 1. Update public.profiles table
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
      console.warn("Note: Profile plan upgrade update bypassed on Supabase:", profileError.message);
      return false;
    }

    // 2. Insert into public.subscriptions table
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
      console.warn("Note: Subscription record creation bypassed on Supabase:", subError.message);
      return false;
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
    status: string = "completed"
  ): Promise<boolean> {
    const { error } = await supabase
      .from("payments")
      .insert({
        user_id: userId,
        amount,
        payment_method: paymentMethod,
        transaction_id: transactionId,
        status
      });

    if (error) {
      console.warn("Note: Payment record creation bypassed on Supabase:", error.message);
      return false;
    }
    return true;
  },

  /**
   * Check if user's subscription is active
   */
  async checkSubscriptionActive(userId: string): Promise<boolean> {
    if (!userId) return false;

    const { data, error } = await supabase
      .from("profiles")
      .select("plan, subscription_status, subscription_end")
      .eq("id", userId)
      .maybeSingle();

    if (error || !data) return false;

    const planLower = (data.plan || "").toLowerCase();
    const statusLower = (data.subscription_status || "").toLowerCase();

    if (planLower === "free" || statusLower !== "active") {
      return false;
    }

    if (data.subscription_end) {
      const expiry = new Date(data.subscription_end).getTime();
      const now = Date.now();
      if (isNaN(expiry) || expiry <= now) {
        return false;
      }
    }

    return true;
  }
};
