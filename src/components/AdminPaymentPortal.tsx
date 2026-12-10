import React, { useState, useEffect } from "react";
import { useSupabase } from "../context/SupabaseContext";
import { supabase } from "../lib/supabase";
import {
  FileCheck,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Clock,
  Eye,
  Calendar,
  Search,
  Check,
  X,
  Copy,
  AlertCircle,
  Phone,
  ImageOff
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
  senderNumber?: string;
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
  const [actionState, setActionState] = useState<{ trxId: string; type: "approve" | "reject" } | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);
  const [copiedTrxId, setCopiedTrxId] = useState<string | null>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const getAuthHeaders = async () => {
    let token = "";
    try {
      const session = (await supabase.auth.getSession()).data.session;
      token = session?.access_token || "";
    } catch (e) {}

    const email = user?.email || "";

    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(user?.uid ? { "x-user-id": user.uid } : {}),
      ...(email ? { "x-user-email": email } : {})
    };
  };

  const fetchPayments = async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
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
      if (!silent) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [user?.email]);

  useEffect(() => {
    if (!selectedScreenshot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedScreenshot(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedScreenshot]);

  const handleApprove = async (payment: ManualPayment) => {
    setActionState({ trxId: payment.transactionId, type: "approve" });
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
        // Remove only the processed row so AnimatePresence fades it out and remaining rows glide up smoothly
        setPayments((prev) =>
          prev.filter(
            (p) => p.transactionId !== payment.transactionId && p.id !== payment.id
          )
        );
        showToast("success", `Approved ${payment.transactionId} — candidate access upgraded.`);
        if (onApprovalChange) onApprovalChange();
      } else {
        throw new Error(data.error || "Approval failed.");
      }
    } catch (err: any) {
      showToast("error", err.message || "Failed to approve payment request");
    } finally {
      setActionState(null);
    }
  };

  const handleReject = async (payment: ManualPayment) => {
    setActionState({ trxId: payment.transactionId, type: "reject" });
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
        // Remove only the rejected row so AnimatePresence fades it out and remaining rows glide up smoothly
        setPayments((prev) =>
          prev.filter(
            (p) => p.transactionId !== payment.transactionId && p.id !== payment.id
          )
        );
        showToast("success", `Rejected payment request ${payment.transactionId}.`);
      } else {
        throw new Error(data.error || "Rejection failed.");
      }
    } catch (err: any) {
      showToast("error", err.message || "Failed to reject payment request");
    } finally {
      setActionState(null);
    }
  };

  const handleCopyTrxId = async (trxId: string) => {
    try {
      await navigator.clipboard.writeText(trxId);
      setCopiedTrxId(trxId);
      setTimeout(() => {
        setCopiedTrxId((prev) => (prev === trxId ? null : prev));
      }, 1500);
    } catch (_) {}
  };

  const filteredPayments = payments.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.transactionId.toLowerCase().includes(q) ||
      p.candidateEmail.toLowerCase().includes(q) ||
      p.candidateName.toLowerCase().includes(q) ||
      p.planName.toLowerCase().includes(q) ||
      (p.senderNumber || "").toLowerCase().includes(q)
    );
  });

  const pendingCount = payments.filter((p) => p.status === "pending").length;
  const totalAmount = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  const receiptCount = payments.filter((p) => Boolean(p.screenshot)).length;

  const formatTimestamp = (ts: string) => {
    try {
      const d = new Date(ts);
      if (isNaN(d.getTime())) return ts;
      return d.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return ts;
    }
  };

  const getInitials = (name: string) => {
    const parts = (name || "Candidate").trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return (parts[0]?.slice(0, 2) || "CD").toUpperCase();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 text-left">
      {/* Overview Header + Summary Strip */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-[#E2136E]/10 dark:bg-[#E2136E]/15 text-[#E2136E] flex items-center justify-center shrink-0 mt-0.5">
              <FileCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span>Admin Console</span>
                <span aria-hidden="true">/</span>
                <span className="text-slate-700 dark:text-slate-300">bKash Payments</span>
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight mt-0.5">
                Manual Payment Verification
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">
                Verify incoming bKash transaction IDs, inspect attached payment slips, and activate student plans.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => fetchPayments(false)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/70 text-xs font-semibold text-slate-700 dark:text-slate-200 transition cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Queue</span>
          </button>
        </div>

        {/* Summary Metrics Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
          <div className="px-6 py-4 flex items-center justify-between sm:block">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Pending Requests</p>
            <div className="flex items-baseline gap-2 sm:mt-1">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {pendingCount}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">awaiting review</span>
            </div>
          </div>

          <div className="px-6 py-4 flex items-center justify-between sm:block">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Queue Amount</p>
            <div className="flex items-baseline gap-1.5 sm:mt-1">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                ৳{totalAmount.toLocaleString()}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">BDT</span>
            </div>
          </div>

          <div className="px-6 py-4 flex items-center justify-between sm:block">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Receipts Attached</p>
            <div className="flex items-baseline gap-2 sm:mt-1">
              <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {receiptCount}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">of {payments.length} total</span>
            </div>
          </div>
        </div>
      </section>

      {/* Fetch Error Banner */}
      {error && (
        <div
          role="alert"
          className="px-4 py-3.5 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-xl flex items-center justify-between gap-3 text-sm text-rose-700 dark:text-rose-300"
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="p-1 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40 transition cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Unified Queue Table Container */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Search Toolbar */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search student, email, TrxID, sender number, or plan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-2 min-h-[40px] bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            Showing {filteredPayments.length} of {payments.length} requests
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="px-6 py-5 flex items-center justify-between gap-4 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-800" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-36 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3 w-48 rounded bg-slate-100 dark:bg-slate-800/60" />
                  </div>
                </div>
                <div className="hidden sm:block h-4 w-28 rounded bg-slate-100 dark:bg-slate-800/60" />
                <div className="hidden md:block h-6 w-28 rounded-md bg-slate-200 dark:bg-slate-800" />
                <div className="flex items-center gap-2">
                  <div className="h-9 w-20 rounded-xl bg-slate-100 dark:bg-slate-800/60" />
                  <div className="h-9 w-24 rounded-xl bg-slate-200 dark:bg-slate-800" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPayments.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="px-6 py-16 text-center flex flex-col items-center justify-center space-y-3"
          >
            <div className="h-12 w-12 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {searchQuery ? "No matching payment requests" : "All caught up"}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {searchQuery
                  ? "No payment records match your search filter. Try another TrxID, email, or name."
                  : "There are no pending manual bKash payment requests waiting for verification right now."}
              </p>
            </div>
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Clear Search
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fetchPayments(false)}
                className="mt-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Check Again
              </button>
            )}
          </motion.div>
        ) : (
          <>
            {/* Desktop Grid-Aligned Animated Table (prevents row jumping & cleanly collapses removed rows) */}
            <div className="hidden md:block overflow-x-auto">
              <div className="min-w-[820px]">
                {/* Header Row */}
                <div className="grid grid-cols-[minmax(240px,2.2fr)_minmax(150px,1.25fr)_minmax(190px,1.5fr)_90px_196px] items-center gap-4 px-6 py-3.5 bg-slate-50/80 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <div>Student</div>
                  <div>Plan &amp; Amount</div>
                  <div>bKash TrxID</div>
                  <div>Receipt</div>
                  <div className="text-right">Decision</div>
                </div>

                {/* Animated Rows */}
                <div>
                  <AnimatePresence initial={false}>
                    {filteredPayments.map((payment) => {
                      const isRowBusy = actionState?.trxId === payment.transactionId;
                      const isApproving = isRowBusy && actionState?.type === "approve";
                      const isRejecting = isRowBusy && actionState?.type === "reject";
                      const isCopied = copiedTrxId === payment.transactionId;

                      return (
                        <motion.div
                          key={payment.transactionId}
                          layout="position"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{
                            opacity: 0,
                            height: 0,
                            transition: {
                              opacity: { duration: 0.16, ease: "easeOut" },
                              height: { duration: 0.24, delay: 0.05, ease: [0.22, 1, 0.36, 1] }
                            }
                          }}
                          transition={{
                            layout: { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                          }}
                          className="overflow-hidden border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                        >
                          <div className="grid grid-cols-[minmax(240px,2.2fr)_minmax(150px,1.25fr)_minmax(190px,1.5fr)_90px_196px] items-center gap-4 px-6 py-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition-colors">
                            {/* Student */}
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center text-xs font-bold shrink-0">
                                {getInitials(payment.candidateName)}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {payment.candidateName || "Candidate"}
                                </p>
                                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                  <span className="truncate max-w-[175px]">{payment.candidateEmail}</span>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-1 text-slate-400 dark:text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                                    <Calendar className="h-3 w-3" />
                                    {formatTimestamp(payment.submittedAt || payment.timestamp)}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Plan & Amount */}
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                                {payment.planName}
                              </p>
                              <p className="text-xs font-mono font-bold tabular-nums text-slate-500 dark:text-slate-400 mt-0.5">
                                ৳{Number(payment.amount || 0).toLocaleString()} BDT
                              </p>
                            </div>

                            {/* bKash TrxID & Sender */}
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <code className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-mono font-semibold text-xs tracking-wide rounded-lg truncate">
                                  {payment.transactionId}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => handleCopyTrxId(payment.transactionId)}
                                  aria-label="Copy transaction ID"
                                  title={isCopied ? "Copied" : "Copy TrxID"}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                                >
                                  {isCopied ? (
                                    <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                  ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>

                              <div className="mt-1.5 flex items-center gap-2 text-xs">
                                {payment.senderNumber && (
                                  <>
                                    <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                      <Phone className="h-3 w-3" />
                                      {payment.senderNumber}
                                    </span>
                                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">·</span>
                                  </>
                                )}
                                {payment.status === "pending" && (
                                  <span className="inline-flex items-center gap-1 font-medium text-amber-600 dark:text-amber-400 whitespace-nowrap">
                                    <Clock className="h-3 w-3" /> Pending
                                  </span>
                                )}
                                {payment.status === "approved" && (
                                  <span className="inline-flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                                    <CheckCircle2 className="h-3 w-3" /> Approved
                                  </span>
                                )}
                                {payment.status === "rejected" && (
                                  <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400 whitespace-nowrap">
                                    <XCircle className="h-3 w-3" /> Rejected
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Screenshot Preview */}
                            <div>
                              {payment.screenshot ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedScreenshot(payment.screenshot || null)}
                                  aria-label="View payment receipt"
                                  className="relative group h-11 w-16 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden cursor-pointer block"
                                >
                                  <img
                                    src={payment.screenshot}
                                    alt="Payment receipt thumbnail"
                                    className="h-full w-full object-cover transition duration-200 group-hover:scale-105"
                                    referrerPolicy="no-referrer"
                                  />
                                  <span className="absolute inset-0 bg-slate-950/45 opacity-0 group-hover:opacity-100 transition duration-150 flex items-center justify-center text-white">
                                    <Eye className="h-4 w-4" />
                                  </span>
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                                  <ImageOff className="h-3.5 w-3.5" />
                                  <span>None</span>
                                </span>
                              )}
                            </div>

                            {/* Actions (fixed min-widths prevent sibling shift while loading) */}
                            <div className="flex items-center justify-end gap-2">
                              {payment.status === "pending" ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleReject(payment)}
                                    disabled={isRowBusy}
                                    className="min-w-[80px] px-3.5 py-2 min-h-[38px] bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-slate-200 dark:border-slate-700 hover:border-rose-200 dark:hover:border-rose-900/50 text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                                  >
                                    {isRejecting && (
                                      <span className="h-3.5 w-3.5 border-2 border-rose-400/40 border-t-rose-600 rounded-full animate-spin" />
                                    )}
                                    <span>Reject</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleApprove(payment)}
                                    disabled={isRowBusy}
                                    className="min-w-[104px] px-4 py-2 min-h-[38px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5 whitespace-nowrap shadow-xs"
                                  >
                                    {isApproving ? (
                                      <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                      <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                    )}
                                    <span>Approve</span>
                                  </button>
                                </>
                              ) : (
                                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                                  Archived
                                </span>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Mobile Animated Card List */}
            <div className="md:hidden">
              <AnimatePresence initial={false}>
                {filteredPayments.map((payment) => {
                  const isRowBusy = actionState?.trxId === payment.transactionId;
                  const isApproving = isRowBusy && actionState?.type === "approve";
                  const isRejecting = isRowBusy && actionState?.type === "reject";
                  const isCopied = copiedTrxId === payment.transactionId;

                  return (
                    <motion.div
                      key={payment.transactionId}
                      layout="position"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{
                        opacity: 0,
                        height: 0,
                        transition: {
                          opacity: { duration: 0.16, ease: "easeOut" },
                          height: { duration: 0.24, delay: 0.05, ease: [0.22, 1, 0.36, 1] }
                        }
                      }}
                      transition={{
                        layout: { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
                      }}
                      className="overflow-hidden border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                    >
                      <div className="p-4 space-y-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="h-9 w-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center text-xs font-bold shrink-0">
                              {getInitials(payment.candidateName)}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {payment.candidateName || "Candidate"}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {payment.candidateEmail}
                              </p>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                              ৳{Number(payment.amount || 0).toLocaleString()}
                            </p>
                            <p className="text-xs text-slate-400 dark:text-slate-500">BDT</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">{payment.planName}</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Calendar className="h-3 w-3" />
                            {formatTimestamp(payment.submittedAt || payment.timestamp)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-1">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <code className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-mono font-semibold text-xs rounded-lg">
                                {payment.transactionId}
                              </code>
                              <button
                                type="button"
                                onClick={() => handleCopyTrxId(payment.transactionId)}
                                aria-label="Copy transaction ID"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                              >
                                {isCopied ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                            {payment.senderNumber && (
                              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                Sender: {payment.senderNumber}
                              </p>
                            )}
                          </div>

                          {payment.screenshot && (
                            <button
                              type="button"
                              onClick={() => setSelectedScreenshot(payment.screenshot || null)}
                              aria-label="View payment receipt"
                              className="h-11 w-16 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0 cursor-pointer"
                            >
                              <img
                                src={payment.screenshot}
                                alt="Payment receipt thumbnail"
                                className="h-full w-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </button>
                          )}
                        </div>

                        {payment.status === "pending" ? (
                          <div className="grid grid-cols-2 gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => handleReject(payment)}
                              disabled={isRowBusy}
                              className="min-h-[44px] px-3 py-2 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-rose-600 dark:text-rose-400 border border-slate-200 dark:border-slate-700 text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                            >
                              {isRejecting && (
                                <span className="h-3.5 w-3.5 border-2 border-rose-400/40 border-t-rose-600 rounded-full animate-spin" />
                              )}
                              <span>Reject</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleApprove(payment)}
                              disabled={isRowBusy}
                              className="min-h-[44px] px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                            >
                              {isApproving ? (
                                <span className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              ) : (
                                <Check className="h-4 w-4 stroke-[2.5]" />
                              )}
                              <span>Approve</span>
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
                            Status: {payment.status}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </>
        )}
      </section>

      {/* Non-intrusive floating toast so row list never jumps down on Approve/Reject */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            role={toast.type === "error" ? "alert" : "status"}
            className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-xl border shadow-lg flex items-center gap-2.5 text-sm font-medium max-w-md ${
              toast.type === "error"
                ? "bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200"
                : "bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-200"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle className="h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/10 transition cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screenshot Modal Lightbox */}
      <AnimatePresence>
        {selectedScreenshot && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedScreenshot(null)}
              aria-hidden="true"
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10 max-w-3xl w-full bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            >
              <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-white">
                <span className="text-xs font-semibold tracking-wide text-slate-300">
                  Transaction Receipt Proof
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedScreenshot(null)}
                  aria-label="Close dialog"
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4 flex items-center justify-center bg-slate-950 max-h-[80vh] overflow-auto">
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
