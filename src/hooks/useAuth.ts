import { useSupabase } from "../context/SupabaseContext";

export function useAuth() {
  const {
    user,
    authLoading,
    candidateName,
    setCandidateName,
    signIn,
    signInAsGuest,
    signOut,
    signInWithEmail,
    signInWithPassword,
    signUpWithEmail,
    sendPasswordReset,
    updateProfileName,
    devLoginAsAdmin,
    devToggleSubscription,
    devLoginAs
  } = useSupabase();

  return {
    user,
    authLoading,
    candidateName,
    setCandidateName,
    signIn, // Google Sign In
    signInAsGuest,
    signOut,
    signInWithEmail, // Silent Passwordless-like or derived
    signInWithPassword, // Email & Password standard
    signUpWithEmail, // Email & Password sign up
    sendPasswordReset,
    updateProfileName,
    devLoginAsAdmin,
    devToggleSubscription,
    devLoginAs,
    isAuthenticated: !!user && !user.isAnonymous
  };
}
