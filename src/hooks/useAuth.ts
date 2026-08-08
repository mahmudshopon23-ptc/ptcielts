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
    updateProfileName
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
    isAuthenticated: !!user && !user.isAnonymous
  };
}
