import { createClient } from "@supabase/supabase-js";

// Safe cross-environment environment variable resolver
const getEnvVars = () => {
  let url = "";
  let key = "";

  // 1. Check Node/server-side environment
  if (typeof process !== "undefined" && process?.env) {
    url = process.env.SUPABASE_URL || "";
    key = process.env.SUPABASE_ANON_KEY || "";
  }

  // 2. Check Vite client-side environment
  try {
    // @ts-ignore
    if ((!url || !key) && typeof import.meta !== "undefined" && import.meta?.env) {
      // @ts-ignore
      url = import.meta.env.VITE_SUPABASE_URL || url || "";
      // @ts-ignore
      key = import.meta.env.VITE_SUPABASE_ANON_KEY || key || "";
    }
  } catch (_) {
    // Fallback for non-ESM CJS runtime
  }

  // Fallbacks for local testing if not defined (avoid crashing on startup)
  url = url || "https://khglrnxrjregrqjlcwib.supabase.co";
  key = key || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtoZ2xybnhyanJlZ3Jxamxjd2liIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM4NTU2MzEsImV4cCI6MjA5OTQzMTYzMX0.F-nxLy6VL_WbpmOslsBb5yTd0RxGGeOxoPOMEtUvOes";

  return { url, key };
};

let supabaseInstance: any = null;

/**
 * Returns a lazily initialized Supabase client.
 * Uses localStorage on client side for persistent session,
 * and memory-only session storage on server side to prevent session bleed.
 */
export function getSupabase() {
  if (!supabaseInstance) {
    const { url, key } = getEnvVars();
    if (!url || !key) {
      throw new Error("Supabase is not configured. Please define SUPABASE_URL and SUPABASE_ANON_KEY.");
    }
    
    const isBrowser = typeof window !== "undefined";
    
    supabaseInstance = createClient(url, key, {
      auth: {
        persistSession: isBrowser,
        autoRefreshToken: isBrowser,
        detectSessionInUrl: isBrowser
      }
    });
  }
  return supabaseInstance;
}

export function isSupabaseConfigured() {
  const { url, key } = getEnvVars();
  return !!(url && key);
}

// Export pre-initialized client for client-side direct imports
export const supabase = getSupabase();
