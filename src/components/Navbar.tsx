import React, { useState, useEffect } from "react";
import { Clock, FileText, Menu, Sun, Moon, CheckCircle, Maximize2, Minimize2, MoreVertical, Cloud, LogOut, AlertTriangle, X, LayoutGrid, Award } from "lucide-react";
import { useSupabase } from "../context/SupabaseContext";
import { ProfileAvatarWithCrown } from "./CrownBadge";

interface NavbarProps {
  activePassage?: number;
  setActivePassage?: (val: number) => void;
  timeLeft?: number;
  setTimeLeft?: React.Dispatch<React.SetStateAction<number>>;
  isSubmitted?: boolean;
  onSubmit?: () => void;
  darkMode: boolean;
  setDarkMode?: (val: boolean) => void;
  totalAnswered?: number;
  totalQuestions?: number;
  onViewResults?: () => void;
  onBackToMenu?: () => void;
  candidateName?: string;
  onNotesClick?: () => void;
  onReviewClick?: () => void;
  onOptionsClick?: () => void;
  isFullscreen: boolean;
  toggleFullscreen: () => void;
  hideNotes?: boolean;
  hideReview?: boolean;
  titleBadge?: string;
  subBadge?: string;
  submitButtonText?: string;
  submitButtonColorClass?: string;
  onExitRoom?: () => void;
  hideTimer?: boolean;
  customCenter?: React.ReactNode;
}

export default function Navbar({
  activePassage = 0,
  setActivePassage = () => {},
  timeLeft = 0,
  setTimeLeft,
  isSubmitted = false,
  onSubmit,
  darkMode,
  setDarkMode,
  totalAnswered = 0,
  totalQuestions = 40,
  onViewResults,
  onBackToMenu,
  onNotesClick,
  onReviewClick,
  onOptionsClick,
  isFullscreen,
  toggleFullscreen,
  hideNotes = false,
  hideReview = false,
  titleBadge,
  subBadge,
  submitButtonText,
  submitButtonColorClass,
  onExitRoom,
  hideTimer = false,
  customCenter,
}: NavbarProps) {
  const [isClockVisible, setIsClockVisible] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const { user, candidateName, setCandidateName, signIn, signInAsGuest, signOut, equippedCrown, candidateAvatar } = useSupabase();

  // Format seconds to MM : SS with spaces around colon
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")} : ${secs.toString().padStart(2, "0")}`;
  };

  return (
    <header className="border-b border-blue-100/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md transition-colors duration-200 select-none sticky top-0 z-40 shadow-2xs">
      <div className="mx-auto max-w-[1600px] px-6 py-2.5 grid grid-cols-3 items-center">
        
        {/* Left Side: Candidate Info & Supabase Cloud Sync Auth */}
        <div className="flex items-center space-x-3 text-slate-700 dark:text-slate-300 relative">
          {user ? (
            <div className="relative flex items-center space-x-2">
              {/* Profile Dropdown Trigger */}
              <button
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center space-x-2.5 p-1.5 rounded-xl hover:bg-blue-50/80 dark:hover:bg-slate-800/80 border border-transparent hover:border-blue-200/50 dark:hover:border-slate-700/60 transition-all cursor-pointer"
                title="View user profile and sync state"
              >
                <ProfileAvatarWithCrown
                  equippedCrown={equippedCrown}
                  name={candidateName || user.displayName || "User"}
                  photoURL={candidateAvatar || user?.photoURL}
                  size="sm"
                />
                <div className="flex flex-col items-start text-left">
                  <span className="font-bold text-xs text-slate-900 dark:text-slate-100 font-sans truncate max-w-[130px]">
                    {candidateName || user.displayName || (user.isAnonymous ? "Guest Candidate" : "Candidate User")}
                  </span>
                  {user.isAnonymous ? (
                    <span className="text-[9.5px] font-mono font-bold text-amber-600 dark:text-amber-400 flex items-center">
                      <Cloud className="h-2.5 w-2.5 mr-1" /> Saved Locally
                    </span>
                  ) : (
                    <span className="text-[9.5px] font-mono font-bold text-blue-600 dark:text-sky-400 flex items-center">
                      <Cloud className="h-2.5 w-2.5 mr-1 animate-pulse" /> Cloud Synced
                    </span>
                  )}
                </div>
              </button>

              {/* Profile Dropdown Menu */}
              {isProfileOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsProfileOpen(false)}
                  />
                  <div className="absolute top-10 left-0 w-64 rounded-xl border border-stone-250 bg-white p-4 shadow-lg dark:border-stone-700 dark:bg-stone-900 z-50">
                    <div className="flex items-center space-x-3 border-b border-stone-100 pb-3 dark:border-stone-800">
                      <ProfileAvatarWithCrown
                        equippedCrown={equippedCrown}
                        name={candidateName || user.displayName || "User"}
                        photoURL={candidateAvatar || user?.photoURL}
                        size="md"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-sm text-stone-850 dark:text-stone-100 truncate">
                          {candidateName || user.displayName || (user.isAnonymous ? "Guest Candidate" : "Candidate User")}
                        </span>
                        <span className="text-xs text-stone-500 dark:text-stone-400 truncate font-mono">
                          {user.isAnonymous ? "Guest Cloud Session" : user.email}
                        </span>
                      </div>
                    </div>
                    
                    {/* User profile name editing */}
                    <div className="mt-3">
                      <label className="block text-[10px] font-bold text-stone-500 uppercase tracking-wider mb-1 dark:text-stone-400">
                        Edit Candidate Name
                      </label>
                      <input
                        type="text"
                        value={candidateName}
                        onChange={(e) => setCandidateName(e.target.value)}
                        placeholder="Enter candidate name..."
                        className="w-full rounded border border-stone-300 px-2.5 py-1 text-xs bg-stone-50 dark:bg-stone-850 dark:border-stone-700 dark:text-stone-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between">
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-medium flex items-center">
                        <Cloud className="h-3 w-3 mr-1" /> Cloud Sync Active
                      </span>
                      <button
                        onClick={async () => {
                          setIsProfileOpen(false);
                          await signOut();
                        }}
                        className="flex items-center space-x-1 text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-450 dark:hover:text-red-400 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={async () => {
                try {
                  setAuthError(null);
                  await signIn();
                } catch (e: any) {
                  console.error("Sign in failed:", e);
                  let message = "An unexpected error occurred during Google Sign-In with Supabase. Please try again.";
                  if (e && e.message) {
                    if (e.message.includes("popup_blocked_by_browser")) {
                      message = "The Google Sign-In popup was blocked by your browser. Please allow popups for this site, or click the 'Open in New Tab' button in the top right to log in.";
                    } else if (e.message.includes("popup_closed_by_user")) {
                      message = "The Google Sign-In popup was closed or blocked. Because this preview window is running inside a cross-origin iframe (AI Studio sandbox), standard browser tracking protections block popup communications. To fix this: click 'Open in New Tab' on the top-right of your preview pane to log in smoothly.";
                    } else {
                      message = `${e.message || String(e)}`;
                    }
                  }
                  setAuthError(message);
                  setShowErrorModal(true);
                }
              }}
              className="flex items-center space-x-1.5 border border-stone-300 dark:border-stone-700 rounded bg-white hover:bg-stone-50 dark:bg-stone-850 dark:hover:bg-stone-800 px-2.5 py-1 text-xs font-semibold text-stone-700 dark:text-stone-300 transition cursor-pointer"
              title="Sign in with Google to sync your IELTS scores and progress to the cloud"
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span>Cloud Sync</span>
            </button>
          )}
          {/* Module Title / Stage Badges */}
          {titleBadge && (
            <div className="hidden md:flex items-center space-x-2 pl-3 border-l border-slate-200 dark:border-slate-750">
              <span className="font-serif font-black text-xs text-slate-800 dark:text-slate-200 whitespace-nowrap">
                {titleBadge}
              </span>
              {subBadge && (
                <>
                  <span className="text-slate-300 dark:text-slate-600">•</span>
                  <span className="text-[10px] text-blue-600 dark:text-sky-400 font-mono font-bold uppercase tracking-wider bg-blue-50 dark:bg-slate-800 px-2 py-0.5 rounded border border-blue-200/50 dark:border-slate-700 whitespace-nowrap">
                    {subBadge}
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Center Side: Beautiful Timer Capsule Pill */}
        <div className="justify-self-center flex items-center space-x-2.5">
          {customCenter ? (
            customCenter
          ) : !hideTimer ? (
            <>
              <div className="flex items-center space-x-2.5 rounded-full border border-blue-500/30 bg-blue-50/50 dark:bg-slate-800/60 px-4 py-1.5 text-sm transition-all shadow-2xs backdrop-blur-sm">
                <Clock className="h-4 w-4 text-blue-600 dark:text-sky-400 animate-pulse" />
                <span className="font-mono text-base font-extrabold text-slate-900 dark:text-slate-100 tracking-tight min-w-[70px] text-center">
                  {isSubmitted ? "Submitted" : isClockVisible ? formatTime(timeLeft) : "-- : --"}
                </span>
              </div>
              {!isSubmitted && (
                <button
                  onClick={() => setIsClockVisible(!isClockVisible)}
                  className="text-[10px] font-mono uppercase tracking-wider font-bold bg-slate-100/80 border border-slate-200 dark:bg-slate-800 dark:border-slate-700 px-2.5 py-1 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-sky-400 transition cursor-pointer shrink-0"
                  title={isClockVisible ? "Hide countdown clock" : "Show countdown clock"}
                >
                  {isClockVisible ? "Hide" : "Show"}
                </button>
              )}
            </>
          ) : null}
        </div>

        {/* Right Side: Control Buttons and Menu */}
        <div className="justify-self-end flex items-center space-x-2">
          {/* Exit / Leave Room Button if provided */}
          {onExitRoom && (
            <button
              onClick={onExitRoom}
              className="flex items-center space-x-1.5 border border-slate-200/80 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-850 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:border-rose-300/50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer shadow-3xs"
              title="Leave Room"
            >
              <LogOut className="h-3.5 w-3.5 text-rose-500 shrink-0" />
              <span className="hidden sm:inline">Leave Room</span>
            </button>
          )}

          {/* Notes Button */}
          {!hideNotes && (
            <button
              onClick={onNotesClick}
              className="flex items-center border border-slate-200/80 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-850 hover:bg-blue-50/60 dark:hover:bg-slate-800 hover:border-blue-300/50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer shadow-3xs"
              title="Studying Notes"
            >
              <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-sky-400 mr-1.5 shrink-0" />
              <span>Notes</span>
            </button>
          )}

          {/* Review Button */}
          {!hideReview && (
            <button
              onClick={onReviewClick}
              className="flex items-center border border-slate-200/80 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-850 hover:bg-blue-50/60 dark:hover:bg-slate-800 hover:border-blue-300/50 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 transition cursor-pointer shadow-3xs"
              title="Review questions statuses"
            >
              <span>Review</span>
            </button>
          )}

          {/* Theme & Fullscreen toggles */}
          {setDarkMode && (
            <button
              onClick={() => setDarkMode(!darkMode)}
              aria-label="Toggle dark mode"
              className="rounded-xl p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 dark:text-slate-300 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
              title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>
          )}

          <button
            onClick={toggleFullscreen}
            className="rounded-xl p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 dark:text-slate-300 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
            title={isFullscreen ? "Exit Full Screen" : "Enter Full Screen"}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4 text-red-500" /> : <Maximize2 className="h-4 w-4" />}
          </button>

          {/* Submit Action or Submitted Control Buttons */}
          {!isSubmitted ? (
            onSubmit ? (
              <button
                onClick={onSubmit}
                className={`rounded-xl ${submitButtonColorClass || "bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 hover:from-blue-800 hover:to-indigo-700"} px-4 py-2 text-xs font-black text-white shadow-xs transition-all cursor-pointer font-sans tracking-wide uppercase border border-blue-400/20 active:scale-95`}
                id="submit-test-header-btn"
              >
                {submitButtonText || "Submit Test"}
              </button>
            ) : onBackToMenu ? (
              <button
                onClick={onBackToMenu}
                className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-100 text-xs font-bold font-sans transition-all cursor-pointer border border-slate-300 dark:border-slate-700 shadow-2xs active:scale-95"
                title="Return to Main Dashboard / Menu"
              >
                <LayoutGrid className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300 shrink-0" />
                <span className="whitespace-nowrap">Back to Menu</span>
              </button>
            ) : null
          ) : (
            <div className="flex items-center space-x-2">
              {onBackToMenu && (
                <button
                  onClick={onBackToMenu}
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-100 text-xs font-bold font-sans transition-all cursor-pointer border border-slate-300 dark:border-slate-700 shadow-2xs active:scale-95"
                  title="Return to Main Dashboard / Menu"
                  id="navbar-back-to-menu-btn"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300 shrink-0" />
                  <span className="whitespace-nowrap">Back to Menu</span>
                </button>
              )}
              {onViewResults && (
                <button
                  onClick={onViewResults}
                  className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white text-xs font-bold font-sans transition-all cursor-pointer shadow-xs border border-blue-400/30 active:scale-95"
                  title="View Score Evaluation Report"
                  id="navbar-score-report-btn"
                >
                  <Award className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                  <span className="whitespace-nowrap">Score Report</span>
                </button>
              )}
            </div>
          )}

          {/* More Options / Three-Line Menu on far right */}
          {onOptionsClick && (
            <button
              onClick={onOptionsClick}
              className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-800 rounded transition cursor-pointer text-stone-600 dark:text-stone-400 shrink-0"
              title="More Options Menu"
            >
              <Menu className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Supabase Sign-In Error Diagnostic Modal */}
      {showErrorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-stone-250 bg-white p-6 shadow-xl dark:border-stone-700 dark:bg-stone-900 transition-all animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-2.5 text-amber-650 dark:text-amber-400 animate-pulse">
                <AlertTriangle className="h-5.5 w-5.5 shrink-0" />
                <h3 className="text-sm font-bold font-sans">Preview Cloud Sync Solution</h3>
              </div>
              <button
                onClick={() => setShowErrorModal(false)}
                className="rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-300 transition cursor-pointer"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <div className="mt-3 space-y-2">
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed font-sans">
                Due to cross-origin tracking blockages in standard browser preview panes (iframes), Google Sign-In popups can close prematurely. You can easily fix or bypass this using these solutions:
              </p>
              
              <div className="rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 p-3 text-xs font-mono text-stone-700 dark:text-stone-300 break-words leading-normal max-h-[100px] overflow-y-auto font-medium">
                {authError}
              </div>
              
              <div className="text-xs font-semibold text-stone-800 dark:text-stone-200 pt-1 font-sans">
                👉 Recommended Action Options:
              </div>
              
              <ul className="text-xs text-stone-550 dark:text-stone-400 list-disc list-inside space-y-1 font-sans">
                <li><strong className="text-stone-750 dark:text-stone-300">Open in New Tab</strong>: Bypasses the iframe completely, letting Google login work seamlessly!</li>
                <li><strong className="text-stone-750 dark:text-stone-300">Guest Practice Mode</strong>: Lets you practice immediately with answers saved safely on this device.</li>
                <li><strong className="text-stone-750 dark:text-stone-300">Local Mode</strong>: Lets you practice offline saving only to your current browser storage.</li>
              </ul>
            </div>

            <div className="mt-5 pt-3 border-t border-stone-150 dark:border-stone-800 flex flex-wrap gap-2 justify-end">
              <button
                onClick={() => {
                  setShowErrorModal(false);
                  window.open(window.location.href, '_blank');
                }}
                className="rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-800 px-3.5 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300 transition cursor-pointer"
              >
                Open in New Tab
              </button>
              <button
                onClick={async () => {
                  setShowErrorModal(false);
                  try {
                    await signInAsGuest();
                  } catch (err) {
                    console.error("Guest mode init fail:", err);
                  }
                }}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer"
              >
                Continue as Guest
              </button>
              <button
                onClick={() => setShowErrorModal(false)}
                className="rounded-lg bg-stone-900 hover:bg-stone-800 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-stone-900 px-3.5 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer"
              >
                Dismiss Offline
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
