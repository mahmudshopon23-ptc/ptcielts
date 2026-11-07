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
    phone: initialData?.phone || localStorage.getItem("ielts_mobile_number") || "",
    whatsapp: initialData?.whatsapp || localStorage.getItem("ielts_mobile_number") || "",
    sameAsPhone: true,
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
      const savedMobile = localStorage.getItem("ielts_mobile_number") || "";
      setFormData(prev => ({
        ...prev,
        full_name: prev.full_name || currentUserName || "",
        email: currentUserEmail || prev.email || "",
        phone: prev.phone || savedMobile,
        whatsapp: prev.whatsapp || savedMobile,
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

  // Weakness options conditional on hardest module (Q15) — Human, Relatable Bangla
  const weaknessOptions = useMemo(() => {
    const mod = formData.hardest_module;
    if (mod === "লিসেনিং") {
      return [
        "অ্যাকসেন্ট বুঝতে সমস্যা হয়",
        "দ্রুত ইংরেজি বললে কথা মিস হয়ে যায়",
        "Section 3 ও 4 অনেক কঠিন লাগে",
        "শুনে সঠিক বানান লিখতে ভুল হয়",
        "অডিও শুনতে শুনতে মনোযোগ হারিয়ে ফেলি"
      ];
    } else if (mod === "রিডিং") {
      return [
        "নির্ধারিত ৬০ মিনিটে সময় শেষ হয়ে যায়",
        "কঠিন ভোকাবুলারি বা শব্দের অর্থ বুঝি না",
        "বড় প্যাসেজের মূল ভাব ধরতে পারি না",
        "True / False / Not Given প্রশ্নে বেশি ভুল হয়",
        "List of Headings ও Matching এ সমস্যা হয়"
      ];
    } else if (mod === "রাইটিং") {
      return [
        "টপিক দেখে আইডিয়া মাথায় আসে না",
        "বাক্য গঠন ও গ্রামারে ভুল হয়",
        "একই শব্দ বারবার ঘুরেফিরে আসে (শব্দভাণ্ডার কম)",
        "Task 1 এ চার্ট বা গ্রাফের ডেটা তুলনা করতে পারি না",
        "সময়ের মধ্যে লেখা গুছিয়ে শেষ করতে পারি না"
      ];
    } else {
      // স্পিকিং
      return [
        "কথা বলতে গিয়ে আটকে যাই বা নার্ভাস লাগে",
        "সঠিক ইংরেজি শব্দ সময়মতো মনে পড়ে না",
        "উচ্চারণ ও জড়তা নিয়ে অস্বস্তি কাজ করে",
        "Part 2 তে একটানা ২ মিনিট কথা বলা কঠিন লাগে",
        "ভুল হওয়ার ভয়ে কথা বলতে লজ্জা পাই"
      ];
    }
  }, [formData.hardest_module]);

  // List of active questions in order, dynamically omitting Q10 if Q9 is false
  const activeQuestions = useMemo(() => {
    const questions = [
      { id: 1, title: "আপনার পুরো নাম কী?", section: "আপনার পরিচয়", subtitle: "আপনার পার্সোনালাইজড স্টাডি প্ল্যানে এই নামটি ব্যবহার করা হবে।" },
      { id: 2, title: "আপনার ইমেইল অ্যাড্রেস", section: "আপনার পরিচয়", subtitle: "আপনার অ্যাকাউন্টের সাথে সংযুক্ত ভেরিফাইড ইমেইল ঠিকানা।" },
      { id: 3, title: "আপনার সচল মোবাইল নম্বর কোনটি?", section: "যোগাযোগের তথ্য", subtitle: "জরুরি সাপোর্ট এবং অ্যাকাউন্টের নিরাপত্তার জন্য (সম্পূর্ণ গোপন থাকবে)।" },
      { id: 4, title: "আপনার হোয়াটসঅ্যাপ (WhatsApp) নম্বর কোনটি?", section: "যোগাযোগের তথ্য", subtitle: "জরুরি নোটিফিকেশন ও গুরুত্বপূর্ণ স্টাডি মেটেরিয়াল সহজে পাওয়ার জন্য।" },
      { id: 5, title: "IELTS পরীক্ষার সম্ভাব্য তারিখ কবে?", section: "পরীক্ষার পরিকল্পনা", subtitle: "আপনার হাতে ঠিক কতটুকু সময় আছে, সে অনুযায়ী প্রতিদিনের টাস্ক সাজানো হবে।" },
      { id: 6, title: "IELTS দেওয়ার প্রধান উদ্দেশ্য কী?", section: "পরীক্ষার পরিকল্পনা", subtitle: "আপনার মূল লক্ষ্যের সাথে সামঞ্জস্য রেখে প্রয়োজনীয় প্রস্তুতি সাজানো হবে।" },
      { id: 7, title: "আপনার কাঙ্ক্ষিত গন্তব্য কোন দেশ?", section: "পরীক্ষার পরিকল্পনা", subtitle: "নির্দিষ্ট দেশের ইউনিভার্সিটি ও ভিসার রিকোয়ারমেন্ট অনুযায়ী স্কোর টার্গেট করতে সাহায্য করবে।" },
      { id: 8, title: "আপনার কাঙ্ক্ষিত টার্গেট ব্যান্ড কত?", section: "পরীক্ষার পরিকল্পনা", subtitle: "যে স্কোরটি অর্জন করতে চান তা সিলেক্ট করুন। প্রতিটি ব্যান্ডের জন্য রয়েছে আলাদা স্ট্র্যাটেজি।" },
      { id: 9, title: "আগে কি কখনো IELTS বা মক টেস্ট দিয়েছেন?", section: "বর্তমান অবস্থা", subtitle: "আপনার পূর্বের অভিজ্ঞতার ওপর ভিত্তি করে পড়ার গভীরতা নির্ধারণ করা হবে।" }
    ];

    if (formData.taken_before) {
      questions.push({ id: 10, title: "আগের টেস্টে আপনার ব্যান্ড স্কোর কত ছিল?", section: "বর্তমান অবস্থা", subtitle: "পূর্ববর্তী ব্যান্ডের ওপর ভিত্তি করে বর্তমান টার্গেটে পৌঁছানোর গ্যাপ বিশ্লেষণ করা হবে।" });
    }

    questions.push(
      { id: 11, title: "বর্তমানে নিজের ইংরেজি দক্ষতাকে কীভাবে মূল্যায়ন করবেন?", section: "দক্ষতা ও রুটিন", subtitle: "সততার সাথে নিজের অবস্থান জানান, কোনো দ্বিধার কারণ নেই।" },
      { id: 12, title: "বর্তমানে আপনি কোন পেশায় যুক্ত আছেন?", section: "দক্ষতা ও রুটিন", subtitle: "আপনার দৈনন্দিন ব্যস্ততার সাথে মিলিয়ে পড়ার সময় সাজানো হবে।" },
      { id: 13, title: "প্রতিদিন পড়ার জন্য গড়ে কতটুকু সময় দিতে পারবেন?", section: "দক্ষতা ও রুটিন", subtitle: "বাস্তবসম্মত সময় নির্বাচন করুন, নিয়মিত অল্প পড়াও অনেক কার্যকর।" },
      { id: 14, title: "দিনের কোন সময়ে পড়তে আপনার বেশি ভালো লাগে?", section: "দক্ষতা ও রুটিন", subtitle: "আপনার সবচেয়ে মনোযোগের সময়টি জানান।" },
      { id: 15, title: "৪টি মডিউলের মধ্যে কোনটি আপনার কাছে সবচেয়ে কঠিন লাগে?", section: "মডিউল ফোকাস", subtitle: "এই মডিউলটিতে আপনার দুর্বলতা কাটাতে রোডম্যাপে সর্বোচ্চ জোর দেওয়া হবে।" },
      { id: 16, title: "এরপরে কোন মডিউলটিতে কিছুটা দুর্বলতা অনুভব করেন?", section: "মডিউল ফোকাস", subtitle: "দ্বিতীয় গুরুত্বপূর্ণ মডিউলটি নির্বাচন করুন।" },
      { id: 17, title: `${formData.hardest_module} মডিউলে নির্দিষ্ট কোন জায়গাগুলোতে বেশি সমস্যা হয়?`, section: "দুর্বলতা চিহ্নিতকরণ", subtitle: "আপনার প্রধান সমস্যাগুলো সিলেক্ট করুন (একাধিক সিলেক্ট করতে পারেন):" },
      { id: 18, title: "স্পিকিং অনুশীলনের জন্য আপনার কি কোনো পার্টনার আছেন?", section: "প্র্যাকটিস এনভায়রনমেন্ট", subtitle: "পার্টনার না থাকলেও চিন্তা নেই, একা একা প্র্যাকটিসের বিশেষ গাইড দেওয়া হবে।" },
      { id: 19, title: "IELTS নিয়ে আপনার মনে বিশেষ কোনো দ্বিধা বা ভয় আছে? (ঐচ্ছিক)", section: "শেষ কথা", subtitle: "আপনার মনের যে কোনো কথা নিঃসংকোচে লিখুন, কোচ সেটিকে গুরুত্ব দেবেন।" }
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
        setErrorMessage("অনুগ্রহ করে আপনার সচল মোবাইল নম্বরটি লিখুন।");
        return false;
      }
      if (!bdPhoneRegex.test(cleanPhone)) {
        setErrorMessage("সঠিক ১১ ডিজিটের বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 017XXXXXXXX)।");
        return false;
      }
    } else if (qId === 4) {
      const cleanWa = formData.whatsapp.trim();
      const bdPhoneRegex = /^01[3-9]\d{8}$/;
      if (!cleanWa) {
        setErrorMessage("অনুগ্রহ করে আপনার WhatsApp নম্বরটি লিখুন।");
        return false;
      }
      if (!bdPhoneRegex.test(cleanWa)) {
        setErrorMessage("সঠিক ১১ ডিজিটের WhatsApp নম্বর দিন (যেমন: 017XXXXXXXX)।");
        return false;
      }
    } else if (qId === 5) {
      if (!formData.notDecidedDate && !formData.exam_date) {
        setErrorMessage("একটি ভবিষ্যৎ পরীক্ষার তারিখ নির্বাচন করুন অথবা 'নির্দিষ্ট করিনি' অপশনটি বেছে নিন।");
        return false;
      }
    } else if (qId === 17) {
      if (!formData.weakness_details || formData.weakness_details.length < 1) {
        setErrorMessage("অনুগ্রহ করে অন্তত ১টি সমস্যা নির্বাচন করুন।");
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
      // Sync target band and phone to local storage
      if (formData.target_band) {
        localStorage.setItem("ptc_target_band", formData.target_band);
        localStorage.setItem("ielts_target_band", formData.target_band);
      }
      if (formData.phone) {
        localStorage.setItem("ielts_mobile_number", formData.phone);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      
      {/* Clean, Human-Designed Minimal Modal Container */}
      <div 
        className="relative w-full max-w-3xl bg-white rounded-3xl border border-slate-200/90 overflow-hidden flex flex-col max-h-[92vh] shadow-2xl shadow-slate-900/15"
      >
        
        {/* Top Slim Progress Strip (Vibrant Royal Blue) */}
        <div className="w-full bg-slate-100 h-1.5 overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Minimalist Header Bar */}
        <div className="pt-5 px-6 sm:px-8 pb-4 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold">
              {currentQ.section}
            </span>
            <span>•</span>
            <span className="font-mono text-slate-700">ধাপ {currentStepIndex + 1} / {totalQuestionsCount}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition cursor-pointer"
            aria-label="Close"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Modal Scrollable Body: Clean, Roomy, Human-Centric */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 lg:p-10 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16 }}
              className="space-y-6"
            >
              
              {/* Question Heading & Subtitle */}
              <div className="space-y-1.5">
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 leading-snug tracking-tight font-sans">
                  {currentQ.title}
                </h2>
                {currentQ.subtitle && (
                  <p className="text-sm sm:text-base text-slate-500 font-normal leading-relaxed">
                    {currentQ.subtitle}
                  </p>
                )}
              </div>

              {/* Question Inputs */}
              
              {/* Q1: Name */}
              {currentQ.id === 1 && (
                <div className="space-y-2 pt-2">
                  <input
                    type="text"
                    value={formData.full_name}
                    onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                    placeholder="আপনার পূর্ণ নাম (যেমন: সাজিদ হাসান)"
                    className="w-full h-13 px-4 bg-white border-2 border-slate-200 rounded-2xl text-base font-semibold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition"
                    autoFocus
                  />
                  <p className="text-xs text-slate-400">আপনার স্টাডি প্ল্যান ও ড্যাশবোর্ডে এই নামটি থাকবে।</p>
                </div>
              )}

              {/* Q2: Email */}
              {currentQ.id === 2 && (
                <div className="space-y-2 pt-2">
                  <div className="relative">
                    <input
                      type="text"
                      value={formData.email}
                      readOnly
                      disabled
                      className="w-full h-13 px-4 pr-24 bg-slate-50 border border-slate-200 rounded-2xl text-base font-mono text-slate-700 cursor-not-allowed select-none shadow-xs"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-emerald-600 flex items-center space-x-1">
                      <span>✓ সংযুক্ত</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">সাইন-ইন করা অ্যাকাউন্টের সাথে সুরক্ষিতভাবে কানেক্টেড।</p>
                </div>
              )}

              {/* Q3: Phone */}
              {currentQ.id === 3 && (
                <div className="space-y-2 pt-2">
                  <div className="relative flex items-center">
                    <div className="absolute left-3 flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-700">
                      <span>🇧🇩</span>
                      <span>+880</span>
                    </div>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-13 pl-24 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-base font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition"
                      autoFocus
                    />
                  </div>
                  <p className="text-xs text-slate-400">পরীক্ষা ও স্টাডি রিমাইন্ডার পেতে আপনার সক্রিয় নম্বর দিন।</p>
                </div>
              )}

              {/* Q4: WhatsApp */}
              {currentQ.id === 4 && (
                <div className="space-y-3 pt-2">
                  <div className="relative flex items-center">
                    <div className="absolute left-3 flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-xs font-bold text-emerald-700">
                      <span>WhatsApp</span>
                    </div>
                    <input
                      type="tel"
                      value={formData.whatsapp}
                      onChange={e => setFormData({ ...formData, whatsapp: e.target.value, sameAsPhone: false })}
                      placeholder="01XXXXXXXXX"
                      className="w-full h-13 pl-28 pr-4 bg-white border-2 border-slate-200 rounded-2xl text-base font-mono font-bold text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition"
                    />
                  </div>

                  <label className="flex items-center space-x-3 text-sm font-medium text-slate-700 cursor-pointer p-3 rounded-xl bg-slate-50 border border-slate-200/80 hover:bg-slate-100/70 transition">
                    <input
                      type="checkbox"
                      checked={formData.sameAsPhone}
                      onChange={e => handleToggleSameAsPhone(e.target.checked)}
                      className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span>মোবাইল নম্বরটাই আমার হোয়াটসঅ্যাপ নম্বর</span>
                  </label>
                </div>
              )}

              {/* Q5: Exam Date */}
              {currentQ.id === 5 && (
                <div className="space-y-3 pt-2">
                  <input
                    type="date"
                    value={formData.exam_date}
                    disabled={formData.notDecidedDate}
                    min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                    onChange={e => setFormData({ ...formData, exam_date: e.target.value, notDecidedDate: false })}
                    className={`w-full h-13 px-4 bg-white border-2 border-slate-200 rounded-2xl text-base font-medium text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition ${
                      formData.notDecidedDate ? "opacity-30 cursor-not-allowed bg-slate-100" : ""
                    }`}
                  />

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, notDecidedDate: !formData.notDecidedDate, exam_date: "" })}
                    className={`w-full py-3.5 px-4 rounded-2xl text-sm font-semibold transition flex items-center justify-center gap-2.5 cursor-pointer border-2 ${
                      formData.notDecidedDate 
                        ? "bg-blue-50 border-blue-600 text-blue-900 shadow-xs" 
                        : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700"
                    }`}
                  >
                    <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${formData.notDecidedDate ? "border-blue-600 bg-blue-600" : "border-slate-300"}`}>
                      {formData.notDecidedDate && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                    </span>
                    <span>এখনো নির্দিষ্ট করিনি (৮ সপ্তাহের স্ট্যান্ডার্ড প্ল্যান)</span>
                  </button>
                </div>
              )}

              {/* Q6: Purpose */}
              {currentQ.id === 6 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {[
                    { label: "উচ্চশিক্ষা বা স্কলারশিপের জন্য", hint: "ব্যাচেলর, মাস্টার্স বা পিএইচডি" },
                    { label: "ইমিগ্রেশন বা পিআর (PR) এর জন্য", hint: "স্কিলড মাইগ্রেশন আবেদন" },
                    { label: "বিদেশে চাকরির জন্য", hint: "প্রফেশনাল জব ও ক্যারিয়ার গ্রোথ" },
                    { label: "ব্যক্তিগত দক্ষতা বৃদ্ধি ও অন্যান্য", hint: "ইংরেজি সক্ষমতা যাচাই" }
                  ].map(option => {
                    const isSelected = formData.exam_purpose === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, exam_purpose: option.label })}
                        className={`p-4 rounded-2xl border-2 text-left transition flex items-start justify-between cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="text-sm sm:text-base font-bold block">{option.label}</span>
                          <span className="text-xs text-slate-500 font-normal block">{option.hint}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q7: Target Country */}
              {currentQ.id === 7 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {[
                    "যুক্তরাজ্য (UK)",
                    "কানাডা (Canada)",
                    "অস্ট্রেলিয়া (Australia)",
                    "যুক্তরাষ্ট্র (USA)",
                    "ইউরোপের দেশসমূহ",
                    "এখনো নিশ্চিত নই"
                  ].map(country => {
                    const isSelected = formData.target_country === country;
                    return (
                      <button
                        key={country}
                        type="button"
                        onClick={() => setFormData({ ...formData, target_country: country })}
                        className={`p-4 rounded-2xl border-2 text-center transition flex items-center justify-center cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 font-bold ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 font-medium"
                        }`}
                      >
                        <span className="text-sm sm:text-base">{country}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q8: Target Band */}
              {currentQ.id === 8 && (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                    {[
                      { band: "6.0", level: "Competent" },
                      { band: "6.5", level: "Good" },
                      { band: "7.0", level: "Very Good" },
                      { band: "7.5", level: "High Standard" },
                      { band: "8.0", level: "Very High" },
                      { band: "8.5", level: "Expert" },
                      { band: "9.0", level: "Perfect" }
                    ].map(item => {
                      const isSelected = formData.target_band === item.band;
                      return (
                        <button
                          key={item.band}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, target_band: item.band });
                            localStorage.setItem("ptc_target_band", item.band);
                            localStorage.setItem("ielts_target_band", item.band);
                          }}
                          className={`p-3.5 sm:p-4 rounded-2xl border-2 transition flex flex-col items-center justify-center cursor-pointer ${
                            isSelected
                              ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 scale-102"
                              : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                          }`}
                        >
                          <span className="text-2xl font-mono font-black">{item.band}</span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${isSelected ? "text-blue-100" : "text-slate-400"}`}>
                            Band
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-500 text-center font-medium">
                    অধিকাংশ টপ ইউনিভার্সিটির জন্য Band 7.0 বা 7.5 আদর্শ লক্ষ্য।
                  </p>
                </div>
              )}

              {/* Q9: Taken Before? */}
              {currentQ.id === 9 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  {[
                    { label: "হ্যাঁ, অভিজ্ঞতা আছে", value: true, desc: "পূর্বে অফিসিয়াল IELTS বা কোনো ফুল মক টেস্ট দিয়েছি" },
                    { label: "না, সম্পূর্ণ নতুন", value: false, desc: "এই প্রথম আনুষ্ঠানিকভাবে IELTS প্রস্তুতি শুরু করছি" }
                  ].map(item => {
                    const isSelected = formData.taken_before === item.value;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, taken_before: item.value })}
                        className={`p-5 rounded-2xl border-2 text-left transition flex items-start justify-between cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="text-base font-bold block">{item.label}</span>
                          <span className="text-xs text-slate-500 font-normal leading-relaxed block">{item.desc}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q10: Previous Band Score (conditional) */}
              {currentQ.id === 10 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {[
                    { label: "৫.০ এর নিচে", desc: "বেসিক ফাউন্ডেশনে কাজ করা জরুরি" },
                    { label: "৫.০ – ৫.৫ ব্যান্ড", desc: "মোটামুটি দক্ষতা, টেকনিকে ঘাটতি" },
                    { label: "৬.০ – ৬.৫ ব্যান্ড", desc: "ভালো দক্ষতা, সামান্য পুশ দরকার" },
                    { label: "৭.০ বা তার বেশি", desc: "উচ্চ দক্ষতা, টপ ব্যান্ডের লক্ষ্য" }
                  ].map(option => {
                    const isSelected = formData.previous_band === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, previous_band: option.label })}
                        className={`p-4 rounded-2xl border-2 text-left transition flex items-center justify-between cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="text-sm sm:text-base font-bold block">{option.label}</span>
                          <span className="text-xs text-slate-500 font-normal block">{option.desc}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q11: Self Rating */}
              {currentQ.id === 11 && (
                <div className="space-y-2.5 pt-2">
                  {[
                    { label: "বেসিক পর্যায়", desc: "গ্রামার, বাক্য গঠন ও শব্দভাণ্ডারে অনেক সমস্যা অনুভব করি" },
                    { label: "মোটামুটি বুঝি, বলতে ও লিখতে আটকাই", desc: "পড়লে বুঝতে পারি কিন্তু নিজে গুছিয়ে লিখতে বা বলতে গেলে জড়তা আসে" },
                    { label: "মাঝারি দক্ষতা আছে", desc: "মোটামুটি গুছিয়ে প্রকাশ করতে পারি, তবে জটিল স্ট্রাকচারে ভুল হয়" },
                    { label: "ভালো দক্ষতা আছে", desc: "ভাষা বেশ ভালো পারি, শুধু IELTS পরীক্ষার ফরম্যাট ও স্ট্র্যাটেজি জানা দরকার" },
                    { label: "খুব ভালো ও অনর্গল", desc: "স্বাভাবিকভাবে ইংরেজি ব্যবহার করি, লক্ষ্য Band 8.0 বা তার বেশি" }
                  ].map(option => {
                    const isSelected = formData.self_rating === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, self_rating: option.label })}
                        className={`w-full p-4 rounded-2xl border-2 text-left transition flex items-center justify-between cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="space-y-0.5 pr-3">
                          <span className="text-sm sm:text-base font-bold block">{option.label}</span>
                          <span className="text-xs text-slate-500 font-normal block">{option.desc}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q12: Occupation */}
              {currentQ.id === 12 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {[
                    { label: "শিক্ষার্থী (Student)", desc: "কলেজ বা বিশ্ববিদ্যালয়ে অধ্যয়নরত" },
                    { label: "চাকরিজীবী (Job Holder)", desc: "ফুল-টাইম বা পার্ট-টাইম চাকরিতে যুক্ত" },
                    { label: "উদ্যোক্তা বা ব্যবসায়ী", desc: "ব্যক্তিগত ব্যবসা পরিচালনা করি" },
                    { label: "গৃহিণী (Homemaker)", desc: "পারিবারিক দায়িত্বের পাশাপাশি পড়াশোনা" },
                    { label: "ফুল-টাইম IELTS প্রস্তুতি নিচ্ছি", desc: "অন্যান্য কাজের চাপ নেই, পূর্ণ মনোযোগ" }
                  ].map(option => {
                    const isSelected = formData.occupation === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, occupation: option.label })}
                        className={`p-4 rounded-2xl border-2 text-left transition flex items-center justify-between cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="text-sm sm:text-base font-bold block">{option.label}</span>
                          <span className="text-xs text-slate-500 font-normal block">{option.desc}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q13: Daily Study Hours */}
              {currentQ.id === 13 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {[
                    { label: "১ ঘণ্টার কম", desc: "ব্যস্ত শিডিউলের মাঝেও অল্প সময়" },
                    { label: "১ থেকে ২ ঘণ্টা", desc: "নিয়মিত ও ধারাবাহিক প্র্যাকটিস" },
                    { label: "২ থেকে ৪ ঘণ্টা", desc: "গভীর ও লক্ষ্যভিত্তিক পড়াশোনা" },
                    { label: "৪ ঘণ্টার বেশি", desc: "ফুল-টাইম নিবিড় প্রস্তুতি" }
                  ].map(option => {
                    const isSelected = formData.daily_study_hours === option.label;
                    return (
                      <button
                        key={option.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, daily_study_hours: option.label })}
                        className={`p-4 rounded-2xl border-2 text-left transition flex items-center justify-between cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <span className="text-sm sm:text-base font-bold block">{option.label}</span>
                          <span className="text-xs text-slate-500 font-normal block">{option.desc}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q14: Preferred Study Time */}
              {currentQ.id === 14 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {[
                    { label: "সকালবেলা", sub: "দিনের শান্ত পরিবেশ" },
                    { label: "দুপুরবেলা", sub: "কাজের ফাঁকে সময়" },
                    { label: "বিকেল / সন্ধ্যা", sub: "দিনের শেষভাগে" },
                    { label: "রাত বা গভীর রাত", sub: "নিরিবিলি ফোকাসড সময়" },
                    { label: "যখনই সুযোগ পাই", sub: "ফ্লেক্সিবল রুটিন" }
                  ].map(item => {
                    const isSelected = formData.study_time_pref === item.label;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, study_time_pref: item.label })}
                        className={`p-4 rounded-2xl border-2 text-center transition flex flex-col items-center justify-center cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <span className="text-sm sm:text-base font-bold">{item.label}</span>
                        <span className="text-xs text-slate-400 mt-0.5">{item.sub}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q15: Hardest Module — 4 Balanced Clean Cards */}
              {currentQ.id === 15 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {[
                    { mod: "লিসেনিং", tag: "Listening", desc: "অডিও অ্যাকসেন্ট ও স্পেলিং" },
                    { mod: "রিডিং", tag: "Reading", desc: "বড় প্যাসেজ ও টাইমিং" },
                    { mod: "রাইটিং", tag: "Writing", desc: "আইডিয়া ও গ্রামার স্ট্রাকচার" },
                    { mod: "স্পিকিং", tag: "Speaking", desc: "ফ্লুয়েন্সি ও কথা বলার জড়তা" }
                  ].map(item => {
                    const isSelected = formData.hardest_module === item.mod;
                    return (
                      <button
                        key={item.mod}
                        type="button"
                        onClick={() => setFormData({ 
                          ...formData, 
                          hardest_module: item.mod,
                          weakness_details: [] // reset weakness when primary changes
                        })}
                        className={`p-5 rounded-2xl border-2 transition flex flex-col items-center justify-center text-center space-y-1.5 cursor-pointer ${
                          isSelected
                            ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 scale-102"
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <span className={`text-[11px] font-mono font-bold uppercase tracking-wider ${isSelected ? "text-blue-100" : "text-blue-600"}`}>
                          {item.tag}
                        </span>
                        <span className="text-lg font-black">{item.mod}</span>
                        <span className={`text-xs ${isSelected ? "text-blue-100" : "text-slate-400"}`}>
                          {item.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q16: Second Hardest Module */}
              {currentQ.id === 16 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                  {["লিসেনিং", "রিডিং", "রাইটিং", "স্পিকিং", "কোনোটিই নয়"].map(mod => {
                    const isSelected = formData.second_hardest_module === mod;
                    return (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => setFormData({ ...formData, second_hardest_module: mod })}
                        className={`p-4 rounded-2xl border-2 text-center transition flex items-center justify-center cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 font-bold ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 font-medium"
                        }`}
                      >
                        <span className="text-sm sm:text-base">{mod}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q17: Specific Weakness Points (Multi-select) */}
              {currentQ.id === 17 && (
                <div className="space-y-3 pt-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 px-1">
                    <span>আপনার প্রধান সমস্যাগুলো নির্বাচন করুন:</span>
                    <span className="text-blue-600 font-mono font-bold">সিলেক্টেড: {formData.weakness_details.length}টি</span>
                  </div>
                  <div className="space-y-2">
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
                          className={`w-full p-4 rounded-2xl text-sm font-semibold text-left transition border-2 cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? "bg-blue-50/80 border-blue-600 text-blue-950 shadow-xs"
                              : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                          }`}
                        >
                          <span>{option}</span>
                          <span className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition ${
                            isSelected 
                              ? "bg-blue-600 border-blue-600 text-white" 
                              : "border-slate-300 bg-white"
                          }`}>
                            {isSelected && (
                              <svg className="w-3.5 h-3.5 stroke-current" viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                  {[
                    { label: "হ্যাঁ, কথা বলার পার্টনার আছে", value: true, desc: "বন্ধু, পরিবারের সদস্য বা স্টাডি গ্রুপের সাথে ইংরেজিতে কথা বলি" },
                    { label: "না, আমাকে একাই প্র্যাকটিস করতে হবে", value: false, desc: "একাকী প্রস্তুতি নিচ্ছি, সেলফ-প্র্যাকটিস গাইড দরকার" }
                  ].map(item => {
                    const isSelected = formData.speaking_partner === item.value;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setFormData({ ...formData, speaking_partner: item.value })}
                        className={`p-5 rounded-2xl border-2 text-left transition flex items-start justify-between cursor-pointer ${
                          isSelected 
                            ? "bg-blue-50/70 border-blue-600 text-blue-950 ring-2 ring-blue-500/10 shadow-xs" 
                            : "bg-white hover:bg-slate-50 border-slate-200 text-slate-800"
                        }`}
                      >
                        <div className="space-y-1">
                          <span className="text-base font-bold block">{item.label}</span>
                          <span className="text-xs text-slate-500 font-normal leading-relaxed block">{item.desc}</span>
                        </div>
                        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected ? "border-blue-600 bg-blue-600 text-white" : "border-slate-300"
                        }`}>
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Q19: Biggest Challenge (Optional) */}
              {currentQ.id === 19 && (
                <div className="space-y-2 pt-2">
                  <textarea
                    rows={4}
                    value={formData.biggest_challenge}
                    onChange={e => setFormData({ ...formData, biggest_challenge: e.target.value })}
                    placeholder="যেমন: পরীক্ষার হলে সময়ের চাপ সামলানো কঠিন লাগে, বা রাইটিং টাস্ক ২ তে সঠিক পয়েন্ট খুঁজে পাই না..."
                    className="w-full p-4 bg-white border-2 border-slate-200 rounded-2xl text-sm sm:text-base font-medium text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 shadow-xs transition"
                    autoFocus
                  />
                  <p className="text-xs text-slate-400">এটি সম্পূর্ণ ঐচ্ছিক। আপনার মনে কোনো নির্দিষ্ট ভয় বা প্রশ্ন থাকলে লিখে রাখতে পারেন।</p>
                </div>
              )}

              {/* Error Notice */}
              {errorMessage && (
                <div className="flex items-center space-x-2 text-rose-700 text-xs sm:text-sm font-semibold bg-rose-50 p-3.5 rounded-xl border border-rose-200 animate-in fade-in duration-150">
                  <span className="w-2 h-2 rounded-full bg-rose-600 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Minimalist Footer Navigation Bar */}
        <div className="px-6 sm:px-8 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStepIndex === 0 || isSubmitting}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center space-x-1.5 cursor-pointer ${
              currentStepIndex === 0 
                ? "opacity-25 cursor-not-allowed text-slate-400" 
                : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
            }`}
          >
            <span>← আগের ধাপ</span>
          </button>

          {currentStepIndex === totalQuestionsCount - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center space-x-2 cursor-pointer shadow-md shadow-blue-500/20 active:scale-[0.99] transition"
            >
              <span>{isSubmitting ? "সংরক্ষণ হচ্ছে..." : "রোডম্যাপ তৈরি করুন"}</span>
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
              className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold flex items-center space-x-1.5 cursor-pointer shadow-md shadow-blue-500/15 active:scale-[0.99] transition"
            >
              <span>পরবর্তী ধাপ</span>
              <span>→</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
