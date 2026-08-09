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
  fetchProgress: (testId: number) => Promise<ProgressData | null>;
  updateProfileName: (name: string) => Promise<void>;
  signInWithEmail: (email: string, name: string, mobileNumber?: string, targetBand?: string, examDate?: string) => Promise<any>;
  signInWithPassword: (email: string, password: string) => Promise<any>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<any>;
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

      supabase.from("profiles").upsert({
        id: currentUid,
        avatar_url: avatar,
        updated_at: new Date().toISOString()
      }, { onConflict: "id" }).catch(e => console.warn(e));

      supabase.from("users").upsert({
        id: currentUid,
        avatar_url: avatar,
        updated_at: new Date().toISOString()
      }, { onConflict: "id" }).catch(e => console.warn(e));

      fetch("/api/community/profiles/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUid,
          avatarUrl: avatar
        })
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
      return localStorage.getItem("ielts_target_band") || "7.5";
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
      supabase.from("profiles").upsert({
        id: currentUid,
        equipped_crown: crown,
        updated_at: new Date().toISOString()
      }, { onConflict: "id" }).catch(e => console.warn(e));

      supabase.from("users").upsert({
        id: currentUid,
        equipped_crown: crown,
        updated_at: new Date().toISOString()
      }, { onConflict: "id" }).catch(e => console.warn(e));

      fetch("/api/community/profiles/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUid,
          equippedCrown: crown
        })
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
    }
  };

  const setTargetBand = (val: string) => {
    setTargetBandState(val);
    try {
      localStorage.setItem("ielts_target_band", val);
    } catch (e) {
      console.warn(e);
    }
    if (user && !user.isAnonymous) {
      supabase.auth.updateUser({
        data: { target_band: val }
      }).catch(e => console.warn(e));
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
          const isDesignatedAdminEmail = userEmail.toLowerCase() === "ieltsptcofficial@gmail.com" || userEmail.toLowerCase() === "mahmudshoponbd@gmail.com";
          
          if (!userProfile && active) {
            try {
              const initialRole = isDesignatedAdminEmail ? "admin" : "student";
              const { error } = await supabase.from("profiles").upsert({
                id: userId,
                email: userEmail,
                full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || "IELTS Candidate",
                role: initialRole,
                plan: initialRole === "admin" ? "Premium" : "Free",
                free_mock_used: false,
                subscription_status: initialRole === "admin" ? "active" : "free"
              });
              if (!error) {
                userProfile = await authService.getUserProfile(userId);
              }
            } catch (e) {
              console.warn("Profile upsert notice:", e);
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
            localStorage.setItem("ielts_local_authenticated", "true");
            
            if (meta.mobile_number) {
              setMobileNumberState(meta.mobile_number);
              localStorage.setItem("ielts_mobile_number", meta.mobile_number);
            }
            if (meta.target_band) {
              setTargetBandState(meta.target_band);
              localStorage.setItem("ielts_target_band", meta.target_band);
            }
            if (meta.exam_date) {
              setExamDateState(meta.exam_date);
              localStorage.setItem("ielts_exam_date", meta.exam_date);
            }
            
            const userRole: "admin" | "student" = userProfile?.role === "admin" ? "admin" : (isDesignatedAdminEmail ? "admin" : "student");
            const isAdminAcc = userRole === "admin";
            const savedChoice = localStorage.getItem(`ielts_unlocked_test_choice_${userId}`);
            const unlockedId = userProfile?.free_mock_used 
              ? (savedChoice ? parseInt(savedChoice) : 1) 
              : 1;

            const isSubActive = isAdminAcc || (
              userProfile?.subscription_status === "active" &&
              userProfile?.plan !== "Free" &&
              (!userProfile?.subscription_end || new Date(userProfile.subscription_end).getTime() > Date.now())
            );

            setUser({
              uid: userId,
              displayName: dispName,
              isAnonymous: false,
              email: userEmail,
              photoURL: userProfile?.avatar_url || meta.avatar_url || meta.picture || null,
              subscriptionStatus: isAdminAcc ? "premium" : (isSubActive ? (userProfile?.plan?.toLowerCase() || "premium") : "free"),
              unlocked_test_id: unlockedId,
              role: userRole
            });
          }
        } else {
          // No Supabase session - fall back to Guest Mode (or locally authenticated session)
          if (!active) return;
          const isLocalAuth = localStorage.getItem("ielts_local_authenticated") === "true";
          if (isLocalAuth) {
            setIsGuestMode(false);
            const fallbackUserId = localStorage.getItem("ielts_local_user_id") || "local_user";
            const savedName = localStorage.getItem("ielts_candidate_name") || "IELTS Candidate";
            const savedEmail = localStorage.getItem("ielts_local_user_email") || "student@ptcielts.com";
            setCandidateNameState(savedName);

            const freeMockUsed = localStorage.getItem("ielts_guest_free_mock_used") === "true";
            const guestChoice = localStorage.getItem("ielts_guest_unlocked_id");
            const guestUnlockedId = freeMockUsed ? (guestChoice ? parseInt(guestChoice) : 999) : null;

            setUser({
              uid: fallbackUserId,
              displayName: savedName,
              isAnonymous: false,
              email: savedEmail,
              photoURL: null,
              subscriptionStatus: localStorage.getItem("ielts_guest_subscription_status") || "free",
              unlocked_test_id: guestUnlockedId
            });
          } else {
            setIsGuestMode(true);
            let guestUserId = localStorage.getItem("ielts_local_user_id");
            if (!guestUserId || !guestUserId.startsWith("ptc_guest_")) {
              guestUserId = "ptc_guest_" + Math.random().toString(36).substring(2, 11);
              localStorage.setItem("ielts_local_user_id", guestUserId);
            }
            const savedName = localStorage.getItem("ielts_candidate_name") || "IELTS Candidate";
            setCandidateNameState(savedName);

            // Get unlocked test status for guest from local storage if available
            const freeMockUsed = localStorage.getItem("ielts_guest_free_mock_used") === "true";
            const guestChoice = localStorage.getItem("ielts_guest_unlocked_id");
            const guestUnlockedId = freeMockUsed ? (guestChoice ? parseInt(guestChoice) : 999) : null;

            setUser({
              uid: guestUserId,
              displayName: savedName,
              isAnonymous: true,
              email: "guest@ptcielts.com",
              photoURL: null,
              subscriptionStatus: "free",
              unlocked_test_id: guestUnlockedId
            });
          }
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
        const isDesignatedAdminEmail = userEmail.toLowerCase() === "ieltsptcofficial@gmail.com" || userEmail.toLowerCase() === "mahmudshoponbd@gmail.com";
        let userProfile = await authService.getUserProfile(userId);

        if (!userProfile && active) {
          try {
            const initialRole = isDesignatedAdminEmail ? "admin" : "student";
            await supabase.from("profiles").upsert({
              id: userId,
              email: userEmail,
              full_name: session.user.user_metadata?.full_name || session.user.user_metadata?.name || "IELTS Candidate",
              role: initialRole,
              plan: initialRole === "admin" ? "Premium" : "Free",
              free_mock_used: false,
              subscription_status: initialRole === "admin" ? "active" : "free"
            });
            userProfile = await authService.getUserProfile(userId);
          } catch (e) {
            console.warn("Notice: onAuthStateChange profile setup:", e);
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
          localStorage.setItem("ielts_local_authenticated", "true");

          if (meta.mobile_number) {
            setMobileNumberState(meta.mobile_number);
            localStorage.setItem("ielts_mobile_number", meta.mobile_number);
          }
          if (meta.target_band) {
            setTargetBandState(meta.target_band);
            localStorage.setItem("ielts_target_band", meta.target_band);
          }
          if (meta.exam_date) {
            setExamDateState(meta.exam_date);
            localStorage.setItem("ielts_exam_date", meta.exam_date);
          }

          const userRole: "admin" | "student" = userProfile?.role === "admin" ? "admin" : (isDesignatedAdminEmail ? "admin" : "student");
          const isAdminAcc = userRole === "admin";
          const savedChoice = localStorage.getItem(`ielts_unlocked_test_choice_${userId}`);
          const unlockedId = userProfile?.free_mock_used ? (savedChoice ? parseInt(savedChoice) : 1) : 1;

          setUser({
            uid: userId,
            displayName: dispName,
            isAnonymous: false,
            email: userEmail,
            photoURL: userProfile?.avatar_url || meta.avatar_url || meta.picture || null,
            subscriptionStatus: isAdminAcc ? "premium" : (userProfile?.plan === "Free" ? "free" : (userProfile?.plan?.toLowerCase() || "free")),
            unlocked_test_id: unlockedId,
            role: userRole
          });
        }
      } else {
        const isLocalAuth = localStorage.getItem("ielts_local_authenticated") === "true";
        if (isLocalAuth) {
          setIsGuestMode(false);
          const fallbackUserId = localStorage.getItem("ielts_local_user_id") || "local_user";
          const savedName = localStorage.getItem("ielts_candidate_name") || "IELTS Candidate";
          const savedEmail = localStorage.getItem("ielts_local_user_email") || "student@ptcielts.com";
          setCandidateNameState(savedName);

          const freeMockUsed = localStorage.getItem("ielts_guest_free_mock_used") === "true";
          const guestChoice = localStorage.getItem("ielts_guest_unlocked_id");
          const guestUnlockedId = freeMockUsed ? (guestChoice ? parseInt(guestChoice) : 999) : null;

          setUser({
            uid: fallbackUserId,
            displayName: savedName,
            isAnonymous: false,
            email: savedEmail,
            photoURL: null,
            subscriptionStatus: localStorage.getItem("ielts_guest_subscription_status") || "free",
            unlocked_test_id: guestUnlockedId
          });
        } else {
          setIsGuestMode(true);
          let guestUserId = localStorage.getItem("ielts_local_user_id");
          if (!guestUserId || !guestUserId.startsWith("ptc_guest_")) {
            guestUserId = "ptc_guest_" + Math.random().toString(36).substring(2, 11);
            localStorage.setItem("ielts_local_user_id", guestUserId);
          }
          const savedName = localStorage.getItem("ielts_candidate_name") || "IELTS Candidate";
          setCandidateNameState(savedName);
          const freeMockUsed = localStorage.getItem("ielts_guest_free_mock_used") === "true";
          const guestChoice = localStorage.getItem("ielts_guest_unlocked_id");
          const guestUnlockedId = freeMockUsed ? (guestChoice ? parseInt(guestChoice) : 999) : null;

          setUser({
            uid: guestUserId,
            displayName: savedName,
            isAnonymous: true,
            email: "guest@ptcielts.com",
            subscriptionStatus: "free",
            unlocked_test_id: guestUnlockedId
          });
        }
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
   * Sign in / sign up using email & password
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
      const isAdminAccount = checkIsAdmin(cleanEmail);

      // 1. Server-side Admin Password Check
      if (isAdminAccount) {
        const verifyRes = await fetch("/api/auth/verify-admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, password: password?.trim() })
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok || !verifyData.success || verifyData.isAdmin === false) {
          throw new Error(verifyData.error || "Invalid password for Admin account. Please enter the correct password.");
        }
      }

      // 2. User password checking and persistence
      const storedPwdKey = `ielts_user_pwd_${cleanEmail}`;
      const existingPwd = localStorage.getItem(storedPwdKey);

      if (!isAdminAccount) {
        if (!isSignUpMode && existingPwd) {
          // In Sign In mode, verify against stored password
          if (password && password.trim() !== existingPwd) {
            throw new Error("Incorrect password for this account. Please verify your password.");
          }
        } else if (isSignUpMode && password && password.trim().length >= 6) {
          // Save password for new account
          localStorage.setItem(storedPwdKey, password.trim());
        }
      }

      const accountPassword = password && password.trim().length >= 4 
        ? password.trim() 
        : (existingPwd || `PtcIeltsSecure_${cleanEmail.replace(/[^a-zA-Z0-9]/g, "")}_2026`);
      
      let finalUser: any = null;
      try {
        // Attempt login first
        const data = await authService.signInWithEmailAndPassword(cleanEmail, accountPassword);
        finalUser = data.user;
      } catch (err: any) {
        // If user not found or invalid credentials on initial attempt, sign them up with the set password
        if (err.message?.includes("Invalid login credentials") || err.status === 400 || err.message?.includes("User not found")) {
          try {
            const data = await authService.signUpWithEmailAndPassword(cleanEmail, accountPassword, name);
            finalUser = data.user;
          } catch (signUpErr: any) {
            if (err.message?.includes("Invalid login credentials") && password) {
              throw new Error("Incorrect password or invalid credentials for existing account.");
            }
            throw signUpErr;
          }
        } else {
          throw err;
        }
      }

      // Update user details (including metadata fields) in Supabase Auth
      if (finalUser) {
        const updateData: any = { full_name: name };
        if (mobile) {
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
        await supabase.auth.updateUser({ data: updateData });

        const userId = finalUser.id;
        const userEmail = finalUser.email || cleanEmail;
        const isAdminAcc = checkIsAdmin(userEmail);

        setIsGuestMode(false);
        setCandidateNameState(name || userEmail.split("@")[0]);
        localStorage.setItem("ielts_candidate_name", name || userEmail.split("@")[0]);
        localStorage.setItem("ielts_local_user_email", userEmail);
        localStorage.setItem("ielts_local_authenticated", "true");

        setUser({
          uid: userId,
          displayName: name || userEmail.split("@")[0],
          isAnonymous: false,
          email: userEmail,
          photoURL: finalUser.user_metadata?.avatar_url || null,
          subscriptionStatus: isAdminAcc ? "premium" : "free",
          unlocked_test_id: 1
        });
      }

      return finalUser;
    } catch (e: any) {
      console.warn("signInWithEmail main authentication note:", e);

      // Check if error is password mismatch
      if (e.message?.includes("Invalid password") || e.message?.includes("Incorrect password")) {
        throw e;
      }
      
      // FALLBACK TO LOCAL AUTHENTICATED STATE TO BYPASS NETWORK / AUTH RATE LIMITS
      const cleanEmail = email.trim().toLowerCase();
      const isAdminAccount = checkIsAdmin(cleanEmail);

      if (isAdminAccount) {
        const verifyRes = await fetch("/api/auth/verify-admin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: cleanEmail, password: password?.trim() })
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok || !verifyData.success || verifyData.isAdmin === false) {
          throw new Error(verifyData.error || "Invalid password for Admin account. Please enter the correct password.");
        }
      }

      const fallbackUserId = isAdminAccount ? `admin_${cleanEmail.replace(/[^a-z0-9]/g, "_")}` : `student_${cleanEmail.replace(/[^a-z0-9]/g, "_")}`;
      localStorage.setItem("ielts_local_user_id", fallbackUserId);
      localStorage.setItem("ielts_candidate_name", name);
      localStorage.setItem("ielts_local_user_email", cleanEmail);
      localStorage.setItem("ielts_local_authenticated", "true");
      
      if (mobile) {
        localStorage.setItem("ielts_mobile_number", mobile);
        setMobileNumberState(mobile);
      }
      if (band) {
        localStorage.setItem("ielts_target_band", band);
        setTargetBandState(band);
      }
      if (dateStr) {
        localStorage.setItem("ielts_exam_date", dateStr);
        setExamDateState(dateStr);
      }
      
      setCandidateNameState(name);
      setIsGuestMode(false); // Mark as verified student/admin!
      
      const freeMockUsed = localStorage.getItem("ielts_guest_free_mock_used") === "true";
      const guestChoice = localStorage.getItem("ielts_guest_unlocked_id");
      const guestUnlockedId = freeMockUsed ? (guestChoice ? parseInt(guestChoice) : 999) : null;

      setUser({
        uid: fallbackUserId,
        displayName: name,
        isAnonymous: false,
        email: cleanEmail,
        photoURL: null,
        subscriptionStatus: isAdminAccount ? "premium" : (localStorage.getItem("ielts_guest_subscription_status") || "free"),
        unlocked_test_id: guestUnlockedId
      });
      
      return { id: fallbackUserId, email: cleanEmail, user_metadata: { full_name: name, mobile_number: mobile, target_band: band, exam_date: dateStr } };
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
  const signUpWithEmail = async (email: string, password: string, fullName: string) => {
    setAuthLoading(true);
    try {
      const data = await authService.signUpWithEmailAndPassword(email, password, fullName);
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

    if (!isGuestMode) {
      try {
        await subscriptionService.upgradeUserPlan(user.uid, plan);
        // Refresh local profile
        const updatedProfile = await authService.getUserProfile(user.uid);
        if (updatedProfile) setProfile(updatedProfile);
      } catch (error) {
        console.warn("Supabase plan upgrade failed:", error);
      }
    } else {
      // In guest mode, save to localStorage
      localStorage.setItem("ielts_guest_subscription_status", plan.toLowerCase());
    }

    // Trigger automated email confirmation alerts in the background
    try {
      let amountStr = "৳ 3,000 BDT";
      if (plan.toLowerCase() === "monthly") {
        amountStr = "৳ 1,200 BDT";
      } else if (plan.toLowerCase() === "premium" || plan.toLowerCase() === "pro") {
        amountStr = "৳ 3,000 BDT";
      } else if (plan.toLowerCase() === "academic") {
        amountStr = "৳ 4,500 BDT";
      }

      const paymentMethodStr = localStorage.getItem("ptc_payment_method") || "bKash / Nagad / Wallet";
      const walletNumberStr = localStorage.getItem("ptc_wallet_number") || "";

      fetch("/api/notify-purchase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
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

    if (!isGuestMode) {
      try {
        localStorage.setItem(`ielts_unlocked_test_choice_${user.uid}`, testId.toString());
        await authService.markFreeMockUsed(user.uid);
        const updatedProfile = await authService.getUserProfile(user.uid);
        if (updatedProfile) setProfile(updatedProfile);
      } catch (error) {
        console.warn("Supabase free mock mark failed:", error);
      }
    } else {
      localStorage.setItem("ielts_guest_free_mock_used", "true");
      localStorage.setItem("ielts_guest_unlocked_id", testId.toString());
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
        console.warn("Supabase profile name save failed:", error);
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
    const userId = user?.uid || "guest_user";
    const userEmail = user?.email || localStorage.getItem("ielts_local_user_email") || "candidate@ptcielts.com";

    // Save to LocalStorage fallback first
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
      console.warn("LocalStorage save score fallback failed:", e);
    }

    // Save via resultsService (Express server + Supabase DB)
    try {
      let moduleName: "Listening" | "Reading" | "Writing" | "Speaking" = "Listening";
      const lowerTest = score.testName.toLowerCase();
      if (lowerTest.includes("reading")) moduleName = "Reading";
      else if (lowerTest.includes("writing")) moduleName = "Writing";
      else if (lowerTest.includes("speaking")) moduleName = "Speaking";

      await resultsService.saveMockResult({
        user_id: userId,
        email: userEmail,
        testName: score.testName,
        module: moduleName,
        score: score.correct,
        band: score.band,
        perc: score.perc,
        submitted_at: score.date ? new Date(score.date).toISOString() : new Date().toISOString()
      });
    } catch (error) {
      console.warn("saveMockResult failed:", error);
    }
  };

  /**
   * Fetch Scores
   */
  const fetchScores = async (): Promise<ScoreData[]> => {
    if (!user) return [];

    const userEmail = user.email || localStorage.getItem("ielts_local_user_email") || "";

    try {
      const results = await resultsService.getMockResults(user.uid, userEmail);
      if (results.length > 0) {
        return results.map(item => ({
          testName: item.testName || `IELTS Academic - ${item.module} Practice`,
          date: item.submitted_at ? new Date(item.submitted_at).toLocaleDateString() : new Date().toLocaleDateString(),
          correct: item.score,
          band: item.band,
          perc: item.perc ?? Math.round((item.score / 40) * 100)
        }));
      }
    } catch (error) {
      console.warn("fetchScores failed, falling back:", error);
    }

    // LocalStorage Fallback
    try {
      const localScoresStr = localStorage.getItem("ielts_local_scores") || "[]";
      return JSON.parse(localScoresStr);
    } catch (e) {
      console.warn("LocalStorage fetch scores fallback failed:", e);
      return [];
    }
  };

  /**
   * Save Active Progress
   */
  const saveProgress = async (progress: ProgressData) => {
    if (!user) return;
    await resultsService.saveProgress(user.uid, progress);
  };

  /**
   * Fetch Active Progress
   */
  const fetchProgress = async (testId: number): Promise<ProgressData | null> => {
    if (!user) return null;
    return await resultsService.fetchProgress(user.uid, testId);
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
