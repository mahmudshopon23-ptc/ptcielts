import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { authService, SupabaseUserProfile } from "../services/auth";
import { resultsService, MockResult, ProgressData } from "../services/results";
import { subscriptionService } from "../services/subscription";

import { CrownId } from "../components/CrownBadge";
import { checkIsAdmin } from "../utils/admin";

export interface ScoreData {
  testName: string;
  date: string;
  correct: number;
  band: string;
  perc: number;
  createdAt?: any;
  testId?: number;
  test_id?: number;
  module?: string;
  attemptType?: "individual" | "full_mock";
}

interface SupabaseContextType {
  user: {
    uid: string;
    displayName: string;
    isAnonymous: boolean;
    email?: string;
    photoURL?: string | null;
    subscriptionStatus?: string;
    unlocked_test_id?: number | null;
    role?: "admin" | "student";
  } | null;
  profile: SupabaseUserProfile | null;
  authLoading: boolean;
  candidateName: string;
  setCandidateName: (name: string) => void;
  candidateAvatar: string;
  setCandidateAvatar: (avatar: string) => void;
  mobileNumber: string;
  setMobileNumber: (mobile: string) => void;
  targetBand: string;
  setTargetBand: (band: string) => void;
  examDate: string;
  setExamDate: (date: string) => void;
  equippedCrown: CrownId | null;
  setEquippedCrown: (crown: CrownId | null) => void;
  signIn: () => Promise<any>;
  signInAsGuest: () => Promise<any>;
  signOut: () => Promise<void>;
  saveScore: (score: ScoreData) => Promise<void>;
  fetchScores: () => Promise<ScoreData[]>;
  saveProgress: (progress: ProgressData) => Promise<void>;
  fetchProgress: (testId: number, attemptType?: "individual" | "full_mock", moduleName?: string, fullMockId?: number) => Promise<ProgressData | null>;
  updateProfileName: (name: string) => Promise<void>;
  signInWithEmail: (
    email: string,
    name: string,
    mobileNumber?: string,
    targetBand?: string,
    examDate?: string,
    password?: string,
    isSignUpMode?: boolean
  ) => Promise<any>;
  signInWithPassword: (email: string, password: string) => Promise<any>;
  signUpWithEmail: (email: string, password: string, fullName: string, mobile?: string) => Promise<any>;
  sendPasswordReset: (email: string) => Promise<void>;
  upgradeSubscription: (plan: string) => Promise<void>;
  unlockFreeTest: (testId: number) => Promise<void>;
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export function useSupabase() {
  const context = useContext(SupabaseContext);
  if (!context) {
    throw new Error("useSupabase must be used within a SupabaseProvider");
  }
  return context;
}

export const SupabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ 
    uid: string; 
    displayName: string; 
    isAnonymous: boolean; 
    email?: string;
    photoURL?: string | null;
    subscriptionStatus?: string;
    unlocked_test_id?: number | null;
    role?: "admin" | "student";
  } | null>(null);
  
  const [authLoading, setAuthLoading] = useState(true);
  const [profile, setProfile] = useState<SupabaseUserProfile | null>(null);
  const [candidateName, setCandidateNameState] = useState(() => {
    try {
      return localStorage.getItem("ielts_candidate_name") || "IELTS Candidate";
    } catch (e) {
      return "IELTS Candidate";
    }
  });

  const [candidateAvatar, setCandidateAvatarState] = useState(() => {
    try {
      return localStorage.getItem("ielts_candidate_avatar") || "";
    } catch (e) {
      return "";
    }
  });

  const setCandidateAvatar = (avatar: string) => {
    setCandidateAvatarState(avatar);
    try {
      localStorage.setItem("ielts_candidate_avatar", avatar);
    } catch (e) {
      console.warn(e);
    }
    const currentUid = user?.uid || (typeof window !== "undefined" ? localStorage.getItem("ielts_local_user_id") : null);
    if (currentUid) {
      if (user && !user.isAnonymous) {
        supabase.auth.updateUser({
          data: { avatar_url: avatar }
        }).catch(e => console.warn(e));
      }

      Promise.resolve(
        supabase.from("profiles").upsert({
          id: currentUid,
          avatar_url: avatar,
          updated_at: new Date().toISOString()
        }, { onConflict: "id" })
      ).catch(e => console.warn(e));

      Promise.resolve(
        supabase.from("users").upsert({
          id: currentUid,
          avatar_url: avatar,
          updated_at: new Date().toISOString()
        }, { onConflict: "id" })
      ).catch(e => console.warn(e));

      supabase.auth.getSession().then(({ data }) => {
        const token = data?.session?.access_token;
        if (token) {
          fetch("/api/community/profiles/update", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              userId: currentUid,
              avatarUrl: avatar
            })
          }).catch(e => console.warn(e));
        }
      }).catch(e => console.warn(e));
    }
  };

  const [mobileNumber, setMobileNumberState] = useState(() => {
    try {
      return localStorage.getItem("ielts_mobile_number") || "";
    } catch (e) {
      return "";
    }
  });

  const [targetBand, setTargetBandState] = useState(() => {
    try {
      return localStorage.getItem("ptc_target_band") || localStorage.getItem("ielts_target_band") || "7.5";
    } catch (e) {
      return "7.5";
    }
  });

  const [examDate, setExamDateState] = useState(() => {
    try {
      return localStorage.getItem("ielts_exam_date") || "";
    } catch (e) {
      return "";
    }
  });

  const [equippedCrown, setEquippedCrownState] = useState<CrownId | null>(() => {
    try {
      return (localStorage.getItem("ielts_equipped_crown") as CrownId) || null;
    } catch (e) {
      return null;
    }
  });

  const setEquippedCrown = (crown: CrownId | null) => {
    setEquippedCrownState(crown);
    try {
      if (crown) {
        localStorage.setItem("ielts_equipped_crown", crown);
      } else {
        localStorage.removeItem("ielts_equipped_crown");
      }
    } catch (e) {
      console.warn("Save equipped crown error:", e);
    }

    const currentUid = user?.uid || (typeof window !== "undefined" ? localStorage.getItem("ielts_local_user_id") : null);
    if (currentUid) {
      Promise.resolve(
        supabase.from("profiles").upsert({
          id: currentUid,
          equipped_crown: crown,
          updated_at: new Date().toISOString()
        }, { onConflict: "id" })
      ).catch(e => console.warn(e));

      Promise.resolve(
        supabase.from("users").upsert({
          id: currentUid,
          equipped_crown: crown,
          updated_at: new Date().toISOString()
        }, { onConflict: "id" })
      ).catch(e => console.warn(e));

      supabase.auth.getSession().then(({ data }) => {
        const token = data?.session?.access_token;
        if (token) {
          fetch("/api/community/profiles/update", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
              userId: currentUid,
              equippedCrown: crown
            })
          }).catch(e => console.warn(e));
        }
      }).catch(e => console.warn(e));
    }
  };

  // Track if user is in guest mode or authenticated
  const [isGuestMode, setIsGuestMode] = useState(true);

  const setMobileNumber = (val: string) => {
    setMobileNumberState(val);
    try {
      localStorage.setItem("ielts_mobile_number", val);
    } catch (e) {
      console.warn(e);
    }
    if (user && !user.isAnonymous) {
      supabase.auth.updateUser({
        data: { mobile_number: val }
      }).catch(e => console.warn(e));
      supabase.from("profiles").update({ mobile_number: val } as any).eq("id", user.uid).catch(() => {});
    }
  };

  const setTargetBand = (val: string) => {
    setTargetBandState(val);
    try {
      localStorage.setItem("ptc_target_band", val);
      localStorage.setItem("ielts_target_band", val);
    } catch (e) {
      console.warn("[TargetBandSync] localStorage non-fatal:", e);
    }
    if (user && !user.isAnonymous) {
      try {
        supabase.auth.updateUser({
          data: { target_band: val }
        }).catch(e => console.warn("[TargetBandSync] auth non-fatal:", e));
      } catch (e) {
        console.warn("[TargetBandSync] auth non-fatal:", e);
      }

      try {
        Promise.resolve(
          supabase.from("profiles").update({ target_band: val }).eq("id", user.uid)
        ).catch(e => console.warn("[TargetBandSync] profiles update non-fatal:", e));
      } catch (e) {
        console.warn("[TargetBandSync] profiles update non-fatal:", e);
      }
    }
  };

  const setExamDate = (val: string) => {
    setExamDateState(val);
    try {
      localStorage.setItem("ielts_exam_date", val);
    } catch (e) {
      console.warn(e);
    }
    if (user && !user.isAnonymous) {
      supabase.auth.updateUser({
        data: { exam_date: val }
      }).catch(e => console.warn(e));
    }
  };

  // Sync / load the Supabase session
  useEffect(() => {
    let active = true;

    // Ensure any dev bypass or deprecated keys are purged
    try {
      localStorage.removeItem("ielts_dev_admin_bypass");
      localStorage.removeItem("ielts_dev_role");
      localStorage.removeItem("ielts_guest_unlocked_id");
      localStorage.removeItem("ielts_guest_subscription_status");
      localStorage.removeItem("ielts_guest_free_mock_used");
      localStorage.removeItem("ielts_local_authenticated");
    } catch (e) {}

    async function initSession() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          if (!active) return;
          setIsGuestMode(false);
          const userId = session.user.id;
          const userEmail = session.user.email || "";

          // Fetch or upsert profile
          let userProfile = await authService.getUserProfile(userId);
          
          if (!userProfile && active) {
            try {
              const { error } = await supabase.from("profiles").upsert({
                id: userId,
                email: userEmail,
                full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || "IELTS Candidate",
                role: "student",
                plan: "Free",
                free_mock_used: false,
                subscription_status: "free"
              });
              if (!error) {
                userProfile = await authService.getUserProfile(userId);
              }
            } catch (e) {
              console.error("Profile upsert failed in initSession:", e);
            }
          }

          if (active) {
            if (userProfile) {
              setProfile(userProfile);
            }
            const meta = session.user.user_metadata || {};
            const dispName = userProfile?.full_name || meta.full_name || meta.name || localStorage.getItem("ielts_candidate_name") || (userEmail ? userEmail.split("@")[0] : "IELTS Candidate");
            setCandidateNameState(dispName);
            localStorage.setItem("ielts_candidate_name", dispName);
            localStorage.setItem("ielts_local_user_email", userEmail);
            
            let resolvedMobile = (userProfile as any)?.mobile_number || meta.mobile_number || meta.mobile || "";
            if (!resolvedMobile) {
              try {
                const pending = sessionStorage.getItem("ptc_pending_mobile");
                if (pending && /^01[3-9]\d{8}$/.test(pending.trim())) {
                  resolvedMobile = pending.trim();
                  sessionStorage.removeItem("ptc_pending_mobile");
                  supabase.auth.updateUser({ data: { mobile_number: resolvedMobile } }).catch(() => {});
                  supabase.from("profiles").update({ mobile_number: resolvedMobile } as any).eq("id", userId).catch(() => {});
                }
              } catch (e) {}
            }
            if (resolvedMobile) {
              setMobileNumberState(resolvedMobile);
              localStorage.setItem("ielts_mobile_number", resolvedMobile);
            }
            const targetBandFromDb = (userProfile as any)?.target_band || meta.target_band;
            if (targetBandFromDb) {
              setTargetBandState(targetBandFromDb);
              localStorage.setItem("ielts_target_band", targetBandFromDb);
            }
            if (meta.exam_date) {
              setExamDateState(meta.exam_date);
              localStorage.setItem("ielts_exam_date", meta.exam_date);
            }
            
            // Role strictly comes from the database profile
            const userRole: "admin" | "student" = userProfile?.role === "admin" ? "admin" : "student";
            const sub = await subscriptionService.getUserSubscription(userId);
            const unlockedId = userProfile?.unlocked_test_id ? Number(userProfile.unlocked_test_id) : 1;

            setUser({
              uid: userId,
              displayName: dispName,
              isAnonymous: false,
              email: userEmail,
              photoURL: userProfile?.avatar_url || meta.avatar_url || meta.picture || null,
              subscriptionStatus: sub.status,
              unlocked_test_id: unlockedId,
              role: userRole
            });
          }
        } else {
          // No Supabase session - Free Trial Guest mode (only Test 1 unlocked, no admin panel)
          if (!active) return;
          setIsGuestMode(true);
          setProfile(null);
          let guestUserId = localStorage.getItem("ielts_local_user_id");
          if (!guestUserId || !guestUserId.startsWith("ptc_guest_")) {
            guestUserId = "ptc_guest_" + Math.random().toString(36).substring(2, 11);
            localStorage.setItem("ielts_local_user_id", guestUserId);
          }
          const savedName = localStorage.getItem("ielts_candidate_name") || "Guest Candidate";
          setCandidateNameState(savedName);

          setUser({
            uid: guestUserId,
            displayName: savedName,
            isAnonymous: true,
            email: undefined,
            photoURL: null,
            subscriptionStatus: "free",
            unlocked_test_id: 1,
            role: undefined
          });
        }
      } catch (err) {
        console.error("Supabase init session error:", err);
      } finally {
        if (active) {
          setAuthLoading(false);
        }
      }
    }

    initSession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!active) return;
      
      if (session?.user) {
        setIsGuestMode(false);
        const userId = session.user.id;
        const userEmail = session.user.email || "";
        let userProfile = await authService.getUserProfile(userId);

        if (!userProfile && active) {
          try {
            const metaMobile = session.user.user_metadata?.mobile_number || session.user.user_metadata?.mobile;
            await supabase.from("profiles").upsert({
              id: userId,
              email: userEmail,
              full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || "IELTS Candidate",
              ...(metaMobile ? { mobile_number: metaMobile } : {}),
              role: "student",
              plan: "Free",
              free_mock_used: false,
              subscription_status: "free"
            } as any);
            userProfile = await authService.getUserProfile(userId);
          } catch (e) {
            console.error("Supabase profile setup failed in onAuthStateChange:", e);
          }
        }
        
        if (active) {
          if (userProfile) {
            setProfile(userProfile);
          }
          const meta = session.user.user_metadata || {};
          const dispName = userProfile?.full_name || meta.full_name || meta.name || localStorage.getItem("ielts_candidate_name") || (userEmail ? userEmail.split("@")[0] : "IELTS Candidate");
          setCandidateNameState(dispName);
          localStorage.setItem("ielts_candidate_name", dispName);
          localStorage.setItem("ielts_local_user_email", userEmail);

          let resolvedMobile = (userProfile as any)?.mobile_number || meta.mobile_number || meta.mobile || "";
          if (!resolvedMobile) {
            try {
              const pending = sessionStorage.getItem("ptc_pending_mobile");
              if (pending && /^01[3-9]\d{8}$/.test(pending.trim())) {
                resolvedMobile = pending.trim();
                sessionStorage.removeItem("ptc_pending_mobile");
                supabase.auth.updateUser({ data: { mobile_number: resolvedMobile } }).catch(() => {});
                supabase.from("profiles").update({ mobile_number: resolvedMobile } as any).eq("id", userId).catch(() => {});
              }
            } catch (e) {}
          }
          if (resolvedMobile) {
            setMobileNumberState(resolvedMobile);
            localStorage.setItem("ielts_mobile_number", resolvedMobile);
          }
          if (meta.target_band) {
            setTargetBandState(meta.target_band);
            localStorage.setItem("ielts_target_band", meta.target_band);
          }
          if (meta.exam_date) {
            setExamDateState(meta.exam_date);
            localStorage.setItem("ielts_exam_date", meta.exam_date);
          }

          // Role strictly comes from the database profile
          const userRole: "admin" | "student" = userProfile?.role === "admin" ? "admin" : "student";
          const sub = await subscriptionService.getUserSubscription(userId);
          const unlockedId = userProfile?.unlocked_test_id ? Number(userProfile.unlocked_test_id) : 1;

          setUser({
            uid: userId,
            displayName: dispName,
            isAnonymous: false,
            email: userEmail,
            photoURL: userProfile?.avatar_url || meta.avatar_url || meta.picture || null,
            subscriptionStatus: sub.status,
            unlocked_test_id: unlockedId,
            role: userRole
          });
        }
      } else {
        // Logged out / No session -> Guest Free Trial
        setIsGuestMode(true);
        setProfile(null);
        let guestUserId = localStorage.getItem("ielts_local_user_id");
        if (!guestUserId || !guestUserId.startsWith("ptc_guest_")) {
          guestUserId = "ptc_guest_" + Math.random().toString(36).substring(2, 11);
          localStorage.setItem("ielts_local_user_id", guestUserId);
        }
        const savedName = localStorage.getItem("ielts_candidate_name") || "Guest Candidate";
        setCandidateNameState(savedName);

        setUser({
          uid: guestUserId,
          displayName: savedName,
          isAnonymous: true,
          email: undefined,
          photoURL: null,
          subscriptionStatus: "free",
          unlocked_test_id: 1,
          role: undefined
        });
      }
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  /**
   * Direct Google Sign In (called when clicking Google button)
   */
  const signIn = async () => {
    setAuthLoading(true);
    try {
      await authService.signInWithGoogle();
    } catch (err) {
      console.error("Google sign in error:", err);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  /**
   * Guest session fallback (already initialized by default, but provides compatibility)
   */
  const signInAsGuest = async () => {
    return user;
  };

  /**
   * Sign Out
   */
  const signOut = async () => {
    setAuthLoading(true);
    try {
      // 1. Clear all local storage and session storage session items completely
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (e) {
        console.warn("Storage clear error:", e);
      }
      
      setMobileNumberState("");
      setTargetBandState("7.5");
      setExamDateState("");
      setCandidateNameState("IELTS Candidate");
      setEquippedCrownState(null);
      setProfile(null);
      setIsGuestMode(true);
      setUser(null);

      // 2. Log out from Supabase Auth
      try {
        await authService.logOut();
      } catch (err) {
        console.warn("Supabase auth signout notice:", err);
      }
    } catch (e) {
      console.error("Failed to sign out:", e);
    } finally {
      setAuthLoading(false);
      // Perform complete page refresh as requested so no account remains logged in
      if (typeof window !== "undefined") {
        window.location.href = "/";
        window.location.reload();
      }
    }
  };

  /**
   * Sign in / sign up using Supabase Auth (email & password)
   */
  const signInWithEmail = async (
    email: string,
    name: string,
    mobile?: string,
    band?: string,
    dateStr?: string,
    password?: string,
    isSignUpMode: boolean = false
  ) => {
    setAuthLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const cleanPassword = password ? password.trim() : "";

      if (!cleanPassword || cleanPassword.length < 6) {
        throw new Error("Password must be at least 6 characters.");
      }

      let finalUser: any = null;
      let activeSession: any = null;

      if (isSignUpMode) {
        const extraData: Record<string, any> = {};
        if (band) extraData.target_band = band;
        if (dateStr) extraData.exam_date = dateStr;

        const data = await authService.signUpWithEmailAndPassword(
          cleanEmail,
          cleanPassword,
          name,
          mobile,
          extraData
        );
        finalUser = data.user;
        activeSession = data.session;
      } else {
        const data = await authService.signInWithEmailAndPassword(cleanEmail, cleanPassword);
        finalUser = data.user;
        activeSession = data.session;
      }

      const { data: { session } } = await supabase.auth.getSession();
      const verifiedSession = activeSession || session;

      if (!verifiedSession) {
        if (isSignUpMode && finalUser) {
          throw new Error("Account created! Please check your email to verify your account before signing in.");
        }
        throw new Error("Authentication failed. No active session was established.");
      }

      const { data: { user: verifiedUser } } = await supabase.auth.getUser();
      const authedUser = verifiedUser || finalUser || verifiedSession.user;

      if (authedUser) {
        const updateData: any = {};
        if (isSignUpMode && name) {
          updateData.full_name = name;
        }
        if (mobile) {
          updateData.mobile = mobile;
          updateData.mobile_number = mobile;
          setMobileNumberState(mobile);
          localStorage.setItem("ielts_mobile_number", mobile);
        }
        if (band) {
          updateData.target_band = band;
          setTargetBandState(band);
          localStorage.setItem("ielts_target_band", band);
        }
        if (dateStr) {
          updateData.exam_date = dateStr;
          setExamDateState(dateStr);
          localStorage.setItem("ielts_exam_date", dateStr);
        }
        if (Object.keys(updateData).length > 0) {
          await supabase.auth.updateUser({ data: updateData });
        }

        const userId = authedUser.id;
        const userEmail = authedUser.email || cleanEmail;
        const resolvedName =
          (isSignUpMode ? name : "") ||
          authedUser.user_metadata?.full_name ||
          authedUser.user_metadata?.name ||
          name ||
          "IELTS Candidate";

        let userProfile = await authService.getUserProfile(userId);
        if (!userProfile) {
          try {
            await supabase.from("profiles").upsert({
              id: userId,
              email: userEmail,
              full_name: resolvedName,
              ...(mobile ? { mobile_number: mobile } : {}),
              role: "student",
              plan: "Free",
              free_mock_used: false,
              subscription_status: "free"
            } as any);
            userProfile = await authService.getUserProfile(userId);
          } catch (pErr) {
            console.error("Profile setup failed in signInWithEmail:", pErr);
          }
        }

        const userRole: "admin" | "student" = userProfile?.role === "admin" ? "admin" : "student";
        const isAdminAcc = userRole === "admin";

        if (userProfile) {
          setProfile(userProfile);
        }

        const displayCandidateName = userProfile?.full_name || resolvedName || userEmail.split("@")[0];
        setIsGuestMode(false);
        setCandidateNameState(displayCandidateName);
        localStorage.setItem("ielts_candidate_name", displayCandidateName);
        localStorage.setItem("ielts_local_user_email", userEmail);

        setUser({
          uid: userId,
          displayName: displayCandidateName,
          isAnonymous: false,
          email: userEmail,
          photoURL: userProfile?.avatar_url || authedUser.user_metadata?.avatar_url || null,
          subscriptionStatus: isAdminAcc ? "premium" : (userProfile?.subscription_status === "active" ? (userProfile?.plan?.toLowerCase() || "premium") : "free"),
          unlocked_test_id: 1,
          role: userRole
        });
      }

      return authedUser;
    } catch (e: any) {
      console.warn("signInWithEmail error:", e);
      throw e;
    } finally {
      setAuthLoading(false);
    }
  };

  /**
   * Real Email & Password Login
   */
  const signInWithPassword = async (email: string, password: string) => {
    setAuthLoading(true);
    try {
      const data = await authService.signInWithEmailAndPassword(email, password);
      return data.user;
    } catch (err) {
      console.error("signInWithPassword failed:", err);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  /**
   * Real Email & Password Sign Up
   */
  const signUpWithEmail = async (email: string, password: string, fullName: string, mobile?: string) => {
    setAuthLoading(true);
    try {
      const data = await authService.signUpWithEmailAndPassword(email, password, fullName, mobile);
      return data.user;
    } catch (err) {
      console.error("signUpWithEmail failed:", err);
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  /**
   * Password Reset
   */
  const sendPasswordReset = async (email: string) => {
    try {
      await authService.sendPasswordResetEmail(email);
    } catch (err) {
      console.error("sendPasswordReset failed:", err);
      throw err;
    }
  };

  /**
   * Upgrade user plan
   */
  const upgradeSubscription = async (plan: string) => {
    if (!user) return;

    const previousStatus = user.subscriptionStatus;
    setUser(prev => prev ? { ...prev, subscriptionStatus: plan.toLowerCase() } : null);

    if (!isGuestMode && user && !user.isAnonymous) {
      try {
        await subscriptionService.upgradeUserPlan(user.uid, plan);
        // Refresh local profile
        const updatedProfile = await authService.getUserProfile(user.uid);
        if (updatedProfile) setProfile(updatedProfile);
      } catch (error) {
        console.error("Supabase plan upgrade failed:", error);
      }
    }

    // Trigger automated email confirmation alerts in the background
    try {
      let amountStr = "৳ 999 BDT";
      if (plan.includes("699")) {
        amountStr = "৳ 699 BDT";
      } else if (plan.includes("999")) {
        amountStr = "৳ 999 BDT";
      } else if (plan.includes("2199")) {
        amountStr = "৳ 2,199 BDT";
      }

      const paymentMethodStr = localStorage.getItem("ptc_payment_method") || "bKash";
      const walletNumberStr = localStorage.getItem("ptc_wallet_number") || "";

      let token = "";
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        token = sessionData.session?.access_token || "";
      } catch (tokenErr) {
        console.warn("[Purchase Notification] Could not retrieve session token:", tokenErr);
      }

      fetch("/api/notify-purchase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          candidateName: candidateName || "Mahmud Hossain Shopon",
          candidateEmail: user.email || "guest@ptcielts.com",
          candidateMobile: mobileNumber || "",
          targetBand: targetBand || "7.5",
          examDate: examDate || "",
          planId: plan,
          amountPaid: amountStr,
          paymentMethod: paymentMethodStr,
          walletNumber: walletNumberStr
        })
      })
      .then(res => res.json())
      .then(data => {
        console.log("[Purchase Notification API Response]", data);
      })
      .catch(fetchErr => {
        console.warn("[Purchase Notification API Fetch Error]", fetchErr);
      });
    } catch (e) {
      console.warn("[Purchase Notification Trigger Error]", e);
    }
  };

  /**
   * Mark free mock as used / completed
   */
  const unlockFreeTest = async (testId: number) => {
    if (!user) return;

    setUser(prev => prev ? { ...prev, unlocked_test_id: testId } : null);

    if (!isGuestMode && user && !user.isAnonymous) {
      try {
        localStorage.setItem(`ielts_unlocked_test_choice_${user.uid}`, testId.toString());
        await authService.markFreeMockUsed(user.uid);
        const updatedProfile = await authService.getUserProfile(user.uid);
        if (updatedProfile) setProfile(updatedProfile);
      } catch (error) {
        console.error("Supabase free mock mark failed:", error);
      }
    }
  };

  /**
   * Update Profile Name
   */
  const updateProfileName = async (name: string) => {
    setCandidateNameState(name);
    try {
      localStorage.setItem("ielts_candidate_name", name);
    } catch (e) {
      console.warn("LocalStorage candidate name save failed:", e);
    }

    if (!user) return;

    setUser(prev => prev ? { ...prev, displayName: name } : null);

    if (!isGuestMode) {
      try {
        await authService.updateProfileName(user.uid, name);
        const updatedProfile = await authService.getUserProfile(user.uid);
        if (updatedProfile) setProfile(updatedProfile);
      } catch (error) {
        console.error("Supabase profile name save failed:", error);
      }
    }
  };

  const setCandidateName = (name: string) => {
    updateProfileName(name);
  };

  /**
   * Save score
   */
  const saveScore = async (score: ScoreData) => {
    const isRealUser = Boolean(user && !user.isAnonymous);
    const userId = user?.uid || "guest_user";
    const userEmail = user?.email || localStorage.getItem("ielts_local_user_email") || "candidate@ptcielts.com";

    // Save to LocalStorage fallback / cache
    try {
      const localScoresStr = localStorage.getItem("ielts_local_scores") || "[]";
      const localScores = JSON.parse(localScoresStr);
      const exists = localScores.some(
        (cs: any) => cs.testName === score.testName && 
                    cs.date === score.date && 
                    cs.correct === score.correct
      );
      if (!exists) {
        localScores.push(score);
        localStorage.setItem("ielts_local_scores", JSON.stringify(localScores));
      }
    } catch (e) {
      console.error("LocalStorage save score fallback failed:", e);
    }

    // Save via resultsService (Supabase DB + Express server)
    try {
      let moduleName: "Listening" | "Reading" | "Writing" | "Speaking" = "Listening";
      const lowerTest = score.testName.toLowerCase();
      if (lowerTest.includes("reading")) moduleName = "Reading";
      else if (lowerTest.includes("writing")) moduleName = "Writing";
      else if (lowerTest.includes("speaking")) moduleName = "Speaking";

      let parsedSubmittedAt = new Date().toISOString();
      if (score.date) {
        try {
          const d = new Date(score.date);
          if (!isNaN(d.getTime())) {
            parsedSubmittedAt = d.toISOString();
          }
        } catch (_) {}
      }

      let parsedTestId = score.testId || score.test_id;
      if (!parsedTestId && score.testName) {
        const m = score.testName.match(/(?:Test|#)\s*(\d+)/i);
        if (m) parsedTestId = parseInt(m[1], 10);
      }

      const saved = await resultsService.saveMockResult({
        user_id: userId,
        email: userEmail,
        testName: score.testName,
        module: moduleName,
        score: score.correct,
        band: score.band,
        perc: score.perc,
        test_id: parsedTestId || 1,
        attempt_type: score.attemptType || "individual",
        submitted_at: parsedSubmittedAt
      });

      if (!saved && isRealUser) {
        console.error("Supabase write failed for score on module:", moduleName);
      }
    } catch (error) {
      console.error("saveMockResult to Supabase failed:", error);
    }
  };

  /**
   * Fetch Scores
   * Reads from Supabase first for signed-in users, falls back to localStorage for guests
   */
  const fetchScores = async (): Promise<ScoreData[]> => {
    const isRealUser = Boolean(user && !user.isAnonymous);

    if (isRealUser && user) {
      const userEmail = user.email || localStorage.getItem("ielts_local_user_email") || "";
      try {
        const results = await resultsService.getMockResults(user.uid, userEmail);
        if (results && results.length > 0) {
          return results.map(item => ({
            testName: item.testName || `IELTS Academic - ${item.module} Practice`,
            date: item.submitted_at ? new Date(item.submitted_at).toLocaleDateString() : new Date().toLocaleDateString(),
            correct: item.score,
            band: item.band,
            perc: item.perc ?? Math.round((item.score / 40) * 100)
          }));
        } else if (results) {
          // If the signed-in user has 0 results in Supabase, do not pollute with guest localStorage scores
          return [];
        }
      } catch (error) {
        console.error("fetchScores from Supabase failed, falling back to local cache:", error);
      }
    }

    // LocalStorage Fallback ONLY when there is no signed-in user or upon error
    try {
      const localScoresStr = localStorage.getItem("ielts_local_scores") || "[]";
      return JSON.parse(localScoresStr);
    } catch (e) {
      console.error("LocalStorage fetch scores fallback failed:", e);
      return [];
    }
  };

  /**
   * Save Active Progress
   */
  const saveProgress = async (progress: ProgressData) => {
    if (!user) return;
    const ok = await resultsService.saveProgress(user.uid, progress);
    if (!ok && !user.isAnonymous) {
      console.error("Supabase saveProgress failed for user:", user.uid);
    }
  };

  /**
   * Fetch Active Progress
   */
  const fetchProgress = async (
    testId: number,
    attemptType: "individual" | "full_mock" = "individual",
    moduleName: string = "reading",
    fullMockId?: number
  ): Promise<ProgressData | null> => {
    if (!user) return null;
    return await resultsService.fetchProgress(user.uid, testId, attemptType, moduleName, fullMockId);
  };

  return (
    <SupabaseContext.Provider
      value={{
        user,
        profile,
        authLoading,
        candidateName,
        setCandidateName,
        candidateAvatar,
        setCandidateAvatar,
        mobileNumber,
        setMobileNumber,
        targetBand,
        setTargetBand,
        examDate,
        setExamDate,
        equippedCrown,
        setEquippedCrown,
        signIn,
        signInAsGuest,
        signOut,
        saveScore,
        fetchScores,
        saveProgress,
        fetchProgress,
        updateProfileName,
        signInWithEmail,
        signInWithPassword,
        signUpWithEmail,
        sendPasswordReset,
        upgradeSubscription,
        unlockFreeTest
      }}
    >
      {children}
    </SupabaseContext.Provider>
  );
};
