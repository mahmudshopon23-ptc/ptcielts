import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, User, Mail, Lock, Eye, EyeOff } from "lucide-react";
import SoftwareLogo from "./SoftwareLogo";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";

function friendlyAuthError(err: any): string {
  const msg = (err?.message || "").toLowerCase();
  if (msg.includes("invalid login credentials"))
    return "ইমেইল বা পাসওয়ার্ড ঠিক নেই। আবার চেষ্টা করুন।";
  if (msg.includes("user already registered") || msg.includes("already been registered"))
    return 'এই ইমেইল দিয়ে অ্যাকাউন্ট আগেই আছে। "Sign In" করুন।';
  if (msg.includes("email not confirmed"))
    return "ইমেইল কনফার্ম করা হয়নি। ইনবক্স চেক করুন।";
  if (msg.includes("password") && msg.includes("6"))
    return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।";
  if (msg.includes("rate limit") || msg.includes("too many"))
    return "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।";
  if (msg.includes("network") || msg.includes("fetch"))
    return "ইন্টারনেট সমস্যা। কানেকশন চেক করে আবার চেষ্টা করুন।";
  return err?.message || "কিছু একটা ভুল হয়েছে। আবার চেষ্টা করুন।";
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (message: string) => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const { signIn } = useSupabase();

  const [authSubTab, setAuthSubTab] = useState<"login" | "signup">("login");
  const [authEmail, setAuthEmail] = useState("");
  const [authName, setAuthName] = useState("");
  const [authMobile, setAuthMobile] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleClose = useCallback(() => {
    setAuthPassword("");
    setAuthError("");
    setIsSubmitting(false);
    onClose();
  }, [onClose]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    const cleanEmail = authEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setAuthError("অনুগ্রহ করে আপনার ইমেইল দিন।");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError("সঠিক ইমেইল ঠিকানা দিন।");
      return;
    }
    if (!authPassword || authPassword.length < 6) {
      setAuthError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: authPassword,
      });
      if (error) throw error;
      setAuthError("");
      handleClose();
      onSuccess?.("Logged in successfully!");
    } catch (err) {
      setAuthError(friendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    const cleanEmail = authEmail.trim().toLowerCase();
    const cleanName = authName.trim();
    const cleanMobile = authMobile.trim();
    const bdPhoneRegex = /^01[3-9]\d{8}$/;

    if (!cleanName) {
      setAuthError("অনুগ্রহ করে আপনার পুরো নাম লিখুন।");
      return;
    }
    if (!cleanMobile) {
      setAuthError("অনুগ্রহ করে আপনার মোবাইল নম্বর দিন।");
      return;
    }
    if (!bdPhoneRegex.test(cleanMobile)) {
      setAuthError("সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।");
      return;
    }
    if (!cleanEmail) {
      setAuthError("অনুগ্রহ করে আপনার ইমেইল দিন।");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError("সঠিক ইমেইল ঠিকানা দিন।");
      return;
    }
    if (!authPassword || authPassword.length < 6) {
      setAuthError("পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: authPassword,
        options: {
          data: {
            full_name: cleanName,
            mobile: cleanMobile,
            mobile_number: cleanMobile,
          },
        },
      });
      if (error) throw error;

      // With email confirmation disabled, a session is returned immediately.
      // The onAuthStateChange listener will pick it up.
      if (!data?.session) {
        if (data?.user && (data.user.identities?.length ?? 1) === 0) {
          setAuthError('এই ইমেইল দিয়ে অ্যাকাউন্ট আগেই আছে। "Sign In" করুন।');
          return;
        }
        setAuthError("ইমেইল কনফার্ম করা হয়নি। ইনবক্স চেক করুন।");
        return;
      }

      setAuthError("");
      handleClose();
      onSuccess?.("Logged in successfully!");
    } catch (err) {
      setAuthError(friendlyAuthError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Escape key support & body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, handleClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          {/* Backdrop — clicking it closes the modal */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            aria-hidden="true"
            className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm"
          />

          {/* Modal Body */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl overflow-hidden text-left"
          >
            {/* Subtle top glow */}
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 h-24 w-48 bg-blue-500/10 dark:bg-blue-400/5 rounded-full blur-2xl pointer-events-none"></div>

            {/* X close button — top right of the card */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close dialog"
              className="absolute top-4 right-4 z-10 p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-400 hover:text-stone-600 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-6">
              {/* Header */}
              <div className="text-center space-y-2">
                <div className="inline-flex h-12 w-12 rounded-2xl bg-stone-100 dark:bg-stone-800 items-center justify-center border border-stone-200 dark:border-stone-700 p-0.5 shadow-xs overflow-hidden mx-auto">
                  <SoftwareLogo className="h-full w-full object-cover rounded-[14px]" />
                </div>
                <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100 tracking-tight font-sans">
                  {authSubTab === "signup" ? "Create Account" : "Welcome Back"}
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 max-w-xs mx-auto leading-relaxed">
                  {authSubTab === "signup"
                    ? "Sign up with Gmail or email to unlock your 1 Free Mock Test."
                    : "Sign in with Gmail or email to access your mock tests and scores."}
                </p>
              </div>

              {/* Top Level Mode Choice: Google / Gmail Fast Auth or Form */}
              <div className="space-y-4">
                {/* Primary Google / Gmail OAuth Button */}
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={async () => {
                    setIsSubmitting(true);
                    setAuthError("");
                    try {
                      if (authMobile.trim()) {
                        try {
                          sessionStorage.setItem("ptc_pending_mobile", authMobile.trim());
                        } catch (e) {}
                      }
                      await signIn();
                      handleClose();
                    } catch (err: any) {
                      setAuthError(friendlyAuthError(err));
                    } finally {
                      setIsSubmitting(false);
                    }
                  }}
                  className="w-full py-3 px-4 bg-stone-50 hover:bg-stone-100 dark:bg-stone-800/60 dark:hover:bg-stone-800 border border-stone-250 dark:border-stone-700/80 text-stone-800 dark:text-stone-200 rounded-2xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-3 shadow-2xs hover:shadow-xs active:scale-[0.99]"
                >
                  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12 5.04c1.66 0 3.2.57 4.38 1.69l3.27-3.27C17.67 1.47 15.02 1 12 1 7.35 1 3.4 3.65 1.55 7.5l3.87 3C6.35 7.37 9.01 5.04 12 5.04z" />
                    <path fill="#4285F4" d="M23.49 12.27c0-.81-.07-1.59-.2-2.35H12v4.45h6.44c-.28 1.47-1.11 2.71-2.36 3.55l3.66 2.84c2.14-1.97 3.39-4.88 3.39-8.49z" />
                    <path fill="#FBBC05" d="M5.42 10.5C5.15 11.3 5 12.14 5 13s.15 1.7.42 2.5l-3.87 3C.57 16.7 0 14.92 0 13s.57-3.7 1.55-5.5l3.87 3z" />
                    <path fill="#34A853" d="M12 23c3.24 0 5.95-1.08 7.93-2.91l-3.66-2.84c-1.01.68-2.32 1.09-4.27 1.09-3 0-5.65-2.33-6.55-5.46L1.58 15.8C3.42 19.65 7.37 23 12 23z" />
                  </svg>
                  <span>Continue with Google / Gmail</span>
                </button>

                {/* Minimalist Divider */}
                <div className="relative flex items-center justify-center py-1">
                  <div className="border-t border-stone-200 dark:border-stone-800 w-full"></div>
                  <span className="bg-white dark:bg-stone-900 px-3 text-[11px] text-stone-400 font-medium absolute">or continue with email</span>
                </div>

                {/* Email / Password Form */}
                <form
                  noValidate
                  onSubmit={authSubTab === "signup" ? handleSignUp : handleSignIn}
                  className="space-y-3 pt-1"
                >
                  {authSubTab === "signup" && (
                    <>
                      {/* Full Name */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block">
                          Full Name <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                            <User className="h-4 w-4" />
                          </span>
                          <input
                            type="text"
                            required
                            value={authName}
                            onChange={(e) => {
                              setAuthName(e.target.value);
                              if (authError) setAuthError("");
                            }}
                            placeholder="Your full name"
                            className="w-full pl-9 pr-3 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                          />
                        </div>
                      </div>

                      {/* Mobile Number */}
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block">
                          Mobile Number <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative flex items-center">
                          <div className="absolute left-2.5 flex items-center space-x-1 px-2 py-1 rounded-md bg-stone-200/70 dark:bg-stone-800 text-[11px] font-bold text-stone-700 dark:text-stone-300">
                            <span>🇧🇩</span>
                            <span>+880</span>
                          </div>
                          <input
                            type="tel"
                            required
                            value={authMobile}
                            onChange={(e) => {
                              setAuthMobile(e.target.value);
                              if (authError) setAuthError("");
                            }}
                            placeholder="01XXXXXXXXX"
                            className="w-full pl-22 pr-3 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs font-mono font-bold text-stone-900 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block">
                      Email Address <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                        <Mail className="h-4 w-4" />
                      </span>
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => {
                          setAuthEmail(e.target.value);
                          if (authError) setAuthError("");
                        }}
                        placeholder="name@example.com"
                        className="w-full pl-9 pr-3 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-stone-700 dark:text-stone-300 block">
                        Password <span className="text-rose-500">*</span>
                      </label>
                    </div>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                        <Lock className="h-4 w-4" />
                      </span>
                      <input
                        type={showAuthPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={authPassword}
                        onChange={(e) => {
                          setAuthPassword(e.target.value);
                          if (authError) setAuthError("");
                        }}
                        placeholder={authSubTab === "signup" ? "Enter password (min 6 characters)" : "Enter password"}
                        className="w-full pl-9 pr-10 py-2.5 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-900 dark:text-stone-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAuthPassword(!showAuthPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 cursor-pointer"
                      >
                        {showAuthPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {authError && (
                    <div
                      role="alert"
                      className="text-red-600 dark:text-red-400 text-sm mt-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-3 py-2 rounded-lg"
                    >
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-stone-900 hover:bg-stone-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition duration-150 cursor-pointer shadow-xs mt-3 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                        <span>অপেক্ষা করুন...</span>
                      </>
                    ) : (
                      <span>{authSubTab === "signup" ? "Create Account" : "Sign In"}</span>
                    )}
                  </button>
                </form>
              </div>

              {/* Footer Switcher */}
              <div className="text-center pt-2 border-t border-stone-100 dark:border-stone-800/80 text-xs text-stone-500">
                {authSubTab === "signup" ? (
                  <p>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthSubTab("login");
                        setAuthPassword("");
                        setAuthError("");
                      }}
                      className="font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Sign In
                    </button>
                  </p>
                ) : (
                  <p>
                    Don&apos;t have an account?{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthSubTab("signup");
                        setAuthPassword("");
                        setAuthError("");
                      }}
                      className="font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default AuthModal;
