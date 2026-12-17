import React, { useState, useRef } from "react";
import { 
  X, 
  Copy, 
  Check, 
  CheckCircle2, 
  ArrowRight, 
  MessageCircle, 
  UploadCloud, 
  Trash2, 
  ImageIcon,
  Clock,
  ShieldCheck
} from "lucide-react";
import { BKASH_CONFIG } from "../constants/payment";
import { supabase } from "../lib/supabase";

interface BkashPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlan: {
    id: string;
    name: string;
    price: number;
    duration: string;
  };
  userId?: string;
  candidateName?: string;
  candidateEmail?: string;
  onSuccess?: (detail: { txn: string; planName: string; amount: number; senderNumber?: string }) => void;
}

export default function BkashPaymentModal({
  isOpen,
  onClose,
  selectedPlan,
  userId = "guest_user",
  candidateName = "Candidate",
  candidateEmail = "student@ptcielts.com",
  onSuccess
}: BkashPaymentModalProps) {
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [txnId, setTxnId] = useState("");
  const [senderNumber, setSenderNumber] = useState("");
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [screenshotFileName, setScreenshotFileName] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [successDetail, setSuccessDetail] = useState<{ txn: string; planName: string; amount: number; senderNumber?: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(BKASH_CONFIG.NUMBER);
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleFileProcess = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMessage("অনুগ্রহ করে শুধুমাত্র ছবি ফাইল (JPG, PNG, WebP) সিলেক্ট করুন।");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMessage("ফাইলের সাইজ ৫ MB-এর বেশি হতে পারবে না।");
      return;
    }

    setErrorMessage("");
    setScreenshotFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setScreenshotBase64(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTxn = txnId.trim().toUpperCase();

    if (!cleanTxn || cleanTxn.length < 5) {
      setErrorMessage("অনুগ্রহ করে সঠিক বিকাশ TrxID (কমপক্ষে ৫ অক্ষর) প্রদান করুন।");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;
      if (!accessToken) {
        setErrorMessage("পেমেন্ট সাবমিট করার আগে অনুগ্রহ করে আপনার অ্যাকাউন্টে লগইন করুন।");
        return;
      }

      const res = await fetch("/api/payments/manual-submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          planId: selectedPlan.id,
          transactionId: cleanTxn,
          senderNumber: senderNumber.trim() || undefined,
          screenshot: screenshotBase64 || undefined
        })
      });

      let data: any = {};
      try {
        const text = await res.text();
        data = text ? JSON.parse(text) : {};
      } catch (err) {
        data = { error: "সার্ভার থেকে সঠিক রেসপন্স পাওয়া যায়নি।" };
      }

      if (!res.ok) {
        throw new Error(data.error || "পেমেন্ট তথ্য পাঠানো সম্ভব হয়নি। দয়া করে TrxID যাচাই করুন।");
      }

      const detail = {
        txn: cleanTxn,
        planName: selectedPlan.name,
        amount: selectedPlan.price,
        senderNumber: senderNumber.trim() || undefined
      };
      setSuccessDetail(detail);
      setIsSuccess(true);
      if (onSuccess) {
        onSuccess(detail);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "পেমেন্ট তথ্য সাবমিট করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="relative w-full max-w-[440px] bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl shadow-2xl overflow-hidden text-left animate-in zoom-in-95 duration-150 max-h-[94vh] flex flex-col">
        
        {/* Top Header: Authentic 100% accurate bKash Logo */}
        <div className="px-5 py-3.5 flex items-center justify-between border-b border-stone-150 dark:border-stone-800 bg-white dark:bg-stone-900 shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-7 px-2 py-0.5 bg-white rounded-lg border border-stone-200/90 shadow-2xs flex items-center justify-center shrink-0">
              <img 
                src="/assets/aistudio/Bkash-Logo_2816c237.png" 
                alt="bKash" 
                className="h-5 w-auto object-contain block" 
              />
            </div>
            <div className="leading-tight">
              <h3 className="text-xs font-bold text-stone-900 dark:text-white">
                বিকাশ পেমেন্ট (Send Money)
              </h3>
              <p className="text-[10px] text-stone-500 dark:text-stone-400">
                পার্সোনাল একাউন্ট
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
            title="বন্ধ করুন"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          
          {/* Success View — Clean, Minimalistic & Clear 24-Hour Confirmation Card */}
          {isSuccess ? (
            <div className="py-1 text-center space-y-3.5">
              
              {/* Status Icon */}
              <div className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-450 flex items-center justify-center mx-auto border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs">
                <CheckCircle2 className="w-5 h-5 stroke-[2.2]" />
              </div>

              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                  <Clock className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                  <span>ম্যানুয়াল ভেরিফিকেশন চলছে</span>
                </div>
                <h4 className="text-sm font-bold text-stone-900 dark:text-white pt-0.5">
                  পেমেন্ট রিকোয়েস্ট সফলভাবে জমা হয়েছে
                </h4>
              </div>

              {/* 24-Hour Confirmation Notice */}
              <div className="p-3.5 rounded-xl bg-blue-50/80 dark:bg-blue-950/40 border border-blue-200/70 dark:border-blue-900/60 text-left space-y-1.5">
                <div className="flex items-center gap-1.5 text-blue-900 dark:text-blue-200 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>সর্বোচ্চ ২৪ ঘণ্টার মধ্যে অ্যাকাউন্ট কনফার্ম করা হবে</span>
                </div>
                <p className="text-[11px] text-blue-800/90 dark:text-blue-300/90 leading-relaxed">
                  যেহেতু এটি একটি ম্যানুয়াল বিকাশ ট্রানজেকশন, আমাদের টিম আপনার পাঠানো তথ্য যাচাই করে <strong>সর্বোচ্চ ২৪ ঘণ্টার ভেতরে</strong> অর্ডার কনফার্ম করবে এবং আপনার অ্যাকাউন্টে প্রিমিয়াম এক্সেস চালু করে দেওয়া হবে।
                </p>
              </div>

              {/* Submitted Details Receipt Card */}
              <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700/80 text-[11px] space-y-2 text-left">
                <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 pb-1 border-b border-stone-200/70 dark:border-stone-700/70">
                  জমা দেওয়া তথ্যের রসিদ
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-500 dark:text-stone-400">প্ল্যান:</span>
                  <span className="font-semibold text-stone-800 dark:text-stone-200">{successDetail?.planName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-500 dark:text-stone-400">টাকার পরিমাণ:</span>
                  <span className="font-mono font-bold text-stone-900 dark:text-white">৳{successDetail?.amount}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-stone-500 dark:text-stone-400">Transaction ID:</span>
                  <span className="font-mono font-bold text-stone-900 dark:text-white bg-stone-200/80 dark:bg-stone-700 px-1.5 py-0.5 rounded text-[10px] tracking-wider">
                    {successDetail?.txn}
                  </span>
                </div>
                {successDetail?.senderNumber && (
                  <div className="flex justify-between items-center">
                    <span className="text-stone-500 dark:text-stone-400">প্রেরক বিকাশ নম্বর:</span>
                    <span className="font-mono text-stone-800 dark:text-stone-200">{successDetail.senderNumber}</span>
                  </div>
                )}
                <div className="flex justify-between items-center pt-1 border-t border-stone-200/70 dark:border-stone-700/70">
                  <span className="text-stone-500 dark:text-stone-400">অর্ডার স্ট্যাটাস:</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 text-[10px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                    যাচাইকরণাধীন (Pending Verification)
                  </span>
                </div>
              </div>

              {/* Informational Guidance */}
              <p className="text-[10.5px] text-stone-500 dark:text-stone-400 leading-relaxed px-1">
                আপনার আর কিছু করার প্রয়োজন নেই। যাচাই সম্পন্ন হওয়ামাত্রই ড্যাশবোর্ডে স্বয়ংক্রিয়ভাবে প্রিমিয়াম ফিচারসমূহ আনলক হয়ে যাবে।
              </p>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 px-4 bg-stone-900 hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-100 text-white dark:text-stone-900 rounded-xl text-xs font-semibold transition cursor-pointer shadow-2xs"
                >
                  ঠিক আছে, ড্যাশবোর্ডে ফিরে যান
                </button>

                <a
                  href={`https://wa.me/8801854290006?text=${encodeURIComponent(
                    `Hello PTC IELTS, I have submitted a manual bKash payment for verification.\n\nPlan: ${successDetail?.planName}\nAmount: ৳${successDetail?.amount}\nTrxID: ${successDetail?.txn}${successDetail?.senderNumber ? `\nSender: ${successDetail.senderNumber}` : ""}\n\nPlease confirm my premium access.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 bg-stone-100 hover:bg-stone-200/80 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 rounded-xl text-[11px] font-medium transition cursor-pointer flex items-center justify-center gap-1.5 border border-stone-200 dark:border-stone-700"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>জরুরি প্রয়োজনে WhatsApp সাপোর্ট (+8801854290006)</span>
                </a>
              </div>
            </div>
          ) : (
            <>
              {/* Minimal Plan & Amount Row */}
              <div className="flex items-center justify-between pb-3 border-b border-stone-150 dark:border-stone-800">
                <div>
                  <span className="text-xs font-bold text-stone-900 dark:text-white block">
                    {selectedPlan.name}
                  </span>
                  <span className="text-[10px] text-stone-500 dark:text-stone-400">
                    মেয়াদ: {selectedPlan.duration}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold font-mono text-[#E2136E]">
                    ৳{selectedPlan.price}
                  </span>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-[11px] text-rose-600 dark:text-rose-400 leading-snug">
                  {errorMessage}
                </div>
              )}

              {/* Step-by-Step Instructions: Clean, Small & Minimal */}
              <div className="space-y-2 text-[11px] text-stone-600 dark:text-stone-400 leading-relaxed">
                <p className="font-semibold text-stone-800 dark:text-stone-200 text-[11px]">
                  পেমেন্ট করার নিয়ম:
                </p>

                <div className="space-y-1.5 pl-1">
                  <div className="flex items-start gap-2">
                    <span className="font-bold text-stone-400">১.</span>
                    <span>বিকাশ অ্যাপে গিয়ে <strong>Send Money</strong> অপশন সিলেক্ট করুন।</span>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className="font-bold text-stone-400">২.</span>
                    <div className="flex-1">
                      <span>পার্সোনাল নম্বরে টাকা পাঠান:</span>
                      
                      {/* Compact Number Box with Copy */}
                      <div className="mt-1 flex items-center justify-between p-2 rounded-lg bg-stone-50 dark:bg-stone-800/80 border border-stone-200 dark:border-stone-700">
                        <span className="font-mono font-bold text-xs text-stone-900 dark:text-white tracking-wider">
                          {BKASH_CONFIG.NUMBER}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyNumber}
                          className={`px-2 py-1 rounded text-[10px] font-medium transition cursor-pointer flex items-center gap-1 ${
                            copiedNumber 
                              ? "bg-emerald-600 text-white" 
                              : "bg-[#E2136E] text-white hover:bg-[#C20E5C]"
                          }`}
                        >
                          {copiedNumber ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedNumber ? "কপি হয়েছে" : "কপি"}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className="font-bold text-stone-400">৩.</span>
                    <span>পরিমাণ <strong>৳{selectedPlan.price}</strong> এবং রেফারেন্সে <strong>PTCIELTS</strong> লিখুন।</span>
                  </div>

                  <div className="flex items-start gap-2">
                    <span className="font-bold text-stone-400">৪.</span>
                    <span>টাকা পাঠানো শেষে বিকাশ থেকে প্রাপ্ত <strong>TrxID</strong> নিচে লিখে জমা দিন।</span>
                  </div>
                </div>
              </div>

              {/* Submission Form */}
              <form onSubmit={handleSubmit} className="space-y-3 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    Transaction ID (TrxID) <span className="text-[#E2136E]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="যেমন: 8A3B9C4D12"
                    value={txnId}
                    onChange={(e) => setTxnId(e.target.value.trim().toUpperCase())}
                    className="w-full px-3 py-2 text-xs font-mono font-bold tracking-wider rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-hidden focus:border-[#E2136E] dark:focus:border-[#E2136E] transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-stone-700 dark:text-stone-300 mb-1">
                    আপনার বিকাশ নম্বর (ঐচ্ছিক)
                  </label>
                  <input
                    type="tel"
                    placeholder="01XXXXXXXXX"
                    value={senderNumber}
                    onChange={(e) => setSenderNumber(e.target.value.trim())}
                    className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-white focus:outline-hidden focus:border-stone-400 transition"
                  />
                </div>

                {/* Enhanced, Intuitive Screenshot Upload Area */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-semibold text-stone-700 dark:text-stone-300">
                      পেমেন্টের স্ক্রিনশট (ঐচ্ছিক)
                    </label>
                    <span className="text-[10px] text-stone-400 font-mono">
                      JPG, PNG (সর্বোচ্চ ৫ MB)
                    </span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileProcess(file);
                    }}
                  />

                  {screenshotBase64 ? (
                    /* Uploaded Thumbnail Card */
                    <div className="p-2.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 flex items-center justify-between gap-3 animate-in fade-in duration-150">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-lg overflow-hidden border border-stone-200 dark:border-stone-700 shrink-0 bg-white dark:bg-stone-900">
                          <img 
                            src={screenshotBase64} 
                            alt="Payment Proof" 
                            className="w-full h-full object-cover" 
                          />
                        </div>
                        <div className="min-w-0 text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-semibold text-stone-800 dark:text-stone-200 truncate block">
                              {screenshotFileName || "screenshot.png"}
                            </span>
                            <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-1 py-0.2 rounded shrink-0">
                              ✓ যুক্ত হয়েছে
                            </span>
                          </div>
                          <span className="text-[10px] text-stone-400 block mt-0.5">
                            পেমেন্ট প্রুফ ইমেজ প্রস্তুত
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-2 py-1 text-[10px] font-medium text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white rounded-md hover:bg-stone-200/80 dark:hover:bg-stone-700 transition cursor-pointer"
                        >
                          পরিবর্তন
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setScreenshotBase64(null);
                            setScreenshotFileName("");
                            if (fileInputRef.current) fileInputRef.current.value = "";
                          }}
                          className="p-1 text-stone-400 hover:text-rose-500 rounded-md hover:bg-stone-200/80 dark:hover:bg-stone-700 transition cursor-pointer"
                          title="মুছুন"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Clean Dropzone Area */
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) handleFileProcess(file);
                      }}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border border-dashed rounded-xl p-3 text-center transition cursor-pointer flex items-center justify-center gap-3 ${
                        isDragging
                          ? "border-[#E2136E] bg-pink-50/50 dark:bg-pink-950/20"
                          : "border-stone-300 dark:border-stone-700 hover:border-[#E2136E] dark:hover:border-[#E2136E] bg-stone-50/50 dark:bg-stone-950/40 hover:bg-stone-50 dark:hover:bg-stone-900/60"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center text-[#E2136E] shrink-0 shadow-2xs">
                        <UploadCloud className="w-4 h-4" />
                      </div>
                      <div className="text-left text-[11px] leading-tight">
                        <span className="font-semibold text-stone-700 dark:text-stone-300 block">
                          স্ক্রিনশট আপলোড করতে ক্লিক করুন
                        </span>
                        <span className="text-[10px] text-stone-400 block mt-0.5">
                          অথবা ছবি এখানে ড্র্যাগ করুন
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 bg-[#E2136E] hover:bg-[#C20E5C] text-white rounded-xl text-xs font-bold transition shadow-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 mt-2"
                >
                  {isSubmitting ? (
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <span>পেমেন্ট নিশ্চিত করুন</span>
                  )}
                </button>
              </form>

              {/* Minimal Footer Support */}
              <div className="pt-2 border-t border-stone-150 dark:border-stone-800 flex items-center justify-between text-[10px] text-stone-400">
                <span>ভেরিফিকেশন: সর্বোচ্চ ২৪ ঘণ্টা</span>
                <a
                  href="https://wa.me/8801854290006?text=Hello%20PTC%20IELTS%20Support,%20I%20have%20submitted%20a%20bKash%20payment"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-stone-500 dark:text-stone-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition flex items-center gap-1"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>WhatsApp সাহায্য (+8801854290006)</span>
                </a>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
