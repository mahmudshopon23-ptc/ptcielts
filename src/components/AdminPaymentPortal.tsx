import React, { useState, useEffect } from "react";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";
import { 
  FileCheck, 
  CheckCircle2, 
  XCircle, 
  RefreshCw, 
  Clock, 
  User, 
  Mail, 
  Bookmark, 
  Coins, 
  ExternalLink,
  ChevronRight,
  Eye,
  Trash2,
  Calendar,
  Search,
  Check,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ManualPayment {
  id: string;
  userId: string;
  candidateName: string;
  candidateEmail: string;
  planId: string;
  planName: string;
  amount: number;
  transactionId: string;
  screenshot?: string;
  status: "pending" | "approved" | "rejected";
  timestamp: string;
  submittedAt: string;
}

interface AdminPaymentPortalProps {
  onApprovalChange?: () => void;
}

export default function AdminPaymentPortal({ onApprovalChange }: AdminPaymentPortalProps) {
  const { user } = useSupabase();
  const [payments, setPayments] = useState<ManualPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);

  const getAuthHeaders = async () => {
    let token = "";
    try {
      const session = (await supabase.auth.getSession()).data.session;
      token = session?.access_token || "";
    } catch (e) {}

    const adminPassword = (import.meta.env.VITE_ADMIN_PASSWORD || "@PTCXShopon#13512*").trim();
    const email = user?.email || "";

    return {
      "Content-Type": "application/json",
      ...(token ? { "Authorization": `Bearer ${token}` } : {}),
      ...(email ? { "x-user-email": email } : {}),
      ...(user?.uid ? { "x-user-id": user.uid } : {}),
      "x-admin-password": adminPassword,
      "x-admin-key": adminPassword
    };
  };

  const fetchPayments = async () => {
    setLoading(true);
    setError("");
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/payments/manual-list", { headers });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (res.ok && data.success) {
        setPayments(data.payments || []);
      } else {
        throw new Error(data.error || "Failed to load payment queue");
      }
    } catch (err: any) {
      setError(err.message || "Unable to fetch payment verification requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [user?.email]);

  const handleApprove = async (payment: ManualPayment) => {
    setActionLoading(payment.transactionId);
    setError("");
    setSuccessMsg("");
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/payments/manual-approve", {
        method: "POST",
        headers,
        body: JSON.stringify({
          paymentId: payment.id,
          userId: payment.userId,
          planId: payment.planId,
          transactionId: payment.transactionId
        })
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (res.ok && data.success) {
        setSuccessMsg(`Successfully approved payment request ${payment.transactionId} and upgraded candidate.`);
        if (onApprovalChange) onApprovalChange();
        await fetchPayments();
      } else {
        throw new Error(data.error || "Approval failed.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to approve payment request");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (payment: ManualPayment) => {
    setActionLoading(payment.transactionId);
    setError("");
    setSuccessMsg("");
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/payments/manual-reject", {
        method: "POST",
        headers,
        body: JSON.stringify({
          paymentId: payment.id,
          transactionId: payment.transactionId
        })
      });
      const text = await res.text();
      const data = text ? JSON.parse(text) : {};
      if (res.ok && data.success) {
        setSuccessMsg(`Successfully rejected payment request ${payment.transactionId}.`);
        await fetchPayments();
      } else {
        throw new Error(data.error || "Rejection failed.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to reject payment request");
    } finally {
      setActionLoading(null);
    }
  };

  const filteredPayments = payments.filter(p => {
    const q = searchQuery.toLowerCase();
    return (
      p.transactionId.toLowerCase().includes(q) ||
      p.candidateEmail.toLowerCase().includes(q) ||
      p.candidateName.toLowerCase().includes(q) ||
      p.planName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-stone-900 p-6 rounded-2xl border border-stone-200/60 dark:border-stone-800/80">
        <div className="text-left">
          <div className="flex items-center space-x-2">
            <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-blue-950/30 flex items-center justify-center text-blue-600 dark:text-sky-400">
              <FileCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-mono uppercase tracking-widest text-blue-600 dark:text-sky-400 font-extrabold block">
                Platform Control
              </span>
              <h2 className="font-serif text-lg font-black text-stone-900 dark:text-stone-50">
                bKash Manual Payments Queue
              </h2>
            </div>
          </div>
          <p className="text-[11px] text-stone-500 dark:text-stone-400 font-serif mt-1 max-w-xl">
            Manual cross-verification deck. Review user submitted bKash transaction slips, inspect screenshot uploads, and authorize premium upgrades.
          </p>
        </div>

        <button
          onClick={fetchPayments}
          disabled={loading}
          className="px-4 py-2 bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-200 text-xs font-mono uppercase font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Message Notifications */}
      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl text-xs text-rose-600 dark:text-rose-400 leading-relaxed font-semibold text-left">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl text-xs text-emerald-600 dark:text-emerald-400 leading-relaxed font-semibold text-left">
          {successMsg}
        </div>
      )}

      {/* Queue Filter Desk */}
      <div className="bg-white dark:bg-stone-900 p-4 rounded-xl border border-stone-200/60 dark:border-stone-800/80 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <input
            type="text"
            placeholder="Search by candidate, Email, TxnID, or plan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-xl text-xs text-stone-800 dark:text-stone-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
        <div className="text-right text-[10px] font-mono text-stone-400 font-bold">
          {filteredPayments.length} of {payments.length} REQUESTS DISPLAYED
        </div>
      </div>

      {/* Main List Table */}
      {loading ? (
        <div className="p-20 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/80 flex flex-col items-center justify-center space-y-3">
          <span className="h-8 w-8 border-3 border-blue-600/35 border-t-blue-600 rounded-full animate-spin"></span>
          <p className="text-xs font-mono text-stone-400 uppercase tracking-widest">Loading payments queue...</p>
        </div>
      ) : filteredPayments.length === 0 ? (
        <div className="p-20 bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/80 text-center flex flex-col items-center justify-center space-y-3">
          <div className="h-12 w-12 rounded-full bg-stone-50 dark:bg-stone-950 flex items-center justify-center text-stone-400 border border-stone-200 dark:border-stone-800">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-serif text-sm font-black text-stone-800 dark:text-stone-200">No payment requests found</h3>
            <p className="text-[10px] text-stone-500 font-mono uppercase mt-1">Inbox cleared! All transactions processed.</p>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200/60 dark:border-stone-800/80 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 dark:bg-stone-950 border-b border-stone-200/60 dark:border-stone-800/80 text-[10px] font-mono text-stone-400 uppercase font-extrabold tracking-wider">
                  <th className="py-4.5 px-6">Timestamp / Student</th>
                  <th className="py-4.5 px-6">Selected Plan</th>
                  <th className="py-4.5 px-6">Transaction ID</th>
                  <th className="py-4.5 px-6">Screenshot</th>
                  <th className="py-4.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800/60">
                {filteredPayments.map((payment) => {
                  const isActioning = actionLoading === payment.transactionId;
                  
                  return (
                    <tr 
                      key={payment.transactionId}
                      className="hover:bg-stone-50/40 dark:hover:bg-stone-950/20 transition-colors"
                    >
                      {/* Student Info */}
                      <td className="py-5 px-6 space-y-1">
                        <div className="flex items-center space-x-1 text-stone-400 dark:text-stone-500 font-mono text-[9px]">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(payment.submittedAt || payment.timestamp).toLocaleString()}</span>
                        </div>
                        <div>
                          <p className="text-xs font-bold text-stone-900 dark:text-stone-150">{payment.candidateName || "Candidate"}</p>
                          <p className="text-[10px] text-stone-500 font-mono">{payment.candidateEmail}</p>
                        </div>
                      </td>

                      {/* Plan Info */}
                      <td className="py-5 px-6">
                        <div className="space-y-0.5">
                          <p className="text-xs font-extrabold text-blue-900 dark:text-sky-300 font-sans uppercase tracking-wide">
                            {payment.planName}
                          </p>
                          <p className="text-sm font-mono font-black text-stone-850 dark:text-stone-200">
                            {payment.amount} ৳ <span className="text-[8px] text-stone-400">BDT</span>
                          </p>
                        </div>
                      </td>

                      {/* Transaction ID */}
                      <td className="py-5 px-6">
                        <div className="space-y-1">
                          <span className="px-2 py-1 bg-stone-100 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-250 font-mono font-bold text-xs tracking-wider rounded-md">
                            {payment.transactionId}
                          </span>
                          <div>
                            {payment.status === "pending" && (
                              <span className="inline-flex items-center gap-1 text-[8px] font-mono font-extrabold text-amber-500 uppercase mt-1">
                                <Clock className="h-2.5 w-2.5" /> PENDING VERIFICATION
                              </span>
                            )}
                            {payment.status === "approved" && (
                              <span className="inline-flex items-center gap-1 text-[8px] font-mono font-extrabold text-emerald-500 uppercase mt-1">
                                <CheckCircle2 className="h-2.5 w-2.5" /> APPROVED & UNLOCKED
                              </span>
                            )}
                            {payment.status === "rejected" && (
                              <span className="inline-flex items-center gap-1 text-[8px] font-mono font-extrabold text-rose-500 uppercase mt-1">
                                <XCircle className="h-2.5 w-2.5" /> REJECTED
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Screenshot Preview */}
                      <td className="py-5 px-6">
                        {payment.screenshot ? (
                          <div className="relative group h-12 w-16 bg-stone-150 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-lg overflow-hidden cursor-pointer shadow-2xs">
                            <img 
                              src={payment.screenshot} 
                              alt="Proof thumbnail" 
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105" 
                              referrerPolicy="no-referrer"
                            />
                            <div 
                              onClick={() => setSelectedScreenshot(payment.screenshot || null)}
                              className="absolute inset-0 bg-stone-950/40 opacity-0 group-hover:opacity-100 transition duration-200 flex items-center justify-center text-white"
                            >
                              <Eye className="h-4 w-4" />
                            </div>
                          </div>
                        ) : (
                          <span className="text-[10px] text-stone-400 font-serif italic">None provided</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-5 px-6 text-right">
                        {payment.status === "pending" ? (
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => handleReject(payment)}
                              disabled={isActioning}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 active:bg-rose-200 dark:bg-rose-950/20 dark:hover:bg-rose-950/35 dark:active:bg-rose-950/50 text-rose-600 dark:text-rose-400 text-[10px] font-mono uppercase font-black rounded-lg transition border border-rose-200/50 dark:border-rose-900/30 cursor-pointer disabled:opacity-50"
                            >
                              {isActioning ? "..." : "Reject"}
                            </button>
                            <button
                              onClick={() => handleApprove(payment)}
                              disabled={isActioning}
                              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-[10px] font-mono uppercase font-black rounded-lg transition cursor-pointer disabled:opacity-50 shadow-2xs flex items-center gap-1"
                            >
                              {isActioning ? (
                                <span className="h-3 w-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                              ) : (
                                <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                              )}
                              <span>Approve</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] font-mono text-stone-400 font-bold uppercase">
                            Archived
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Screenshot Modal Lightbox */}
      <AnimatePresence>
        {selectedScreenshot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedScreenshot(null)}
              className="absolute inset-0 bg-stone-950/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-3xl w-full bg-stone-900 border border-stone-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="p-4 bg-stone-950 border-b border-stone-850 flex items-center justify-between text-white">
                <span className="text-xs font-mono uppercase tracking-wider text-stone-400">Transaction Receipt Proof</span>
                <button 
                  onClick={() => setSelectedScreenshot(null)}
                  className="p-1 rounded-lg hover:bg-white/10 text-stone-400 hover:text-white transition cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-4 flex items-center justify-center bg-stone-950 max-h-[80vh] overflow-auto">
                <img 
                  src={selectedScreenshot} 
                  alt="Receipt proof large viewport" 
                  className="max-h-[70vh] object-contain rounded-xl"
                  referrerPolicy="no-referrer"
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
