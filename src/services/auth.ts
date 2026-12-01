import { supabase } from "../lib/supabase";

export interface SupabaseUserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url?: string | null;
  role: "admin" | "student";
  plan: string;
  free_mock_used: boolean;
  unlocked_test_id?: number | null;
  subscription_status: string;
  subscription_start?: string | null;
  subscription_end?: string | null;
  equipped_crown?: string | null;
  created_at?: string;
}

export const authService = {
  /**
   * Google Sign-In (OAuth)
   */
  async signInWithGoogle() {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: typeof window !== "undefined" ? window.location.origin : undefined,
        queryParams: {
          prompt: "select_account",
        },
      },
    });
    if (error) throw error;
    return data;
  },

  /**
   * Email & Password Login
   */
  async signInWithEmailAndPassword(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },

  /**
   * Email & Password Sign Up (with full name, mobile, and optional metadata)
   */
  async signUpWithEmailAndPassword(
    email: string,
    password: string,
    fullName: string,
    mobile?: string,
    extraData?: Record<string, any>
  ) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          ...(mobile ? { mobile, mobile_number: mobile } : {}),
          ...extraData,
        },
      },
    });
    if (error) throw error;
    return data;
  },

  /**
   * Send Password Reset Email
   */
  async sendPasswordResetEmail(email: string) {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: typeof window !== "undefined" ? `${window.location.origin}/reset-password` : undefined,
    });
    if (error) throw error;
    return data;
  },

  /**
   * Log Out
   */
  async logOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  /**
   * Fetch a user's profile from the public.profiles table
   */
  async getUserProfile(userId: string): Promise<SupabaseUserProfile | null> {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Supabase profiles table query failed:", error.message || error);
      return null;
    }

    if (data) {
      if (!data.role || (data.role !== "admin" && data.role !== "student")) {
        data.role = "student";
      }
    }

    return data as SupabaseUserProfile | null;
  },

  /**
   * Update full_name in the user profile
   */
  async updateProfileName(userId: string, fullName: string): Promise<boolean> {
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName })
      .eq("id", userId);

    if (error) {
      console.error("Supabase profile name update failed:", error.message || error);
      return false;
    }
    return true;
  },

  /**
   * Mark that the free mock has been used for this profile
   */
  async markFreeMockUsed(userId: string): Promise<boolean> {
    const { error } = await supabase
      .from("profiles")
      .update({ free_mock_used: true })
      .eq("id", userId);

    if (error) {
      console.error("Supabase free mock usage update failed:", error.message || error);
      return false;
    }
    return true;
  }
};
