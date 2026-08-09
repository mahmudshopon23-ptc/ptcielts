import React, { useState, useEffect, useRef } from "react";
import { 
  Hash, 
  MessageSquare, 
  Users, 
  Sparkles, 
  Send, 
  Lock, 
  UserCheck, 
  Volume2, 
  BookOpen, 
  PenTool, 
  Mic, 
  ShieldCheck, 
  VolumeX,
  PlusCircle,
  Clock,
  ThumbsUp,
  MessageCircle,
  HelpCircle,
  Camera,
  Upload,
  Image as ImageIcon,
  Edit3,
  User,
  Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { realtimeService, RealtimeStatus } from "../services/realtime";

interface CommunityMessage {
  id: string;
  channelId: string;
  senderName: string;
  senderEmail: string;
  senderAvatar: string;
  senderIsPremium: boolean;
  senderIsAdmin?: boolean;
  content: string;
  timestamp: string;
}

interface Member {
  name: string;
  email: string;
  avatar: string;
  isPremium: boolean;
  isAdmin: boolean;
  status: "online" | "idle" | "studying";
  statusText: string;
  targetBand: string;
}

interface CommunityHubProps {
  candidateName: string;
  candidateAvatar?: string;
  setCandidateAvatar?: (avatar: string) => void;
  candidateEmail: string;
  isPremium: boolean;
  onUpgradeClick: () => void;
  onOpenProfile?: () => void;
}

export default function CommunityHub({
  candidateName,
  candidateAvatar,
  setCandidateAvatar,
  candidateEmail,
  isPremium,
  onUpgradeClick,
  onOpenProfile
}: CommunityHubProps) {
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
            Community Hub Locked
          </h3>
          <p className="text-sm text-stone-600 dark:text-stone-400 font-serif leading-relaxed max-w-lg mx-auto">
            The Community Hub is locked for Free accounts. Upgrade to Premium to participate in student channels, live discussions, and teacher Q&A sessions.
          </p>
        </div>
        <button
          onClick={onUpgradeClick}
          className="px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer inline-flex items-center gap-2"
        >
          <Sparkles className="h-4 w-4" />
          <span>Upgrade to Unlock Community Hub</span>
        </button>
      </div>
    );
  }

  const [messages, setMessages] = useState<CommunityMessage[]>([]);
  const [activeChannel, setActiveChannel] = useState<string>("general-chat");
  const [activeDmUser, setActiveDmUser] = useState<Member | null>(null);
  const [typedMessage, setTypedMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [typingUser, setTypingUser] = useState<string | null>(null);
  const [dmMessages, setDmMessages] = useState<Record<string, CommunityMessage[]>>({});
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>("connecting");

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Pre-configured community member directory
  const communityMembers: Member[] = [
    { 
      name: "PTC IELTS Admin Team", 
      email: "ieltsptcofficial@gmail.com", 
      avatar: "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WEB%20LOGO.jpg", 
      isPremium: true, 
      isAdmin: true, 
      status: "online", 
      statusText: "Helping candidates 📝", 
      targetBand: "9.0" 
    },
    { 
      name: "Amina_IELTS8", 
      email: "amina@example.com", 
      avatar: "A", 
      isPremium: true, 
      isAdmin: false, 
      status: "online", 
      statusText: "Studying Reading Section 📖", 
      targetBand: "8.5" 
    },
    { 
      name: "Rohan_S", 
      email: "rohan@example.com", 
      avatar: "R", 
      isPremium: true, 
      isAdmin: false, 
      status: "online", 
      statusText: "Practicing Cue Cards 🎙️", 
      targetBand: "7.5" 
    },
    { 
      name: "Tariq_Ahmed", 
      email: "tariq@example.com", 
      avatar: "T", 
      isPremium: false, 
      isAdmin: false, 
      status: "studying", 
      statusText: "Drafting Writing Task 2 🖋️", 
      targetBand: "8.0" 
    },
    { 
      name: "Sarah_K", 
      email: "sarah@example.com", 
      avatar: "S", 
      isPremium: false, 
      isAdmin: false, 
      status: "idle", 
      statusText: "Coffee break ☕", 
      targetBand: "7.0" 
    },
    { 
      name: "Nabil_H", 
      email: "nabil@example.com", 
      avatar: "N", 
      isPremium: false, 
      isAdmin: false, 
      status: "online", 
      statusText: "Looking for Speaking Partner", 
      targetBand: "7.5" 
    },
  ];

  // Fetch messages from backend
  const fetchMessages = () => {
    fetch("/api/community/messages")
      .then(res => res.json())
      .then(data => {
        if (data.success && data.messages) {
          setMessages(prev => {
            // Deduplicate incoming messages with current state
            const map = new Map();
            prev.forEach(m => map.set(m.id, m));
            data.messages.forEach((m: CommunityMessage) => map.set(m.id, m));
            return Array.from(map.values());
          });
        }
        setLoading(false);
      })
      .catch(err => {
        console.warn("Failed to fetch community messages:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchMessages();

    // Subscribe to realtime status changes
    const unsubscribeStatus = realtimeService.onStatusChange(status => {
      setRealtimeStatus(status);
    });

    // Subscribe to incoming realtime messages
    const unsubscribeMessage = realtimeService.onMessage(newMsg => {
      setMessages(prev => {
        if (prev.some(m => m.id === newMsg.id)) return prev;
        return [...prev, newMsg];
      });
    });

    // Initialize Supabase realtime room channel
    realtimeService.initCommunityChannel(activeChannel);

    // Smart polling interval: 3s when fallback polling, 8s when connected as heartbeat
    const pollRate = realtimeStatus === "fallback_polling" || realtimeStatus === "disconnected" ? 3000 : 8000;
    const interval = setInterval(fetchMessages, pollRate);

    return () => {
      unsubscribeStatus();
      unsubscribeMessage();
      clearInterval(interval);
    };
  }, [activeChannel, realtimeStatus]);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeChannel, typingUser, activeDmUser, dmMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim()) return;

    const messageText = typedMessage;
    setTypedMessage("");

    const userAvatar = candidateAvatar || (candidateName || "U").charAt(0).toUpperCase();

    // If we are in Direct Message mode
    if (activeDmUser) {
      const dmKey = activeDmUser.email;
      const userDmMsg: CommunityMessage = {
        id: `dm-${Date.now()}`,
        channelId: `dm-${dmKey}`,
        senderName: candidateName || "You",
        senderEmail: candidateEmail || "guest@ptcielts.com",
        senderAvatar: userAvatar,
        senderIsPremium: isPremium,
        content: messageText,
        timestamp: new Date().toISOString()
      };

      // Add to local DMs
      setDmMessages(prev => ({
        ...prev,
        [dmKey]: [...(prev[dmKey] || []), userDmMsg]
      }));

      // Trigger simulated DM reply after a brief moment
      setTypingUser(activeDmUser.name);
      setTimeout(() => {
        const botDmReply: CommunityMessage = {
          id: `dm-reply-${Date.now()}`,
          channelId: `dm-${dmKey}`,
          senderName: activeDmUser.name,
          senderEmail: activeDmUser.email,
          senderAvatar: activeDmUser.avatar,
          senderIsPremium: activeDmUser.isPremium,
          content: `Hey! Thanks for messaging me 🤝 I'm currently practicing mock drills on PTC IELTS right now. Let's study together in the general channels or review essays in #writing-critique! Let's get that ${activeDmUser.targetBand} band score!`,
          timestamp: new Date().toISOString()
        };

        setDmMessages(prev => ({
          ...prev,
          [dmKey]: [...(prev[dmKey] || []), botDmReply]
        }));
        setTypingUser(null);
      }, 1500);

      return;
    }

    // Channel Message mode
    // Optimistic update
    const optimisticMsg: CommunityMessage = {
      id: `optimistic-${Date.now()}`,
      channelId: activeChannel,
      senderName: candidateName || "You",
      senderEmail: candidateEmail || "guest@ptcielts.com",
      senderAvatar: userAvatar,
      senderIsPremium: isPremium,
      content: messageText,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, optimisticMsg]);
    realtimeService.broadcastMessage(optimisticMsg);

    // If channel is writing-critique or speaking-partners, show peer typing simulation after 500ms
    if (activeChannel !== "announcements") {
      setTimeout(() => {
        const potentialTypers = {
          "writing-critique": "PTC IELTS Mentor",
          "speaking-partners": "Rohan_S",
          "general-chat": "Amina_IELTS8",
          "target-band-8": "Amina_IELTS8"
        };
        setTypingUser(potentialTypers[activeChannel as keyof typeof potentialTypers] || "Amina_IELTS8");
      }, 6000);
    }

    try {
      const res = await fetch("/api/community/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channelId: activeChannel,
          senderName: candidateName || "You",
          senderEmail: candidateEmail || "guest@ptcielts.com",
          senderAvatar: userAvatar,
          senderIsPremium: isPremium,
          content: messageText
        })
      });

      const data = await res.json();
      if (data.success && data.messages) {
        // Clear typing indicator early and sync messages
        setTypingUser(null);
        setMessages(data.messages);
      }
    } catch (err) {
      console.warn("Failed to dispatch message to server:", err);
    }
  };

  // Helper to pre-insert writing template
  const insertEssayTemplate = () => {
    setTypedMessage(
      "Topic: 'Some people argue that online education is superior to traditional schools.'\n\nMy introduction paragraph: "
    );
  };

  const activeChannelObj = {
    "announcements": { title: "announcements", desc: "Official updates, exam reminders, and platform newsletters from PTC IELTS." },
    "general-chat": { title: "general-chat", desc: "General study rooms, introductions, and daily candidate motivation." },
    "writing-critique": { title: "writing-critique", desc: "Paste your writing paragraphs or full essays. Type here and get a critique from peers!" },
    "speaking-partners": { title: "speaking-partners", desc: "Coordinate audio practice calls, exchange cue-cards, and find study buddies." },
    "target-band-8": { title: "target-band-8", desc: "Premium VIP room. Discussion of high-level lexical resources, idioms, and complex structures." },
  }[activeChannel] || { title: activeChannel, desc: "Community study room" };

  // Filter messages for active channel
  const filteredMessages = messages.filter(m => m.channelId === activeChannel);

  // Check if channel is VIP and locked
  const isVipLocked = activeChannel === "target-band-8" && !isPremium;

  return (
    <div id="community-hub-container" className="bg-stone-50 dark:bg-stone-950 rounded-3xl border border-stone-200/80 dark:border-stone-800/80 shadow-xs overflow-hidden flex flex-col md:flex-row h-[720px] max-w-full font-sans text-stone-800 dark:text-stone-100">
      
      {/* 1. Left Channel List (Segmented & Card-Based Layout) */}
      <div className="w-full md:w-68 bg-stone-100/95 dark:bg-stone-900/95 border-r border-stone-200/80 dark:border-stone-800 flex flex-col shrink-0">
        
        {/* Header Title Card */}
        <div className="p-3.5 bg-gradient-to-r from-blue-950 via-[#002147] to-indigo-950 text-white border-b border-blue-800/40 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="h-7 w-7 rounded-lg overflow-hidden bg-white/10 p-0.5 border border-white/20 shrink-0 flex items-center justify-center">
              <img 
                src="https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WEB%20LOGO.jpg" 
                alt="PTC Logo" 
                className="h-full w-full object-cover rounded" 
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="min-w-0 text-left">
              <span className="font-serif font-black text-xs text-white tracking-tight block truncate">
                PTC IELTS Plaza
              </span>
              <span className="text-[9px] font-mono text-sky-200/80 block truncate">
                Community & Practice Hub
              </span>
            </div>
          </div>
          <span className="flex items-center gap-1 bg-green-500/20 text-green-300 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full border border-green-500/30 shrink-0">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400 animate-pulse"></span>
            LIVE
          </span>
        </div>

        {/* Categories and Segment Cards */}
        <div className="flex-1 p-2.5 overflow-y-auto space-y-3 text-left">
          
          {/* SEGMENT 1: Official Announcements */}
          <div className="bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800/60 rounded-2xl p-2 shadow-3xs space-y-1">
            <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-blue-100/90 dark:bg-blue-900/60 text-blue-950 dark:text-blue-100 font-mono text-[9px] font-black uppercase tracking-wider">
              <div className="flex items-center gap-1.5">
                <Volume2 className="h-3 w-3 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>OFFICIAL ANNOUNCEMENTS</span>
              </div>
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-ping"></span>
            </div>
            <button
              onClick={() => { setActiveChannel("announcements"); setActiveDmUser(null); }}
              className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeChannel === "announcements" && !activeDmUser
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-stone-700 dark:text-stone-300 hover:bg-blue-100/60 dark:hover:bg-blue-900/40"
              }`}
            >
              <Hash className={`h-3.5 w-3.5 shrink-0 ${activeChannel === "announcements" && !activeDmUser ? "text-white" : "text-blue-500"}`} />
              <span className="truncate">#announcements</span>
              <span className={`ml-auto text-[8px] font-mono px-1.5 py-0.2 rounded font-black ${
                activeChannel === "announcements" && !activeDmUser ? "bg-blue-700 text-white" : "bg-blue-200/80 dark:bg-blue-800 text-blue-900 dark:text-blue-200"
              }`}>
                NEWS
              </span>
            </button>
          </div>

          {/* SEGMENT 2: Academic Study Rooms */}
          <div className="bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 rounded-2xl p-2 shadow-3xs space-y-1">
            <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-emerald-100/90 dark:bg-emerald-900/60 text-emerald-950 dark:text-emerald-100 font-mono text-[9px] font-black uppercase tracking-wider">
              <div className="flex items-center gap-1.5">
                <BookOpen className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>STUDY ROOMS</span>
              </div>
              <span className="text-[8px] font-mono font-bold bg-emerald-200 dark:bg-emerald-800 text-emerald-900 dark:text-emerald-100 px-1 rounded">3 Rooms</span>
            </div>
            {[
              { id: "general-chat", label: "general-chat", icon: MessageSquare, badge: "Lounge" },
              { id: "writing-critique", label: "writing-critique", icon: PenTool, badge: "Reviews" },
              { id: "speaking-partners", label: "speaking-partners", icon: Mic, badge: "Partners" }
            ].map((ch) => {
              const Icon = ch.icon;
              const isActive = activeChannel === ch.id && !activeDmUser;
              return (
                <button
                  key={ch.id}
                  onClick={() => { setActiveChannel(ch.id); setActiveDmUser(null); }}
                  className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-xs font-bold"
                      : "text-stone-700 dark:text-stone-300 hover:bg-emerald-100/60 dark:hover:bg-emerald-900/40"
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-white" : "text-emerald-600 dark:text-emerald-400"}`} />
                  <span className="truncate">#{ch.label}</span>
                  <span className={`ml-auto text-[8px] font-mono px-1.5 py-0.2 rounded font-bold ${
                    isActive ? "bg-emerald-700 text-white" : "bg-emerald-200/80 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200"
                  }`}>
                    {ch.badge}
                  </span>
                </button>
              );
            })}
          </div>

          {/* SEGMENT 3: VIP High Achievers */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50/80 dark:from-amber-950/30 dark:to-stone-900 border border-amber-300/80 dark:border-amber-700/60 rounded-2xl p-2 shadow-3xs space-y-1">
            <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-amber-200/80 dark:bg-amber-900/60 text-amber-950 dark:text-amber-100 font-mono text-[9px] font-black uppercase tracking-wider">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>VIP EXCLUSIVE</span>
              </div>
              <span className="text-[8px] font-extrabold bg-amber-500 text-white px-1.5 py-0.2 rounded">BAND 8+</span>
            </div>
            <button
              onClick={() => { setActiveChannel("target-band-8"); setActiveDmUser(null); }}
              className={`w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeChannel === "target-band-8" && !activeDmUser
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-xs"
                  : "text-amber-950 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-900/40"
              }`}
            >
              {isPremium ? (
                <Hash className={`h-3.5 w-3.5 shrink-0 ${activeChannel === "target-band-8" && !activeDmUser ? "text-white" : "text-amber-500"}`} />
              ) : (
                <Lock className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              )}
              <span className="truncate">#target-band-8</span>
              {!isPremium && (
                <span className="ml-auto text-[8px] font-mono bg-amber-600 text-white px-1.5 py-0.2 rounded font-black">
                  LOCKED
                </span>
              )}
            </button>
          </div>

          {/* SEGMENT 4: Direct Messages */}
          <div className="bg-stone-50/90 dark:bg-stone-900/90 border border-stone-200/80 dark:border-stone-800 rounded-2xl p-2 shadow-3xs space-y-1">
            <div className="flex items-center justify-between px-2 py-1 rounded-lg bg-stone-200/80 dark:bg-stone-800 text-stone-800 dark:text-stone-200 font-mono text-[9px] font-black uppercase tracking-wider">
              <div className="flex items-center gap-1.5">
                <MessageCircle className="h-3 w-3 text-blue-600 dark:text-sky-400 shrink-0" />
                <span>DIRECT MESSAGES</span>
              </div>
              <span className="text-[8px] font-bold text-emerald-600 dark:text-emerald-400">1-on-1</span>
            </div>
            <div className="space-y-1 pt-0.5">
              {communityMembers.slice(0, 4).map((member) => (
                <button
                  key={member.email}
                  onClick={() => setActiveDmUser(member)}
                  className={`w-full flex items-center space-x-2 px-2 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeDmUser?.email === member.email
                      ? "bg-blue-600 text-white shadow-xs font-bold"
                      : "text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800"
                  }`}
                >
                  <div className="h-5.5 w-5.5 rounded-full overflow-hidden shrink-0 bg-stone-300 flex items-center justify-center text-[10px] font-bold text-stone-700 border border-stone-200 dark:border-stone-700">
                    {member.avatar.startsWith("http") ? (
                      <img src={member.avatar} alt={member.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <span>{member.avatar}</span>
                    )}
                  </div>
                  <span className="truncate min-w-0 text-[11px]">{member.name.replace("_IELTS8", "")}</span>
                  <span className={`ml-auto text-[8px] font-mono px-1 rounded font-bold shrink-0 ${
                    activeDmUser?.email === member.email ? "bg-blue-700 text-white" : "bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400"
                  }`}>
                    B{member.targetBand}
                  </span>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* SEGMENT 5: Current User Profile Card */}
        <div className="p-3 bg-stone-150/80 dark:bg-stone-900 border-t border-stone-200/80 dark:border-stone-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="relative group cursor-pointer" onClick={onOpenProfile} title="Click to customize avatar">
              <div className="h-8.5 w-8.5 rounded-full overflow-hidden bg-blue-600 text-white flex items-center justify-center text-xs font-bold shrink-0 border-2 border-blue-500 shadow-2xs">
                {candidateAvatar ? (
                  <img src={candidateAvatar} alt={candidateName} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span>{candidateName ? candidateName.charAt(0).toUpperCase() : "U"}</span>
                )}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 bg-blue-600 rounded-full border border-white text-white flex items-center justify-center text-[7px]" title="Edit avatar">
                <Camera className="h-2 w-2" />
              </span>
            </div>

            <div className="min-w-0 text-left">
              <p className="text-[11px] font-extrabold text-stone-900 dark:text-stone-100 truncate leading-tight">
                {candidateName || "Your Profile"}
              </p>
              <span className="text-[9px] font-mono text-stone-500 dark:text-stone-400 block truncate font-semibold">
                {isPremium ? "Premium Scholar 👑" : "Free Candidate"}
              </span>
            </div>
          </div>

          {onOpenProfile && (
            <button
              onClick={onOpenProfile}
              className="p-1.5 rounded-lg bg-stone-200/80 hover:bg-stone-300 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 transition cursor-pointer shrink-0"
              title="Edit Profile & Avatar"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Central Active Chat Workspace */}
      <div className="flex-1 bg-white dark:bg-stone-950 flex flex-col min-w-0 relative">
        
        {/* Header bar */}
        <div className="p-4 border-b border-stone-200/50 dark:border-stone-800/80 flex items-center justify-between bg-white dark:bg-stone-950 sticky top-0 z-10">
          <div className="text-left min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center space-x-1.5 min-w-0">
                {activeDmUser ? (
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-green-500"></span>
                    <span className="font-bold text-xs text-stone-900 dark:text-stone-50">
                      Chat with {activeDmUser.name}
                    </span>
                    {activeDmUser.isAdmin && (
                      <span className="text-[9px] font-bold bg-blue-500/10 text-blue-600 dark:text-sky-400 px-1.5 py-0.2 rounded flex items-center gap-0.5">
                        <ShieldCheck className="h-2.5 w-2.5" /> Staff
                      </span>
                    )}
                  </div>
                ) : (
                  <>
                    <Hash className="h-4 w-4 text-stone-400 shrink-0" />
                    <span className="font-serif font-black text-xs text-stone-900 dark:text-stone-50">
                      {activeChannelObj.title}
                    </span>
                    {activeChannel === "target-band-8" && (
                      <span className="text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-1.5 py-0.2 rounded flex items-center gap-0.5 shrink-0">
                        <Sparkles className="h-2.5 w-2.5" /> VIP ONLY
                      </span>
                    )}
                  </>
                )}
              </div>

              {/* Realtime / Auto Sync Status Badge */}
              <div className="shrink-0 flex items-center gap-1.5">
                {realtimeStatus === "connected" ? (
                  <span className="text-[9px] font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    WebSocket Live
                  </span>
                ) : (
                  <span className="text-[9px] font-extrabold bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 px-2 py-0.5 rounded-full flex items-center gap-1" title="Active HTTP Auto-Sync stream enabled">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500 animate-pulse"></span>
                    Live Auto Sync
                  </span>
                )}
              </div>
            </div>
            <p className="text-[10px] text-stone-500 dark:text-stone-400 truncate mt-1">
              {activeDmUser ? `Direct Message • Target Band: ${activeDmUser.targetBand} • Status: ${activeDmUser.statusText}` : activeChannelObj.desc}
            </p>
          </div>
        </div>

        {/* Messages threads container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <span className="text-xs text-stone-400 animate-pulse">Loading study channels...</span>
            </div>
          ) : isVipLocked ? (
            /* VIP Locked visual container */
            <div className="h-full flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
              <div className="h-12 w-12 rounded-full bg-amber-500/10 text-amber-600 flex items-center justify-center mb-4 border border-amber-500/20">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="font-serif font-black text-stone-900 dark:text-stone-50 text-sm leading-tight">
                VIP Room Locked
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
                The <span className="font-bold text-amber-600 dark:text-amber-400">#target-band-8</span> discussion channel is an exclusive premium resource for candidates with active premium passes. Here, students and native IELTS teachers review complex academic phrases, sample essays, and speak.
              </p>
              <button
                onClick={onUpgradeClick}
                className="mt-5 cursor-pointer bg-gradient-to-r from-amber-500 to-amber-650 hover:opacity-90 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs transition flex items-center gap-2"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Unlock VIP Access Now
              </button>
            </div>
          ) : (
            <>
              {/* Show welcome prompt or history */}
              <div className="border-b border-stone-100 dark:border-stone-900 pb-5 mb-5 text-left pt-2">
                <h4 className="text-xs font-bold text-stone-900 dark:text-stone-50 flex items-center gap-1.5">
                  Welcome to {activeDmUser ? activeDmUser.name : `#${activeChannel}`}!
                </h4>
                <p className="text-[10px] text-stone-500 dark:text-stone-400 mt-1 leading-relaxed">
                  {activeDmUser 
                    ? `This is the start of your 1-on-1 direct message conversation history with ${activeDmUser.name}. Keep your chats focused, academic, and friendly!`
                    : `This is the top of the chat history for #${activeChannel}. Ensure posts remain relevant to IELTS English preparation, writing reviews, and educational progress.`}
                </p>
              </div>

              {/* Message thread items */}
              {(activeDmUser ? (dmMessages[activeDmUser.email] || []) : filteredMessages).map((msg) => {
                const isAdminMessage = msg.senderIsAdmin || (msg as any).senderRole === "admin" || (msg.senderEmail && (msg.senderEmail.toLowerCase() === "ieltsptcofficial@gmail.com" || msg.senderEmail.toLowerCase() === "mahmudshoponbd@gmail.com"));
                return (
                  <div key={msg.id} className="flex items-start space-x-3 text-left group">
                    <div className="h-8 w-8 rounded-full bg-stone-200 dark:bg-stone-850 overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold text-stone-600 dark:text-stone-300 shadow-3xs">
                      {msg.senderAvatar.startsWith("http") ? (
                        <img src={msg.senderAvatar} alt={msg.senderName} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <span>{msg.senderAvatar}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-stone-900 dark:text-stone-150 flex items-center gap-1">
                          {msg.senderName}
                          {isAdminMessage && (
                            <span className="text-[8px] font-bold bg-blue-500 text-white px-1 rounded flex items-center gap-0.5">
                              <ShieldCheck className="h-2 w-2" /> Admin
                            </span>
                          )}
                          {!isAdminMessage && msg.senderIsPremium && (
                            <span className="text-[8px] font-mono font-extrabold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1 rounded flex items-center gap-0.5">
                              👑 PRO
                            </span>
                          )}
                        </span>
                        <span className="text-[9px] font-mono text-stone-400" title={msg.timestamp}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      {/* Message Content */}
                      <div className="text-xs text-stone-800 dark:text-stone-250 mt-1 whitespace-pre-wrap leading-relaxed">
                        {msg.content}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Typing indicator */}
              {typingUser && (
                <div className="flex items-center space-x-2 text-[10px] text-stone-400 dark:text-stone-550 text-left pt-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-stone-300 dark:bg-stone-600 animate-bounce"></span>
                  <span className="h-1.5 w-1.5 rounded-full bg-stone-300 dark:bg-stone-600 animate-bounce delay-75"></span>
                  <span className="h-1.5 w-1.5 rounded-full bg-stone-300 dark:bg-stone-600 animate-bounce delay-150"></span>
                  <span className="italic ml-1">{typingUser} is typing study tips...</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </>
          )}
        </div>

        {/* Input box */}
        {!isVipLocked && (
          <div className="p-4 border-t border-stone-200/50 dark:border-stone-800 bg-white dark:bg-stone-950 sticky bottom-0 z-10">
            {activeChannel === "writing-critique" && !activeDmUser && (
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={insertEssayTemplate}
                  className="text-[9px] font-mono bg-blue-500/10 hover:bg-blue-500/25 text-blue-700 dark:text-sky-400 px-2 py-1 rounded-md border border-blue-500/15 cursor-pointer flex items-center gap-1 transition"
                >
                  <PenTool className="h-2.5 w-2.5" />
                  Insert Writing Critique Template
                </button>
                <span className="text-[8px] text-stone-400 font-mono">
                  Press enter to send, admin reviews within minutes!
                </span>
              </div>
            )}

            <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
              <input
                type="text"
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                placeholder={
                  activeDmUser 
                    ? `Message @${activeDmUser.name}...` 
                    : activeChannel === "announcements" 
                      ? "Only admins can broadcast in Announcements" 
                      : `Message #${activeChannel}...`
                }
                disabled={activeChannel === "announcements" && !activeDmUser}
                className="flex-1 bg-stone-100 dark:bg-stone-900 border border-stone-200/70 dark:border-stone-800 text-xs px-3.5 py-2.5 rounded-xl text-stone-900 dark:text-stone-50 placeholder-stone-400 focus:outline-hidden focus:border-blue-500 dark:focus:border-stone-700 focus:bg-white dark:focus:bg-stone-950 transition"
              />
              <button
                type="submit"
                disabled={(!typedMessage.trim()) || (activeChannel === "announcements" && !activeDmUser)}
                className="p-2.5 cursor-pointer rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 disabled:hover:bg-blue-600 transition shadow-xs shrink-0 flex items-center justify-center"
                title="Send Message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>

      {/* 3. Right Active Members List */}
      <div className="w-full md:w-56 bg-stone-100/40 dark:bg-stone-900/40 border-l border-stone-200/50 dark:border-stone-800/80 p-4 flex flex-col shrink-0 text-left">
        <h4 className="text-[10px] font-mono font-bold tracking-wider text-stone-400 dark:text-stone-500 uppercase flex items-center gap-1.5 mb-3">
          <Users className="h-3 w-3" />
          <span>Active Students ({communityMembers.length})</span>
        </h4>

        {/* Member list list */}
        <div className="flex-1 overflow-y-auto space-y-3.5">
          {communityMembers.map((member) => (
            <div 
              key={member.email}
              onClick={() => setActiveDmUser(member)}
              className="flex items-center gap-2.5 group cursor-pointer hover:bg-stone-100/50 dark:hover:bg-stone-850 p-1.5 rounded-xl transition"
            >
              <div className="relative shrink-0">
                <div className="h-7 w-7 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden flex items-center justify-center text-xs font-bold text-stone-600 dark:text-stone-300">
                  {member.avatar.startsWith("http") ? (
                    <img src={member.avatar} alt={member.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <span>{member.avatar}</span>
                  )}
                </div>
                <span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-stone-50 dark:border-stone-950 ${
                  member.status === "online" ? "bg-green-500" : member.status === "idle" ? "bg-amber-500" : "bg-blue-500 animate-pulse"
                }`} />
              </div>
              
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-stone-900 dark:text-stone-200 truncate group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors">
                  {member.name.replace("_IELTS8", "")}
                </p>
                <div className="flex items-center gap-1 truncate mt-0.5">
                  <span className="text-[8px] font-mono text-stone-500 dark:text-stone-400 uppercase leading-none">
                    B{member.targetBand} Target
                  </span>
                  <span className="text-[7px] text-stone-300 dark:text-stone-700">•</span>
                  <span className="text-[8px] text-stone-400 dark:text-stone-500 truncate leading-none">
                    {member.statusText}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Community Info and quick summary card */}
        <div className="p-3 bg-stone-50 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded-2xl mt-4">
          <p className="text-[9px] font-mono text-stone-500 dark:text-stone-400 text-center uppercase tracking-wider font-extrabold leading-tight">
            PTC Community Metrics
          </p>
          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-stone-100 dark:border-stone-850">
            <div className="text-center">
              <span className="text-xs font-serif font-black text-blue-900 dark:text-sky-400 block">458</span>
              <span className="text-[7px] text-stone-400 font-bold uppercase block">Members</span>
            </div>
            <div className="text-center">
              <span className="text-xs font-serif font-black text-emerald-600 dark:text-emerald-400 block">12</span>
              <span className="text-[7px] text-stone-400 font-bold uppercase block">Online</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
