import React, { useState, useEffect } from "react";
import { 
  GraduationCap, 
  Clock, 
  Sparkles, 
  ThumbsUp, 
  Plus, 
  MessageSquare, 
  Award, 
  BookOpen, 
  PenTool, 
  Mic, 
  Volume2, 
  CheckCircle2, 
  AlertCircle,
  Lock 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CourseRequest {
  id: string;
  title: string;
  category: string;
  requestedBy: string;
  votes: number;
  votedBy: string[];
}

interface AcademyCoursesProps {
  candidateName: string;
  candidateEmail: string;
  isPremium: boolean;
  onUpgradeClick?: () => void;
}

export default function AcademyCourses({
  candidateName,
  candidateEmail,
  isPremium,
  onUpgradeClick
}: AcademyCoursesProps) {
  if (!isPremium) {
    return (
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 md:p-12 text-center max-w-3xl mx-auto my-8 shadow-sm space-y-6">
        <div className="h-16 w-16 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/20">
          <Lock className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-mono font-extrabold uppercase tracking-widest text-amber-600 dark:text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
            PREMIUM FEATURE LOCKED
          </span>
          <h3 className="font-serif text-2xl font-black text-stone-900 dark:text-stone-100">
            Academy Courses Locked
          </h3>
          <p className="text-sm text-stone-600 dark:text-stone-400 font-serif leading-relaxed max-w-lg mx-auto">
            Structured Academy Courses, video masterclasses, and topic request channels are locked for Free members. Upgrade to Premium to gain full access to all structured masterclasses and lesson materials.
          </p>
        </div>
        <button
          onClick={onUpgradeClick}
          className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer inline-flex items-center gap-2"
        >
          <Sparkles className="h-4 w-4" />
          <span>Upgrade to Unlock Academy Courses</span>
        </button>
      </div>
    );
  }
  const [requests, setRequests] = useState<CourseRequest[]>([]);
  const [newTopic, setNewTopic] = useState("");
  const [newCategory, setNewCategory] = useState("Writing");
  const [submitting, setSubmitting] = useState(false);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [successMsg, setSuccessMsg] = useState("");

  // Upcoming structured premium courses list
  const upcomingCourses = [
    {
      id: "course-1",
      title: "IELTS Writing Masterclass (Band 8.5 Course)",
      desc: "Master Task 1 (Academic & General charts) and Task 2 complex thesis arguments. Complete with band 9 sample essays and cohesive linkers sheets.",
      icon: PenTool,
      category: "Writing",
      status: "Releasing August 2026",
      badge: "Pre-Production",
      color: "from-blue-600 to-indigo-600",
      lessonsCount: 18,
      duration: "12 hours video lectures"
    },
    {
      id: "course-2",
      title: "IELTS Speaking Confidence Accelerator",
      desc: "Overcome exam hesitation! Structured video answers for Speaking Parts 1, 2, and 3 cue cards, natural accent templates, and real peer practice mocks.",
      icon: Mic,
      category: "Speaking",
      status: "In Development",
      badge: "In Production",
      color: "from-emerald-600 to-teal-500",
      lessonsCount: 15,
      duration: "8 hours interactive drills"
    },
    {
      id: "course-3",
      title: "Listening & Reading Speed-Reading Tactics",
      desc: "Learn to skim, scan, and locate information in dense Academic reading passages. Learn distraction-avoidance heuristics for Listening Sections 3 & 4.",
      icon: BookOpen,
      category: "Reading & Listening",
      status: "Releasing Soon",
      badge: "Syllabus Completed",
      color: "from-purple-600 to-pink-500",
      lessonsCount: 22,
      duration: "15 hours review exercises"
    }
  ];

  // Fetch course requests
  const fetchRequests = () => {
    fetch("/api/courses/requests")
      .then(res => res.json())
      .then(data => {
        if (data.success && data.requests) {
          // Sort requests by votes descending
          const sorted = [...data.requests].sort((a, b) => b.votes - a.votes);
          setRequests(sorted);

          // Find which items the current user has already voted for
          const email = candidateEmail || "guest@ptcielts.com";
          const voted = sorted
            .filter(r => r.votedBy && r.votedBy.includes(email))
            .map(r => r.id);
          setVotedIds(voted);
        }
      })
      .catch(err => {
        console.warn("Failed to fetch course requests:", err);
      });
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Submit custom request
  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopic.trim()) return;

    setSubmitting(true);
    setSuccessMsg("");

    try {
      const res = await fetch("/api/courses/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTopic,
          category: newCategory,
          requestedBy: candidateName || "IELTS Candidate",
          userEmail: candidateEmail || "guest@ptcielts.com"
        })
      });

      const data = await res.json();
      if (data.success && data.requests) {
        const sorted = [...data.requests].sort((a, b) => b.votes - a.votes);
        setRequests(sorted);
        setNewTopic("");
        setSuccessMsg("Topic request registered successfully!");
        
        // Auto-vote for their own new topic
        const email = candidateEmail || "guest@ptcielts.com";
        const newReqId = sorted.find(r => r.title === newTopic)?.id;
        if (newReqId) {
          setVotedIds(prev => [...prev, newReqId]);
        }

        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch (err) {
      console.warn("Failed to submit topic request:", err);
    } finally {
      setSubmitting(false);
    }
  };

  // Toggle vote on a topic request
  const handleVoteToggle = async (requestId: string) => {
    const email = candidateEmail || "guest@ptcielts.com";
    
    // Optimistic state update
    const isVoted = votedIds.includes(requestId);
    if (isVoted) {
      setVotedIds(prev => prev.filter(id => id !== requestId));
      setRequests(prev => prev.map(r => r.id === requestId ? { ...r, votes: Math.max(0, r.votes - 1) } : r));
    } else {
      setVotedIds(prev => [...prev, requestId]);
      setRequests(prev => prev.map(r => r.id === requestId ? { ...r, votes: r.votes + 1 } : r));
    }

    try {
      const res = await fetch("/api/courses/requests/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          userEmail: email
        })
      });
      const data = await res.json();
      if (data.success && data.requests) {
        const sorted = [...data.requests].sort((a, b) => b.votes - a.votes);
        setRequests(sorted);
      }
    } catch (err) {
      console.warn("Vote synchronization failed:", err);
    }
  };

  return (
    <div className="space-y-8 font-sans text-stone-800 dark:text-stone-100">
      
      {/* Academy Intro Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-blue-900 via-indigo-900 to-stone-950 p-6 md:p-8 text-white overflow-hidden border border-blue-800/40 shadow-sm text-left">
        {/* Abstract background blobs */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-72 w-72 bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-72 w-72 bg-indigo-500/10 rounded-full blur-3xl"></div>

        <div className="relative max-w-2xl z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 border border-amber-500/30 text-amber-300 uppercase tracking-wider mb-4 animate-pulse">
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            Active Academic Pipeline
          </span>
          <h2 className="font-serif font-black text-2xl md:text-3xl text-white tracking-tight leading-tight">
            PTC IELTS Video Academy
          </h2>
          <p className="text-xs md:text-sm text-stone-300 mt-2.5 leading-relaxed">
            We are designing a series of hyper-focused video masterclasses, interactive workbook drills, and vocabulary sheets led by senior IELTS advisors. These curriculum segments are currently under active production.
          </p>

          {/* Development Roadmap progress bar */}
          <div className="mt-6 pt-5 border-t border-white/10">
            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-stone-400 uppercase">
              <span>Roadmap: Syllabus & Asset Prep</span>
              <span>Releasing soon • 65% Completed</span>
            </div>
            <div className="h-2 bg-white/10 rounded-full mt-2 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-400 rounded-full" style={{ width: "65%" }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* 1. Upcoming Courses List Grid */}
      <div className="space-y-4">
        <div className="text-left">
          <h3 className="font-serif font-black text-lg text-stone-900 dark:text-stone-50">
            Official Course Catalog
          </h3>
          <p className="text-[11px] text-stone-500 dark:text-stone-400">
            These comprehensive masterclasses are under development and will be included in the Premium Pass subscription.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {upcomingCourses.map((course) => {
            const Icon = course.icon;
            return (
              <div 
                key={course.id}
                className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/80 overflow-hidden flex flex-col justify-between hover:border-blue-300 dark:hover:border-stone-750 hover:shadow-xs transition-all duration-300 text-left"
              >
                <div className="p-5">
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${course.color} text-white flex items-center justify-center shadow-xs mb-4`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  
                  <span className="text-[9px] font-mono font-bold tracking-wider text-blue-600 dark:text-sky-400 uppercase">
                    {course.category}
                  </span>
                  
                  <h4 className="font-serif font-black text-sm text-stone-900 dark:text-stone-100 leading-tight mt-1">
                    {course.title}
                  </h4>
                  
                  <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
                    {course.desc}
                  </p>
                </div>

                <div className="p-4 bg-stone-50 dark:bg-stone-900/40 border-t border-stone-100 dark:border-stone-850 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-[8px] font-mono text-stone-400 uppercase leading-none">Lessons</span>
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-300 mt-1">{course.lessonsCount} chapters</span>
                  </div>
                  <div className="flex flex-col text-right">
                    <span className="text-[8px] font-mono text-stone-400 uppercase leading-none">Status</span>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-sky-400 mt-1 flex items-center gap-1">
                      <Clock className="h-3 w-3 shrink-0" />
                      {course.badge}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Interactive Topic Voter / Request section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        
        {/* Left column: request a custom topic form */}
        <div className="md:col-span-1 bg-stone-50 dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800 p-5 rounded-2xl text-left h-fit">
          <div className="flex items-center space-x-2">
            <span className="p-1 rounded-lg bg-blue-100 dark:bg-stone-800 text-blue-700 dark:text-sky-400">
              <GraduationCap className="h-4 w-4" />
            </span>
            <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wide">
              Request Lesson Topic
            </h4>
          </div>
          <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-1.5 leading-relaxed">
            Is there a specific IELTS concept, grammar hurdle, or speaking cue card you want designed? Submit it here. Popular topics will be expedited first!
          </p>

          <form onSubmit={handleRequestSubmit} className="mt-4 space-y-3.5">
            <div>
              <label className="text-[10px] font-mono font-bold uppercase text-stone-400 block mb-1">Lesson Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs px-3 py-2 text-stone-800 dark:text-stone-100 focus:outline-hidden focus:border-blue-500"
              >
                <option value="Writing">Writing Task 1 & 2</option>
                <option value="Speaking">Speaking Part 1,2,3</option>
                <option value="Reading">Academic Reading Passages</option>
                <option value="Listening">Academic Listening Section</option>
                <option value="Vocabulary">Academic Lexis / Grammar</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono font-bold uppercase text-stone-400 block mb-1">Topic Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Map Comparison structural verbs"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                className="w-full bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs px-3 py-2 text-stone-800 dark:text-stone-100 focus:outline-hidden focus:border-blue-500 placeholder-stone-400"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !newTopic.trim()}
              className="w-full cursor-pointer bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-bold py-2.5 rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
            >
              <Plus className="h-4 w-4" />
              {submitting ? "Submitting..." : "Submit Topic Proposal"}
            </button>
          </form>

          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 p-2 bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-100 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-400 text-[10px] font-semibold rounded-lg flex items-center gap-1.5"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
              <span>{successMsg}</span>
            </motion.div>
          )}
        </div>

        {/* Right column: popular upvote list */}
        <div className="md:col-span-2 bg-white dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800/80 p-5 rounded-2xl text-left flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-bold text-stone-900 dark:text-stone-100 uppercase tracking-wide flex items-center gap-1.5">
              <Award className="h-4 w-4 text-amber-500" />
              <span>Student Topic Demands</span>
            </h4>
            <span className="text-[9px] font-mono text-stone-400">
              {requests.length} Proposals
            </span>
          </div>
          <p className="text-[10px] text-stone-500 dark:text-stone-400 leading-relaxed mb-4">
            Upvote topic proposals made by fellow candidates to tell our educators what video modules you need first.
          </p>

          {/* Upvote lists */}
          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-72 pr-1">
            {requests.map((req) => {
              const isVoted = votedIds.includes(req.id);
              return (
                <div 
                  key={req.id}
                  className="p-3 bg-stone-50 dark:bg-stone-950 border border-stone-150 dark:border-stone-850 rounded-xl flex items-center justify-between gap-4 hover:border-stone-200 transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[8px] font-mono font-bold bg-blue-500/10 text-blue-700 dark:text-sky-400 px-1.5 py-0.2 rounded border border-blue-500/15">
                        {req.category}
                      </span>
                      <span className="text-[8px] text-stone-400 font-mono">
                        by {req.requestedBy.replace("_IELTS8", "")}
                      </span>
                    </div>
                    <h5 className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate mt-1">
                      {req.title}
                    </h5>
                  </div>

                  <button
                    onClick={() => handleVoteToggle(req.id)}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 transition cursor-pointer text-[11px] font-bold ${
                      isVoted
                        ? "bg-emerald-500 text-white border-emerald-500 shadow-xs"
                        : "bg-white dark:bg-stone-900 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-850"
                    }`}
                  >
                    <ThumbsUp className={`h-3 w-3 shrink-0 ${isVoted ? "text-white" : "text-stone-400"}`} />
                    <span>{req.votes}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
