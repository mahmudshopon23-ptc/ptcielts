import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import "./RoadmapDesign.css";

interface RoadmapSurveyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (surveyData: any) => Promise<void>;
  initialData?: any;
  currentUserEmail?: string;
  currentUserName?: string;
}

export default function RoadmapSurveyModal({
  isOpen,
  onClose,
  onComplete,
  initialData,
  currentUserEmail = "",
  currentUserName = ""
}: RoadmapSurveyModalProps) {
  // Survey Form State initialized with previous or default values
  const [formData, setFormData] = useState({
    full_name: initialData?.full_name || currentUserName || "",
    email: currentUserEmail || initialData?.email || "",
    phone: initialData?.phone || "",
    whatsapp: initialData?.whatsapp || "",
    sameAsPhone: false,
    exam_date: initialData?.exam_date || "",
    notDecidedDate: !initialData?.exam_date,
    exam_purpose: initialData?.exam_purpose || "উচ্চশিক্ষার জন্য",
    target_country: initialData?.target_country || "যুক্তরাজ্য (UK)",
    target_band: initialData?.target_band || localStorage.getItem("ptc_target_band") || localStorage.getItem("ielts_target_band") || "7.5",
    taken_before: initialData?.taken_before ?? false,
    previous_band: initialData?.previous_band || "৬.০-৬.৫",
    self_rating: initialData?.self_rating || "মাঝারি",
    occupation: initialData?.occupation || "ছাত্র/ছাত্রী",
    daily_study_hours: initialData?.daily_study_hours || "১-২ ঘণ্টা",
    study_time_pref: initialData?.study_time_pref || "রাত",
    hardest_module: initialData?.hardest_module || "লিসেনিং",
    second_hardest_module: initialData?.second_hardest_module || "বলা যাবে না",
    weakness_details: (initialData?.weakness_details as string[]) || [],
    speaking_partner: initialData?.speaking_partner ?? false,
    biggest_challenge: initialData?.biggest_challenge || ""
  });

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync initial user details when opening
  useEffect(() => {
    if (isOpen) {
      setFormData(prev => ({
        ...prev,
        full_name: prev.full_name || currentUserName || "",
        email: currentUserEmail || prev.email || "",
        target_band: prev.target_band || localStorage.getItem("ptc_target_band") || "7.5"
      }));
      setErrorMessage(null);
    }
  }, [isOpen, currentUserName, currentUserEmail]);

  // Handle WhatsApp same as phone checkbox
  const handleToggleSameAsPhone = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      sameAsPhone: checked,
      whatsapp: checked ? prev.phone : prev.whatsapp
    }));
  };

  // Weakness options conditional on hardest module (Q15)
  const weaknessOptions = useMemo(() => {
    const mod = formData.hardest_module;
    if (mod === "লিসেনিং") {
      return [
        "অ্যাকসেন্ট বোঝা যায় না",
        "দ্রুত বললে মিস হয়ে যায়",
        "Section 3-4 কঠিন লাগে",
        "শুনে বানানে ভুল হয়",
        "মনোযোগ হারিয়ে ফেলি"
      ];
    } else if (mod === "রিডিং") {
      return [
        "সময় শেষ হয়ে যায়",
        "কঠিন শব্দ বুঝি না",
        "প্যাসেজ বুঝতে পারি না",
        "True-False-Not Given এ ভুল হয়",
        "Matching এ ভুল হয়"
      ];
    } else if (mod === "রাইটিং") {
      return [
        "আইডিয়া মাথায় আসে না",
        "গ্রামার দুর্বল",
        "শব্দ ভাণ্ডার কম",
        "Task 1 এ ডেটা বর্ণনা করতে পারি না",
        "সময়ের মধ্যে লেখা শেষ হয় না"
      ];
    } else {
      // স্পিকিং
      return [
        "বলতে গিয়ে আটকে যাই",
        "উচ্চারণে সমস্যা",
        "আইডিয়া পাই না",
        "Part 2 এ ১-২ মিনিট বলা কঠিন",
        "ভয় ও লজ্জা লাগে"
      ];
    }
  }, [formData.hardest_module]);

  // List of active questions in order, dynamically omitting Q10 if Q9 is false
  const activeQuestions = useMemo(() => {
    const questions = [
      { id: 1, title: "আপনার নাম কী?", section: "সেকশন ১ — আপনার পরিচয়", subtitle: "আপনার রোডম্যাপ এবং ফলাফলে এই নামটি প্রদর্শিত হবে।" },
      { id: 2, title: "আপনার ইমেইল ঠিকানা কী?", section: "সেকশন ১ — আপনার পরিচয়", subtitle: "আপনার সাইন-ইন করা অ্যাকাউন্টের সাথে স্বয়ংক্রিয়ভাবে সংযুক্ত।" },
      { id: 3, title: "আপনার ফোন নম্বর কী?", section: "সেকশন ১ — আপনার পরিচয়", subtitle: "জরুরি সহায়তা এবং অ্যাকাউন্টের ভেরিফিকেশনের জন্য ব্যবহৃত হবে (সম্পূর্ণ গোপন থাকবে)।" },
      { id: 4, title: "আপনার WhatsApp নম্বর কী?", section: "সেকশন ১ — আপনার পরিচয়", subtitle: "জরুরি আপডেট ও স্টাডি নোটিফিকেশন পেতে WhatsApp নম্বর দিন।" },
      { id: 5, title: "আপনার IELTS পরীক্ষার তারিখ কবে?", section: "সেকশন ২ — পরীক্ষার তথ্য", subtitle: "আপনার পরীক্ষার তারিখ অনুযায়ী সপ্তাহভিত্তিক কাউন্টডাউন ও রিভিশন টাইমলাইন তৈরি হবে।" },
      { id: 6, title: "আপনি IELTS কেন দিচ্ছেন?", section: "সেকশন ২ — পরীক্ষার তথ্য", subtitle: "আপনার মূল লক্ষ্যের ওপর ভিত্তি করে এআই প্রয়োজনীয় রিসোর্স ও ফোকাস নির্ধারণ করবে।" },
      { id: 7, title: "কোন দেশে যেতে চান?", section: "সেকশন ২ — পরীক্ষার তথ্য", subtitle: "আপনার গন্তব্য দেশের স্কলারশিপ ও বিশ্ববিদ্যালয়ের ব্যান্ড রিকোয়ারমেন্ট ট্র্যাক করতে সাহায্য করবে।" },
      { id: 8, title: "আপনার টার্গেট ব্যান্ড কত?", section: "সেকশন ২ — পরীক্ষার তথ্য", subtitle: "নির্বাচিত টার্গেট ব্যান্ড ড্যাশবোর্ডের ব্যান্ড ট্র্যাকার ও স্ট্যাটসের সাথে স্বয়ংক্রিয়ভাবে সিঙ্ক হবে।" },
      { id: 9, title: "আগে কি কখনো IELTS দিয়েছেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা", subtitle: "আপনার পূর্বের পরীক্ষার অভিজ্ঞতা অনুযায়ী রোডম্যাপের গভীরতা ঠিক করা হবে।" }
    ];

    if (formData.taken_before) {
      questions.push({ id: 10, title: "তখন কত ব্যান্ড পেয়েছিলেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা", subtitle: "পূর্ববর্তী ব্যান্ডের ওপর ভিত্তি করে বর্তমান টার্গেটে পৌঁছানোর গ্যাপ বিশ্লেষণ করা হবে।" });
    }

    questions.push(
      { id: 11, title: "নিজের ইংরেজি দক্ষতা কেমন মনে করেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা", subtitle: "আপনার আত্মবিশ্বাস অনুযায়ী বেসিক থেকে অ্যাডভান্সড টাস্ক সাজানো হবে।" },
      { id: 12, title: "আপনি এখন কী করেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা", subtitle: "আপনার দৈনন্দিন রুটিনের সাথে সামঞ্জস্য রেখে পড়ার শিডিউল নির্ধারণ করা হবে।" },
      { id: 13, title: "প্রতিদিন কত ঘণ্টা পড়তে পারবেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা", subtitle: "দৈনিক পড়ার সময়ের ওপর ভিত্তি করে প্রতিদিনের টাস্ক সংখ্যা নির্দিষ্ট করা হবে।" },
      { id: 14, title: "কখন পড়া আপনার সবচেয়ে সুবিধা হয়?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা", subtitle: "আপনার পছন্দের সময়ে সর্বোচ্চ কার্যকর প্রস্তুতি নিশ্চিত করার জন্য।" },
      { id: 15, title: "কোন মডিউল সবচেয়ে কঠিন লাগে?", section: "সেকশন ৪ — দুর্বলতা বিশ্লেষণ", subtitle: "এই মডিউলটির জন্য রোডম্যাপে ৫০-৬০% অতিরিক্ত স্পেশালাইজড টাস্ক বরাদ্দ থাকবে।" },
      { id: 16, title: "দ্বিতীয় সবচেয়ে কঠিন কোনটি?", section: "সেকশন ৪ — দুর্বলতা বিশ্লেষণ", subtitle: "দ্বিতীয় দুর্বল মডিউলটির নিয়মিত প্র্যাকটিস ও রিভিশন ব্যালান্স করার জন্য।" },
      { id: 17, title: `সেই মডিউলে (${formData.hardest_module}) ঠিক কোথায় কোথায় সমস্যা হয়?`, section: "সেকশন ৪ — দুর্বলতা বিশ্লেষণ", subtitle: "আপনার নির্দিষ্ট দুর্বল পয়েন্টগুলোতে ফোকাস করে মিস্টেক ব্যাংক ও ড্রিংক টেস্ট সাজানো হবে।" },
      { id: 18, title: "স্পিকিং প্র্যাকটিস করার কেউ আছে আপনার?", section: "সেকশন ৫ — আরেকটু জানি", subtitle: "স্পিকিং পার্টনার না থাকলে এআই সিমুলেটর ও সেলফ-রেকর্ডিং টাস্কে অগ্রাধিকার দেওয়া হবে।" },
      { id: 19, title: "(ঐচ্ছিক) IELTS নিয়ে আপনার সবচেয়ে বড় ভয় বা সমস্যা কী?", section: "সেকশন ৫ — আরেকটু জানি", subtitle: "আপনার নির্দিষ্ট কোনো ভয় থাকলে লিখে রাখতে পারেন, এআই কোচ সেটিকে অগ্রাধিকার দেবে।" }
    );

    return questions;
  }, [formData.taken_before, formData.hardest_module]);

  const currentQ = activeQuestions[currentStepIndex] || activeQuestions[0];
  const totalQuestionsCount = activeQuestions.length;

  // Validation
  const validateCurrentStep = (): boolean => {
    setErrorMessage(null);
    const qId = currentQ.id;

    if (qId === 1) {
      if (!formData.full_name.trim()) {
        setErrorMessage("অনুগ্রহ করে আপনার পুরো নাম লিখুন।");
        return false;
      }
    } else if (qId === 3) {
      const cleanPhone = formData.phone.trim();
      const bdPhoneRegex = /^01[3-9]\d{8}$/;
      if (!cleanPhone) {
        setErrorMessage("অনুগ্রহ করে আপনার ফোন নম্বর দিন।");
        return false;
      }
      if (!bdPhoneRegex.test(cleanPhone)) {
        setErrorMessage("সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।");
        return false;
      }
    } else if (qId === 4) {
      const cleanWa = formData.whatsapp.trim();
      const bdPhoneRegex = /^01[3-9]\d{8}$/;
      if (!cleanWa) {
        setErrorMessage("অনুগ্রহ করে আপনার WhatsApp নম্বর দিন।");
        return false;
      }
      if (!bdPhoneRegex.test(cleanWa)) {
        setErrorMessage("সঠিক WhatsApp মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।");
        return false;
      }
    } else if (qId === 5) {
      if (!formData.notDecidedDate && !formData.exam_date) {
        setErrorMessage("একটি ভবিষ্যৎ পরীক্ষার তারিখ নির্বাচন করুন অথবা 'এখনো ঠিক করিনি' বাটনে ক্লিক করুন।");
        return false;
      }
    } else if (qId === 17) {
      if (!formData.weakness_details || formData.weakness_details.length < 1) {
        setErrorMessage("অনুগ্রহ করে অন্তত ১টি বা ২টি সমস্যা নির্বাচন করুন।");
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    if (currentStepIndex < totalQuestionsCount - 1) {
      setCurrentStepIndex(prev => prev + 1);
    } else {
      handleSubmitFinal();
    }
  };

  const handleBack = () => {
    setErrorMessage(null);
    if (currentStepIndex > 0) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleSubmitFinal = async () => {
    if (!validateCurrentStep()) return;
    setIsSubmitting(true);
    try {
      // Sync target band to local storage
      if (formData.target_band) {
        localStorage.setItem("ptc_target_band", formData.target_band);
        localStorage.setItem("ielts_target_band", formData.target_band);
      }

      await onComplete({
        full_name: formData.full_name,
        phone: formData.phone,
        whatsapp: formData.whatsapp,
        exam_date: formData.notDecidedDate ? null : formData.exam_date,
        exam_purpose: formData.exam_purpose,
        target_country: formData.target_country,
        target_band: formData.target_band,
        taken_before: formData.taken_before,
        previous_band: formData.taken_before ? formData.previous_band : null,
        self_rating: formData.self_rating,
        occupation: formData.occupation,
        daily_study_hours: formData.daily_study_hours,
        study_time_pref: formData.study_time_pref,
        hardest_module: formData.hardest_module,
        second_hardest_module: formData.second_hardest_module,
        weakness_details: formData.weakness_details,
        speaking_partner: formData.speaking_partner,
        biggest_challenge: formData.biggest_challenge
      });
    } catch (err: any) {
      setErrorMessage(err.message || "সংরক্ষণ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  const progressPercent = Math.round(((currentStepIndex + 1) / totalQuestionsCount) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 lg:p-10 bg-slate-900/65 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      
      {/* Spacious, Commanding Modal Container (max-w-4xl to max-w-5xl) */}
      <div 
        className="relative w-full max-w-4xl bg-white rounded-[28px] border border-slate-200/90 overflow-hidden flex flex-col max-h-[92vh] shadow-2xl shadow-slate-900/20"
      >
        
        {/* Top Header: Clean Section Tag, Step Progress Bar & Question Count */}
        <div className="pt-6 sm:pt-7 px-6 sm:px-10 pb-5 border-b border-slate-100 bg-slate-50/70 space-y-3.5">
          
          <div className="flex items-center justify-between gap-4">
            
            {/* Section Tag in Website Primary Blue */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold font-mono uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
              <span>{currentQ.section}</span>
            </div>

            <div className="flex items-center space-x-3">
              {/* Question Count Pill */}
              <div className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs text-xs font-mono font-bold text-slate-800">
                প্রশ্ন <strong className="text-blue-600">{currentStepIndex + 1}</strong> / {totalQuestionsCount}
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 flex items-center justify-center transition cursor-pointer shadow-2xs"
                aria-label="Close"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Smooth Gradient Progress Bar (Primary Blue to Indigo) */}
          <div className="w-full bg-slate-200/70 h-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 rounded-full transition-all duration-300 ease-out rm-shimmer-progress"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

        </div>

        {/* Modal Scrollable Body: Spacious & Prominent */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-10 lg:p-12 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.18 }}
              className="space-y-8"
            >
              
              {/* Question Heading & Subtitle: Large, Clear, Human-Designed */}
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 leading-snug tracking-tight">
                  {currentQ.title}
                </h2>
                {currentQ.subtitle && (
                  <p className="text-sm sm:text-base text-slate-500 font-sans leading-relaxed">
                    {currentQ.subtitle}
                  </p>
                )}
              </div>

              {/* Render Question Inputs — Generous, High-Contrast & Beautiful */}
              
              {/* Q1: Name */}
              {currentQ.id === 1 && (
                <div className="space-y-3 max-w-2xl">
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      value={formData.full_name}
                      onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="আপনার পূর্ণ নাম লিখুন"
                      className="w-full h-14 pl-12 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-base font-medium text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition"
                      autoFocus
                    />
                  </div>
                  <p className="text-xs text-slate-500">আপনার রোডম্যাপ এবং সার্টিফিকেটে এই নামটি ব্যবহৃত হবে।</p>
                </div>
              )}

              {/* Q2: Email (Prefilled, Read-only with Verified Shield badge) */}
              {currentQ.id === 2 && (
                <div className="space-y-3 max-w-2xl">
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                        <polyline points="22,6 12,13 2,6" />
                      </svg>
                    </span>
                    <input
                      type="text"
                      value={formData.email}
                      readOnly
                      disabled
                      className="w-full h-14 pl-12 pr-12 bg-slate-50 border-2 border-slate-200 rounded-2xl text-base font-medium text-slate-700 cursor-not-allowed select-none shadow-xs"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-600 flex items-center space-x-1" title="স্বয়ংক্রিয়ভাবে ভেরিফাইড অ্যাকাউন্ট">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                        <polyline points="9 12 11 14 15 10" />
                      </svg>
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">আপনার সাইন-ইন করা অ্যাকাউন্টের সাথে স্বয়ংক্রিয়ভাবে সংযুক্ত।</p>
                </div>
              )}

              {/* Q3: Phone (With BD +880 badge) */}
              {currentQ.id === 3 && (
                <div className="space-y-3 max-w-2xl">
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
                      <span>🇧🇩</span>
                      <span>+880</span>
                    </div>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-14 pl-24 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-base font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition"
                      autoFocus
                    />
                  </div>
                  <p className="text-xs text-slate-500">জরুরি সহায়তা এবং অ্যাকাউন্টের ভেরিফিকেশনের জন্য ব্যবহৃত হবে (সম্পূর্ণ গোপন থাকবে)।</p>
                </div>
              )}

              {/* Q4: WhatsApp */}
              {currentQ.id === 4 && (
                <div className="space-y-4 max-w-2xl">
                  <div className="relative flex items-center">
                    <div className="absolute left-3.5 flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
                      <span>💬</span>
                      <span>WhatsApp</span>
                    </div>
                    <input
                      type="tel"
                      value={formData.whatsapp}
                      onChange={e => setFormData({ ...formData, whatsapp: e.target.value, sameAsPhone: false })}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-14 pl-28 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-base font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition"
                    />
                  </div>

                  <label className="flex items-center space-x-3 text-sm font-semibold text-slate-800 cursor-pointer p-3.5 rounded-2xl bg-slate-50 border border-slate-200 hover:bg-slate-100 transition">
                    <input
                      type="checkbox"
                      checked={formData.sameAsPhone}
                      onChange={e => handleToggleSameAsPhone(e.target.checked)}
                      className="h-5 w-5 rounded-md border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span>ফোন নম্বরটাই আমার WhatsApp নম্বর</span>
                  </label>
                </div>
              )}

              {/* Q5: Exam Date */}
              {currentQ.id === 5 && (
                <div className="space-y-4 max-w-2xl">
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                        <line x1="16" y1="2" x2="16" y2="6" />
                        <line x1="8" y1="2" x2="8" y2="6" />
                        <line x1="3" y1="10" x2="21" y2="10" />
                      </svg>
                    </span>
                    <input
                      type="date"
                      value={formData.exam_date}
                      disabled={formData.notDecidedDate}
                      min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                      onChange={e => setFormData({ ...formData, exam_date: e.target.value, notDecidedDate: false })}
                      className={`w-full h-14 pl-12 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-base font-medium text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition ${
                        formData.notDecidedDate ? "opacity-35 cursor-not-allowed bg-slate-100" : ""
                      }`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, notDecidedDate: !formData.notDecidedDate, exam_date: "" })}
                    className={`w-full py-4 px-5 rounded-2xl text-sm font-bold transition flex items-center justify-center gap-3 cursor-pointer border-2 ${
                      formData.notDecidedDate 
                        ? "bg-blue-50 border-blue-600 text-blue-900 shadow-sm ring-4 ring-blue-500/10" 
                        : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${formData.notDecidedDate ? "border-blue-600 bg-blue-600" : "border-slate-300"}`}>
                      {formData.notDecidedDate && (
                        <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                    <span>এখনো ঠিক করিনি (স্বয়ংক্রিয় ৮ সপ্তাহের ট্র্যাক)</span>
                  </button>
                </div>
              )}

              {/* Q6: Purpose */}
              {currentQ.id === 6 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    { label: "উচ্চশিক্ষার জন্য", icon: "🎓" },
                    { label: "ইমিগ্রেশন-PR এর জন্য", icon: "✈️" },
                    { label: "চাকরির জন্য", icon: "💼" },
                    { label: "স্কলারশিপের জন্য", icon: "🏆" },
                    { label: "অন্যান্য", icon: "🎯" }
                  ].map(option => {
                    const isSelected = formData.exam_purpose === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, exam_purpose: option.label })}
                        className={`rm-option-card p-5 text-left flex items-center justify-between ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <div className="flex items-center space-x-3.5">
                          <span className="text-2xl">{option.icon}</span>
                          <span className="text-base font-bold">{option.label}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q7: Target Country */}
              {currentQ.id === 7 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    { label: "যুক্তরাজ্য (UK)", flag: "🇬🇧" },
                    { label: "কানাডা", flag: "🇨🇦" },
                    { label: "অস্ট্রেলিয়া", flag: "🇦🇺" },
                    { label: "আমেরিকা (USA)", flag: "🇺🇸" },
                    { label: "ইউরোপ", flag: "🇪🇺" },
                    { label: "এখনো ঠিক করিনি", flag: "🌐" }
                  ].map(option => {
                    const isSelected = formData.target_country === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, target_country: option.label })}
                        className={`rm-option-card p-5 text-left flex items-center justify-between ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <div className="flex items-center space-x-3.5">
                          <span className="text-2xl">{option.flag}</span>
                          <span className="text-base font-bold">{option.label}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q8: Target Band — Grand Interactive Grid */}
              {currentQ.id === 8 && (
                <div className="space-y-5">
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                    {["6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"].map(band => {
                      const isSelected = formData.target_band === band;
                      return (
                        <button
                          key={band}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, target_band: band });
                            localStorage.setItem("ptc_target_band", band);
                            localStorage.setItem("ielts_target_band", band);
                          }}
                          className={`p-4 sm:p-5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center justify-center space-y-1 ${
                            isSelected
                              ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/25 scale-105 ring-4 ring-blue-500/20"
                              : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                          }`}
                        >
                          <span className="text-2xl font-mono font-black">{band}</span>
                          <span className={`text-[11px] font-bold uppercase tracking-wider ${isSelected ? "text-blue-100" : "text-slate-500"}`}>
                            Band
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-center text-xs text-blue-900 font-medium">
                    💡 নির্বাচিত টার্গেট ব্যান্ড ড্যাশবোর্ডের Band 9.0 ট্র্যাকার ও স্ট্যাটসের সাথে স্বয়ংক্রিয়ভাবে সিঙ্ক হবে।
                  </div>
                </div>
              )}

              {/* Q9: Taken Before? */}
              {currentQ.id === 9 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: "হ্যাঁ", value: true, desc: "আগে অফিসিয়াল বা মক টেস্ট দিয়েছি", icon: "✓" },
                    { label: "না", value: false, desc: "এই প্রথম প্রস্তুতি নিচ্ছি", icon: "✕" }
                  ].map(item => {
                    const isSelected = formData.taken_before === item.value;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, taken_before: item.value })}
                        className={`rm-option-card p-6 text-left flex items-start justify-between ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="text-xl font-black block">{item.label}</span>
                          <span className="text-xs text-slate-500 font-medium block">{item.desc}</span>
                        </div>
                        <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {item.icon}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q10: Previous Band Score (conditional) */}
              {currentQ.id === 10 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    "৫.০-এর কম",
                    "৫.০-৫.৫",
                    "৬.০-৬.৫",
                    "৭.০ বা তার বেশি"
                  ].map(option => {
                    const isSelected = formData.previous_band === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setFormData({ ...formData, previous_band: option })}
                        className={`rm-option-card p-5 text-left flex items-center justify-between ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <span className="text-base font-bold">{option}</span>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q11: Self Rating */}
              {currentQ.id === 11 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    { label: "খুব দুর্বল", desc: "বেসিক গ্রামার ও ভোকাবুলারিতে সমস্যা" },
                    { label: "দুর্বল", desc: "পড়লে বুঝি কিন্তু বলতে ও লিখতে আটকে যাই" },
                    { label: "মাঝারি", desc: "মোটামুটি বুঝি ও গুছিয়ে প্রকাশ করতে পারি" },
                    { label: "ভালো", desc: "ভালো দক্ষতা আছে, শুধু পরীক্ষার ফরম্যাট আয়ত্ত দরকার" },
                    { label: "খুব ভালো", desc: "ফ্লুয়েন্ট, টার্গেট Band 8.0 বা 8.5+" }
                  ].map(option => {
                    const isSelected = formData.self_rating === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, self_rating: option.label })}
                        className={`rm-option-card p-5 text-left flex items-start justify-between ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="text-base font-bold block">{option.label}</span>
                          <span className="text-xs text-slate-500 font-medium block">{option.desc}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q12: Occupation */}
              {currentQ.id === 12 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    "ছাত্র/ছাত্রী",
                    "চাকরিজীবী",
                    "ব্যবসায়ী",
                    "গৃহিণী",
                    "অন্যান্য"
                  ].map(option => {
                    const isSelected = formData.occupation === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setFormData({ ...formData, occupation: option })}
                        className={`rm-option-card p-5 text-left flex items-center justify-between ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <span className="text-base font-bold">{option}</span>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q13: Daily Study Hours */}
              {currentQ.id === 13 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    { label: "১ ঘণ্টার কম", desc: "ব্যস্ত শিডিউলে স্বল্প ফোকাসড প্রস্তুতি" },
                    { label: "১-২ ঘণ্টা", desc: "স্ট্যান্ডার্ড নিয়মিত প্র্যাকটিস" },
                    { label: "২-৪ ঘণ্টা", desc: "ইনটেনসিভ ফোকাসড প্রস্তুতি" },
                    { label: "৪ ঘণ্টার বেশি", desc: "দ্রুত পরীক্ষার জন্য ফুল-টাইম স্টাডি" }
                  ].map(option => {
                    const isSelected = formData.daily_study_hours === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, daily_study_hours: option.label })}
                        className={`rm-option-card p-5 text-left flex items-start justify-between ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="text-base font-bold block">{option.label}</span>
                          <span className="text-xs text-slate-500 font-medium block">{option.desc}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q14: Preferred Study Time */}
              {currentQ.id === 14 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {[
                    { label: "সকাল", icon: "🌅" },
                    { label: "দুপুর", icon: "☀️" },
                    { label: "বিকাল-সন্ধ্যা", icon: "🌇" },
                    { label: "রাত", icon: "🌙" },
                    { label: "যেকোনো সময়", icon: "⏰" }
                  ].map(option => {
                    const isSelected = formData.study_time_pref === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, study_time_pref: option.label })}
                        className={`rm-option-card p-5 text-left flex items-center justify-between ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <div className="flex items-center space-x-3.5">
                          <span className="text-2xl">{option.icon}</span>
                          <span className="text-base font-bold">{option.label}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q15: Hardest Module — 4 Grand Cards */}
              {currentQ.id === 15 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  {[
                    { mod: "লিসেনিং", icon: "🎧", desc: "অডিও ও স্পেলিং" },
                    { mod: "রিডিং", icon: "📖", desc: "প্যাসেজ ও টাইম ম্যানেজমেন্ট" },
                    { mod: "রাইটিং", icon: "✍️", desc: "টাস্ক ১ ও টাস্ক ২" },
                    { mod: "স্পিকিং", icon: "🎙️", desc: "ফ্লুয়েন্সি ও ভয়" }
                  ].map(item => {
                    const isSelected = formData.hardest_module === item.mod;
                    return (
                      <button
                        key={item.mod}
                        type="button"
                        onClick={() => setFormData({ 
                          ...formData, 
                          hardest_module: item.mod,
                          weakness_details: [] // reset specific weakness points when primary changes
                        })}
                        className={`p-6 rounded-2xl border-2 transition-all cursor-pointer flex flex-col items-center justify-center text-center space-y-2.5 ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/25 scale-102 ring-4 ring-blue-500/20"
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <span className="text-3xl">{item.icon}</span>
                        <span className="text-lg font-black">{item.mod}</span>
                        <span className={`text-xs ${isSelected ? "text-blue-100" : "text-slate-500"}`}>
                          {item.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q16: Second Hardest Module */}
              {currentQ.id === 16 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                  {["লিসেনিং", "রিডিং", "রাইটিং", "স্পিকিং", "বলা যাবে না"].map(mod => {
                    const isSelected = formData.second_hardest_module === mod;
                    return (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => setFormData({ ...formData, second_hardest_module: mod })}
                        className={`rm-option-card p-5 text-center flex items-center justify-center ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <span className="text-base font-bold">{mod}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q17: Specific Weakness Points (Multi-select) */}
              {currentQ.id === 17 && (
                <div className="space-y-4 max-w-2xl">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 px-1">
                    <span>আপনার সবচেয়ে বড় ২ থেকে ৪টি সমস্যা সিলেক্ট করুন:</span>
                    <span className="text-blue-600 font-mono font-bold">নির্বাচিত: {formData.weakness_details.length}টি</span>
                  </div>
                  <div className="space-y-2.5">
                    {weaknessOptions.map(option => {
                      const isSelected = formData.weakness_details.includes(option);
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setFormData({
                                ...formData,
                                weakness_details: formData.weakness_details.filter(item => item !== option)
                              });
                            } else {
                              if (formData.weakness_details.length < 5) {
                                setFormData({
                                  ...formData,
                                  weakness_details: [...formData.weakness_details, option]
                                });
                              }
                            }
                          }}
                          className={`w-full py-4 px-5 rounded-2xl text-sm font-bold text-left transition border-2 cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? "bg-blue-50 border-blue-600 text-blue-900 shadow-xs"
                              : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                          }`}
                        >
                          <span>{option}</span>
                          {/* Custom 24px Square Checkbox */}
                          <span className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 transition-transform ${
                            isSelected 
                              ? "bg-blue-600 border-blue-600 text-white rm-checkbox-pop" 
                              : "border-slate-300 bg-white"
                          }`}>
                            {isSelected && (
                              <svg className="w-4 h-4 stroke-current" viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Q18: Speaking Partner */}
              {currentQ.id === 18 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { label: "হ্যাঁ", value: true, desc: "বন্ধুবান্ধব বা পরিবারের কারো সাথে কথা বলি", icon: "✓" },
                    { label: "না", value: false, desc: "একা একা প্রস্তুতি নিচ্ছি", icon: "✕" }
                  ].map(item => {
                    const isSelected = formData.speaking_partner === item.value;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, speaking_partner: item.value })}
                        className={`rm-option-card p-6 text-left flex items-start justify-between ${
                          isSelected ? "rm-option-card-selected" : ""
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="text-xl font-black block">{item.label}</span>
                          <span className="text-xs text-slate-500 font-medium block">{item.desc}</span>
                        </div>
                        <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {item.icon}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q19: Biggest Challenge (Optional) */}
              {currentQ.id === 19 && (
                <div className="space-y-3 max-w-2xl">
                  <textarea
                    rows={4}
                    value={formData.biggest_challenge}
                    onChange={e => setFormData({ ...formData, biggest_challenge: e.target.value })}
                    placeholder="যেমন: সময়ের মধ্যে রিডিং প্যাসেজ শেষ করতে পারি না বা রাইটিং টাস্ক ২ তে নার্ভাস লাগে..."
                    className="w-full p-4 bg-white border-2 border-slate-200 rounded-2xl text-base font-medium text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition"
                    autoFocus
                  />
                  <p className="text-xs text-slate-500">এটি ঐচ্ছিক। আপনার নির্দিষ্ট কোনো ভয় থাকলে লিখে রাখতে পারেন, এআই কোচ সেটিকে অগ্রাধিকার দেবে।</p>
                </div>
              )}

              {/* Error Notice */}
              {errorMessage && (
                <div className="flex items-center space-x-2.5 text-rose-700 text-xs sm:text-sm font-semibold bg-rose-50 p-4 rounded-2xl border border-rose-200 shadow-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Navigation Bar: Primary Blue Buttons */}
        <div className="px-6 sm:px-10 py-5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStepIndex === 0 || isSubmitting}
            className={`rm-btn-secondary px-5 sm:px-6 py-3 text-xs sm:text-sm font-bold transition flex items-center space-x-2 cursor-pointer ${
              currentStepIndex === 0 
                ? "opacity-35 cursor-not-allowed border-transparent text-slate-400" 
                : "hover:bg-white"
            }`}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>পূর্ববর্তী</span>
          </button>

          {currentStepIndex === totalQuestionsCount - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={isSubmitting}
              className="rm-btn-primary px-8 py-3.5 text-sm sm:text-base font-bold flex items-center space-x-2 cursor-pointer shadow-lg shadow-blue-500/25"
            >
              <span>{isSubmitting ? "সংরক্ষণ হচ্ছে..." : "জমা দিন ও রোডম্যাপ তৈরি করুন"}</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              disabled={isSubmitting}
              className="rm-btn-primary px-7 py-3 text-xs sm:text-sm font-bold flex items-center space-x-2 cursor-pointer shadow-md shadow-blue-500/20"
            >
              <span>পরবর্তী</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
