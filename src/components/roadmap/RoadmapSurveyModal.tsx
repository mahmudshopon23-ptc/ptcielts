import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  Calendar, 
  User, 
  Mail, 
  Phone, 
  MessageSquare, 
  Target, 
  GraduationCap, 
  Sparkles,
  AlertCircle
} from "lucide-react";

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
      { id: 1, title: "আপনার নাম কী?", section: "সেকশন ১ — আপনার পরিচয়" },
      { id: 2, title: "আপনার ইমেইল ঠিকানা কী?", section: "সেকশন ১ — আপনার পরিচয়" },
      { id: 3, title: "আপনার ফোন নম্বর কী?", section: "সেকশন ১ — আপনার পরিচয়" },
      { id: 4, title: "আপনার WhatsApp নম্বর কী?", section: "সেকশন ১ — আপনার পরিচয়" },
      { id: 5, title: "আপনার IELTS পরীক্ষার তারিখ কবে?", section: "সেকশন ২ — পরীক্ষার তথ্য" },
      { id: 6, title: "আপনি IELTS কেন দিচ্ছেন?", section: "সেকশন ২ — পরীক্ষার তথ্য" },
      { id: 7, title: "কোন দেশে যেতে চান?", section: "সেকশন ২ — পরীক্ষার তথ্য" },
      { id: 8, title: "আপনার টার্গেট ব্যান্ড কত?", section: "সেকশন ২ — পরীক্ষার তথ্য" },
      { id: 9, title: "আগে কি কখনো IELTS দিয়েছেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা" }
    ];

    if (formData.taken_before) {
      questions.push({ id: 10, title: "তখন কত ব্যান্ড পেয়েছিলেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা" });
    }

    questions.push(
      { id: 11, title: "নিজের ইংরেজি দক্ষতা কেমন মনে করেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা" },
      { id: 12, title: "আপনি এখন কী করেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা" },
      { id: 13, title: "প্রতিদিন কত ঘণ্টা পড়তে পারবেন?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা" },
      { id: 14, title: "কখন পড়া আপনার সবচেয়ে সুবিধা হয়?", section: "সেকশন ৩ — আপনার বর্তমান অবস্থা" },
      { id: 15, title: "কোন মডিউল সবচেয়ে কঠিন লাগে?", section: "সেকশন ৪ — দুর্বলতা বিশ্লেষণ" },
      { id: 16, title: "দ্বিতীয় সবচেয়ে কঠিন কোনটি?", section: "সেকশন ৪ — দুর্বলতা বিশ্লেষণ" },
      { id: 17, title: `সেই মডিউলে (${formData.hardest_module}) ঠিক কোথায় কোথায় সমস্যা হয়?`, section: "সেকশন ৪ — দুর্বলতা বিশ্লেষণ" },
      { id: 18, title: "স্পিকিং প্র্যাকটিস করার কেউ আছে আপনার?", section: "সেকশন ৫ — আরেকটু জানি" },
      { id: 19, title: "(ঐচ্ছিক) IELTS নিয়ে আপনার সবচেয়ে বড় ভয় বা সমস্যা কী?", section: "সেকশন ৫ — আরেকটু জানি" }
    );

    return questions;
  }, [formData.taken_before, formData.hardest_module]);

  const currentQ = activeQuestions[currentStepIndex] || activeQuestions[0];
  const totalQuestionsCount = activeQuestions.length;

  // Validation function for current step
  const validateCurrentStep = (): boolean => {
    setErrorMessage(null);
    const qId = currentQ.id;

    if (qId === 1) {
      if (!formData.full_name.trim()) {
        setErrorMessage("অনুগ্রহ করে আপনার নাম লিখুন।");
        return false;
      }
    } else if (qId === 3) {
      const cleanPhone = formData.phone.trim();
      const bdPhoneRegex = /^01[3-9]\d{8}$/;
      if (!cleanPhone) {
        setErrorMessage("অনুগ্রহ করে আপনার ফোন নম্বর লিখুন।");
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Top Header: Section + Progress Bar + Close */}
        <div className="px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
          <div className="flex items-center justify-between mb-2">
            <div>
              <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                {currentQ.section}
              </span>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                প্রশ্ন {currentStepIndex + 1} / {totalQuestionsCount}
              </div>
            </div>
            
            <button
              onClick={onClose}
              disabled={isSubmitting}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition cursor-pointer"
              title="বন্ধ করুন"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <motion.div 
              className="bg-gradient-to-r from-amber-500 to-blue-600 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentStepIndex + 1) / totalQuestionsCount) * 100}%` }}
              transition={{ duration: 0.25 }}
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ.id}
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              {/* Question Heading */}
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-black text-slate-900 dark:text-white leading-snug">
                  {currentQ.title}
                </h2>
              </div>

              {/* Render Question Inputs */}
              
              {/* Q1: Name */}
              {currentQ.id === 1 && (
                <div className="space-y-2">
                  <div className="relative">
                    <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={formData.full_name}
                      onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                      placeholder="আপনার পূর্ণ নাম লিখুন"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                      autoFocus
                    />
                  </div>
                  <p className="text-xs text-slate-500">আপনার রোডম্যাপ এবং সার্টিফিকেটে এই নামটি ব্যবহৃত হবে।</p>
                </div>
              )}

              {/* Q2: Email */}
              {currentQ.id === 2 && (
                <div className="space-y-2">
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={formData.email}
                      readOnly
                      disabled
                      className="w-full pl-10 pr-4 py-3 bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-medium text-slate-600 dark:text-slate-300 cursor-not-allowed select-none"
                    />
                  </div>
                  <p className="text-xs text-slate-500">আপনার সাইন-ইন করা অ্যাকাউন্টের সাথে স্বয়ংক্রিয়ভাবে সংযুক্ত।</p>
                </div>
              )}

              {/* Q3: Phone */}
              {currentQ.id === 3 && (
                <div className="space-y-2">
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="01XXXXXXXXX"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-mono font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                      autoFocus
                    />
                  </div>
                  <p className="text-xs text-slate-500">জরুরি সহায়তা এবং অ্যাকাউন্টের ভেরিফিকেশনের জন্য ব্যবহৃত হবে (সম্পূর্ণ গোপন থাকবে)।</p>
                </div>
              )}

              {/* Q4: WhatsApp */}
              {currentQ.id === 4 && (
                <div className="space-y-4">
                  <div className="relative">
                    <MessageSquare className="absolute left-3.5 top-3.5 h-4 w-4 text-emerald-500" />
                    <input
                      type="tel"
                      value={formData.whatsapp}
                      onChange={e => setFormData({ ...formData, whatsapp: e.target.value, sameAsPhone: false })}
                      placeholder="01XXXXXXXXX"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-mono font-medium text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <label className="flex items-center space-x-2.5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.sameAsPhone}
                      onChange={e => handleToggleSameAsPhone(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                    <span>ফোন নম্বরটাই আমার WhatsApp নম্বর</span>
                  </label>
                </div>
              )}

              {/* Q5: Exam Date */}
              {currentQ.id === 5 && (
                <div className="space-y-4">
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                    <input
                      type="date"
                      value={formData.exam_date}
                      disabled={formData.notDecidedDate}
                      min={new Date(Date.now() + 86400000).toISOString().split("T")[0]}
                      onChange={e => setFormData({ ...formData, exam_date: e.target.value, notDecidedDate: false })}
                      className={`w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-500 ${
                        formData.notDecidedDate ? "opacity-40 cursor-not-allowed" : ""
                      }`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, notDecidedDate: !formData.notDecidedDate, exam_date: "" })}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer border ${
                      formData.notDecidedDate 
                        ? "bg-blue-50 dark:bg-blue-950/60 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-sky-300" 
                        : "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <CheckCircle2 className={`h-4 w-4 ${formData.notDecidedDate ? "text-blue-600" : "text-slate-400"}`} />
                    <span>এখনো ঠিক করিনি (স্বয়ংক্রিয় ৮ সপ্তাহের ট্র্যাক)</span>
                  </button>
                </div>
              )}

              {/* Q6: Purpose */}
              {currentQ.id === 6 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "উচ্চশিক্ষার জন্য",
                    "ইমিগ্রেশন-PR এর জন্য",
                    "চাকরির জন্য",
                    "স্কলারশিপের জন্য",
                    "অন্যান্য"
                  ].map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFormData({ ...formData, exam_purpose: option })}
                      className={`py-3 px-4 rounded-xl text-xs font-bold text-left transition border cursor-pointer ${
                        formData.exam_purpose === option
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {/* Q7: Target Country */}
              {currentQ.id === 7 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "যুক্তরাজ্য (UK)",
                    "কানাডা",
                    "অস্ট্রেলিয়া",
                    "আমেরিকা (USA)",
                    "ইউরোপ",
                    "এখনো ঠিক করিনি"
                  ].map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFormData({ ...formData, target_country: option })}
                      className={`py-3 px-4 rounded-xl text-xs font-bold text-left transition border cursor-pointer ${
                        formData.target_country === option
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {/* Q8: Target Band */}
              {currentQ.id === 8 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {["6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"].map(band => (
                      <button
                        key={band}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, target_band: band });
                          localStorage.setItem("ptc_target_band", band);
                          localStorage.setItem("ielts_target_band", band);
                        }}
                        className={`py-3 rounded-2xl text-sm font-mono font-black transition border cursor-pointer flex flex-col items-center justify-center ${
                          formData.target_band === band
                            ? "bg-amber-500 text-white border-amber-500 shadow-md scale-105"
                            : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        <span>{band}</span>
                        <span className="text-[9px] font-normal opacity-80 uppercase">Band</span>
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 text-center">
                    নির্বাচিত টার্গেট ব্যান্ড ড্যাশবোর্ডের Band 9.0 ট্র্যাকার ও স্ট্যাটসের সাথে স্বয়ংক্রিয়ভাবে সিঙ্ক হবে।
                  </p>
                </div>
              )}

              {/* Q9: Taken Before? */}
              {currentQ.id === 9 && (
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "হ্যাঁ", value: true },
                    { label: "না", value: false }
                  ].map(item => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setFormData({ ...formData, taken_before: item.value })}
                      className={`py-4 rounded-2xl text-sm font-bold transition border cursor-pointer text-center ${
                        formData.taken_before === item.value
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Q10: Previous Band Score (conditional) */}
              {currentQ.id === 10 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "৫.০-এর কম",
                    "৫.০-৫.৫",
                    "৬.০-৬.৫",
                    "৭.০ বা তার বেশি"
                  ].map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFormData({ ...formData, previous_band: option })}
                      className={`py-3 px-4 rounded-xl text-xs font-bold text-left transition border cursor-pointer ${
                        formData.previous_band === option
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {/* Q11: Self Rating */}
              {currentQ.id === 11 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "খুব দুর্বল",
                    "দুর্বল",
                    "মাঝারি",
                    "ভালো",
                    "খুব ভালো"
                  ].map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFormData({ ...formData, self_rating: option })}
                      className={`py-3 px-4 rounded-xl text-xs font-bold text-left transition border cursor-pointer ${
                        formData.self_rating === option
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {/* Q12: Occupation */}
              {currentQ.id === 12 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "ছাত্র/ছাত্রী",
                    "চাকরিজীবী",
                    "ব্যবসায়ী",
                    "গৃহিণী",
                    "অন্যান্য"
                  ].map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFormData({ ...formData, occupation: option })}
                      className={`py-3 px-4 rounded-xl text-xs font-bold text-left transition border cursor-pointer ${
                        formData.occupation === option
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {/* Q13: Daily Study Hours */}
              {currentQ.id === 13 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "১ ঘণ্টার কম",
                    "১-২ ঘণ্টা",
                    "২-৪ ঘণ্টা",
                    "৪ ঘণ্টার বেশি"
                  ].map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFormData({ ...formData, daily_study_hours: option })}
                      className={`py-3 px-4 rounded-xl text-xs font-bold text-left transition border cursor-pointer ${
                        formData.daily_study_hours === option
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {/* Q14: Preferred Study Time */}
              {currentQ.id === 14 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    "সকাল",
                    "দুপুর",
                    "বিকাল-সন্ধ্যা",
                    "রাত",
                    "যেকোনো সময়"
                  ].map(option => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setFormData({ ...formData, study_time_pref: option })}
                      className={`py-3 px-4 rounded-xl text-xs font-bold text-left transition border cursor-pointer ${
                        formData.study_time_pref === option
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              )}

              {/* Q15: Hardest Module */}
              {currentQ.id === 15 && (
                <div className="grid grid-cols-2 gap-3">
                  {["লিসেনিং", "রিডিং", "রাইটিং", "স্পিকিং"].map(mod => (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => setFormData({ 
                        ...formData, 
                        hardest_module: mod,
                        weakness_details: [] // reset specific weakness points when primary changes
                      })}
                      className={`py-4 rounded-2xl text-sm font-bold transition border cursor-pointer text-center ${
                        formData.hardest_module === mod
                          ? "bg-rose-600 text-white border-rose-600 shadow-md"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {mod}
                    </button>
                  ))}
                </div>
              )}

              {/* Q16: Second Hardest Module */}
              {currentQ.id === 16 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {["লিসেনিং", "রিডিং", "রাইটিং", "স্পিকিং", "বলা যাবে না"].map(mod => (
                    <button
                      key={mod}
                      type="button"
                      onClick={() => setFormData({ ...formData, second_hardest_module: mod })}
                      className={`py-3 px-3 rounded-xl text-xs font-bold transition border cursor-pointer text-center ${
                        formData.second_hardest_module === mod
                          ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {mod}
                    </button>
                  ))}
                </div>
              )}

              {/* Q17: Specific Weakness Points (Multi-select) */}
              {currentQ.id === 17 && (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">আপনার সবচেয়ে বড় ২ থেকে ৪টি সমস্যা সিলেক্ট করুন:</p>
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
                          className={`w-full py-3 px-4 rounded-xl text-xs font-bold text-left transition border cursor-pointer flex items-center justify-between ${
                            isSelected
                              ? "bg-rose-50 dark:bg-rose-950/40 border-rose-400 dark:border-rose-700 text-rose-700 dark:text-rose-300"
                              : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                          }`}
                        >
                          <span>{option}</span>
                          <CheckCircle2 className={`h-4 w-4 ${isSelected ? "text-rose-600 dark:text-rose-400" : "text-slate-300 dark:text-slate-700"}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Q18: Speaking Partner */}
              {currentQ.id === 18 && (
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "হ্যাঁ", value: true },
                    { label: "না", value: false }
                  ].map(item => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => setFormData({ ...formData, speaking_partner: item.value })}
                      className={`py-4 rounded-2xl text-sm font-bold transition border cursor-pointer text-center ${
                        formData.speaking_partner === item.value
                          ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                          : "bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Q19: Biggest Challenge (Optional) */}
              {currentQ.id === 19 && (
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    value={formData.biggest_challenge}
                    onChange={e => setFormData({ ...formData, biggest_challenge: e.target.value })}
                    placeholder="যেমন: সময়ের মধ্যে রিডিং প্যাসেজ শেষ করতে পারি না বা রাইটিং টাস্ক ২ তে নার্ভাস লাগে..."
                    className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    autoFocus
                  />
                  <p className="text-xs text-slate-500">এটি ঐচ্ছিক। আপনার নির্দিষ্ট কোনো ভয় থাকলে লিখে রাখতে পারেন, এআই কোচ সেটিকে অগ্রাধিকার দেবে।</p>
                </div>
              )}

              {/* Error Notice */}
              {errorMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center space-x-2 text-rose-600 dark:text-rose-400 text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 p-3 rounded-xl border border-rose-200 dark:border-rose-900"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </motion.div>
              )}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer Navigation */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStepIndex === 0 || isSubmitting}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer ${
              currentStepIndex === 0 
                ? "opacity-30 cursor-not-allowed text-slate-400" 
                : "text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>পূর্ববর্তী</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={isSubmitting}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center space-x-1.5 shadow-md shadow-blue-500/20 cursor-pointer"
          >
            <span>
              {currentStepIndex === totalQuestionsCount - 1 ? "জমা দিন ও রোডম্যাপ তৈরি করুন" : "পরবর্তী"}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
