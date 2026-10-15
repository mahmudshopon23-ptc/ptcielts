import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { AlertCircle, RefreshCw, Lock, Sparkles, LogIn } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useSupabase } from '../context/SupabaseContext';

// Configure PDF.js worker using self-hosted asset from same origin
if (typeof window !== 'undefined') {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl || '/pdf.worker.min.mjs';
  } catch {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  }
}

interface DirectPDFViewerProps {
  pdfUrl?: string;
  resourceType?: "writing" | "speaking" | "vocab";
  title?: string;
}

interface PDFPageItemProps {
  pageNumber: number;
  pdfDoc: any;
  key?: React.Key;
}

function PDFPageItem({ pageNumber, pdfDoc }: PDFPageItemProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    let isCancelled = false;

    const render = async () => {
      if (!pdfDoc || !canvasRef.current) return;

      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (isCancelled || !canvasRef.current) return;

        // Auto calculate scale so document fills container cleanly
        const containerWidth = Math.min(window.innerWidth - 32, 960);
        const unscaledViewport = page.getViewport({ scale: 1.0 });
        const scale = containerWidth / unscaledViewport.width;
        const viewport = page.getViewport({ scale: Math.max(scale, 1.2) });

        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        // Cancel previous render on resize/remount
        if (renderTaskRef.current) {
          try {
            renderTaskRef.current.cancel();
          } catch {}
        }

        renderTaskRef.current = page.render({
          canvasContext: context,
          viewport: viewport,
        });

        await renderTaskRef.current.promise;
      } catch (err: any) {
        if (err?.name === 'RenderingCancelledException') return;
        console.warn(`[PDFViewer] Page ${pageNumber} render notice:`, err);
      }
    };

    render();

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {}
      }
    };
  }, [pageNumber, pdfDoc]);

  return (
    <div className="w-full flex justify-center py-1.5">
      <canvas ref={canvasRef} className="block max-w-full bg-white shadow-xs rounded-xs" />
    </div>
  );
}

export default function DirectPDFViewer({ pdfUrl, resourceType, title }: DirectPDFViewerProps) {
  const { user, isPremium, openPaymentModal } = useSupabase();
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [lockStatus, setLockStatus] = useState<number>(0);
  const [retryKey, setRetryKey] = useState<number>(0);

  const effectiveUrl = resourceType 
    ? `/api/resource-pdf?type=${resourceType}`
    : (pdfUrl || (resourceType ? `/api/resource-pdf?type=${resourceType}` : "/api/resource-pdf?type=writing"));

  const handleRetry = useCallback(() => {
    setError(null);
    setIsLocked(false);
    setLoading(true);
    setPdfDoc(null);
    setNumPages(0);
    setRetryKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isCancelled = false;
    setLoading(true);
    setError(null);
    setIsLocked(false);

    const abortController = new AbortController();

    const loadDocument = async () => {
      try {
        // Retrieve valid Supabase session token
        let token = "";
        try {
          const { data: sessionData } = await supabase.auth.getSession();
          token = sessionData?.session?.access_token || "";
        } catch (e) {
          console.warn("[DirectPDFViewer] Session fetch error:", e);
        }

        const headers: Record<string, string> = {};
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        const response = await fetch(effectiveUrl, {
          headers,
          signal: abortController.signal,
        });

        if (response.status === 401 || response.status === 403) {
          if (!isCancelled) {
            setIsLocked(true);
            setLockStatus(response.status);
            setError(
              response.status === 401
                ? "Please sign in to your PTC IELTS account to access this official practice material."
                : "This official practice material requires a Premium Subscription. Upgrade to unlock instant access."
            );
            setLoading(false);
          }
          return;
        }

        if (!response.ok) {
          if (!isCancelled) {
            setError(`Failed to fetch PDF document (HTTP ${response.status}).`);
            setLoading(false);
          }
          return;
        }

        const arrayBuffer = await response.arrayBuffer();
        if (isCancelled) return;

        // Ensure worker is configured before loading
        if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
          pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl || '/pdf.worker.min.mjs';
        }

        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(arrayBuffer),
        });

        const doc = await loadingTask.promise;

        if (!isCancelled) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setError(null);
          setLoading(false);
        }
      } catch (err: any) {
        if (isCancelled || err?.name === 'AbortError' || err?.name === 'AbortException' || err?.message?.includes('aborted')) {
          return;
        }
        console.error('[DirectPDFViewer] Failed to load PDF:', err);
        if (!isCancelled) {
          setError(err?.message || 'PDF could not load. Check your connection and try again.');
          setLoading(false);
        }
      }
    };

    loadDocument();

    return () => {
      isCancelled = true;
      abortController.abort();
    };
  }, [effectiveUrl, retryKey]);

  if (loading) {
    return (
      <div className="w-full min-h-[70vh] flex flex-col items-center justify-center space-y-4 text-center p-6">
        <div className="w-9 h-9 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        <div className="space-y-1">
          <p className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
            Loading official practice booklet...
          </p>
          <p className="text-[11px] text-slate-400 font-sans">
            Preparing high-resolution exam pages securely from server
          </p>
        </div>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center p-6 text-center select-none animate-fade-in">
        <div className="max-w-md w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 shadow-xl space-y-5">
          <div className="h-14 w-14 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-200 dark:border-amber-900/50">
            <Lock className="h-7 w-7" />
          </div>
          <div className="space-y-2">
            <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-widest bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
              {lockStatus === 401 ? "Sign In Required" : "Premium Candidate Resource"}
            </span>
            <h3 className="font-serif font-black text-lg text-stone-900 dark:text-white">
              {title || (resourceType ? `${resourceType.toUpperCase()} Official Resource` : "Official Exam Booklet")}
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-serif">
              {error}
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            {lockStatus === 401 ? (
              <button
                onClick={() => window.location.reload()}
                className="w-full py-3 rounded-xl bg-[#002147] hover:bg-[#00142b] text-white font-mono font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-sm uppercase tracking-wider"
              >
                <LogIn className="h-4 w-4" />
                <span>Sign In to Access</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  if (openPaymentModal) {
                    openPaymentModal();
                  } else {
                    const upgradeBtn = document.getElementById("nav-upgrade-btn");
                    if (upgradeBtn) upgradeBtn.click();
                  }
                }}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#e2126b] to-pink-600 hover:opacity-95 text-white font-mono font-bold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-md uppercase tracking-wider"
              >
                <Sparkles className="h-4 w-4" />
                <span>UPGRADE TO UNLOCK PDF</span>
              </button>
            )}

            <button
              onClick={handleRetry}
              className="w-full py-2.5 rounded-xl border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-50 dark:hover:bg-stone-800/50 font-mono font-bold text-[11px] flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Retry Authentication</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center p-6 text-center select-none animate-fade-in">
        <div className="max-w-md w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl p-8 shadow-lg space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto border border-rose-100 dark:border-rose-900/50">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-serif font-black text-base text-stone-900 dark:text-white">
              PDF Could Not Load
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-sans">
              {error}
            </p>
          </div>

          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={handleRetry}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold text-xs flex items-center gap-2 transition cursor-pointer shadow-sm"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const pages = Array.from({ length: numPages }, (_, i) => i + 1);

  return (
    <div className="w-full min-h-screen flex flex-col items-center py-3 gap-3 p-0 m-0 border-0">
      {pages.map((pageNum) => (
        <PDFPageItem key={pageNum} pageNumber={pageNum} pdfDoc={pdfDoc} />
      ))}
    </div>
  );
}
