import { supabase } from "../lib/supabase";

export interface SupabaseUserProfile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: "admin" | "student";
  plan: "Free" | "Monthly" | "Premium";
  free_mock_used: boolean;
  subscription_status: string;
  subscription_start: string | null;
  subscription_end: string | null;
  created_at: string;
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
   * Email & Password Sign Up (with full name and optional default values)
   */
  async signUpWithEmailAndPassword(email: string, password: string, fullName: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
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
      console.warn("Note: Profiles table query bypassed (loading local defaults):", error.message);
      return null;
    }

    if (data) {
      const emailClean = (data.email || "").trim().toLowerCase();
      const isDesignatedAdmin = emailClean === "ieltsptcofficial@gmail.com" || emailClean === "mahmudshoponbd@gmail.com";
      
      if (isDesignatedAdmin) {
        if (data.role !== "admin") {
          data.role = "admin";
          supabase.from("profiles").update({ role: "admin", plan: "Premium", subscription_status: "active" }).eq("id", userId).then(({ error: err }) => {
            if (err) console.warn("Notice: Sync admin role error:", err);
          });
        }
      } else if (!data.role) {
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
      console.warn("Note: Profile name update bypassed on Supabase:", error.message);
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
      console.warn("Note: Free mock usage update bypassed on Supabase:", error.message);
      return false;
    }
    return true;
  }
};
