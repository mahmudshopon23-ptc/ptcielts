import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { AlertCircle, RefreshCw, FileText } from 'lucide-react';

// Configure PDF.js worker using self-hosted asset from same origin
if (typeof window !== 'undefined') {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl || '/pdf.worker.min.mjs';
  } catch {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  }
}

interface DirectPDFViewerProps {
  pdfUrl: string;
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
        const unscaledViewport = page.getViewport({ scale: 1 });
        const scale = containerWidth / unscaledViewport.width;
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        const outputScale = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        context.clearRect(0, 0, canvas.width, canvas.height);
        context.save();
        context.scale(outputScale, outputScale);

        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
        }

        const renderContext = {
          canvasContext: context,
          viewport: viewport,
        };

        const renderTask = page.render(renderContext);
        renderTaskRef.current = renderTask;

        await renderTask.promise;
        renderTaskRef.current = null;
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          // ignore page-level cancelled render
        }
      }
    };

    render();

    return () => {
      isCancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, [pageNumber, pdfDoc]);

  return (
    <div className="w-full flex justify-center py-1.5">
      <canvas ref={canvasRef} className="block max-w-full bg-white shadow-xs rounded-xs" />
    </div>
  );
}

export default function DirectPDFViewer({ pdfUrl }: DirectPDFViewerProps) {
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState<number>(0);

  const handleRetry = useCallback(() => {
    setError(null);
    setLoading(true);
    setPdfDoc(null);
    setNumPages(0);
    setRetryKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let isCancelled = false;
    setLoading(true);
    setError(null);

    const abortController = new AbortController();

    const loadDocument = async () => {
      try {
        const response = await fetch(pdfUrl, {
          signal: abortController.signal,
        });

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
  }, [pdfUrl, retryKey]);

  if (loading) {
    return (
      <div className="w-full min-h-[70vh] flex flex-col items-center justify-center space-y-4 text-center p-6">
        <div className="w-9 h-9 border-3 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        <div className="space-y-1">
          <p className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
            Loading official practice booklet...
          </p>
          <p className="text-[11px] text-slate-400 font-sans">
            Preparing high-resolution exam pages
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full min-h-[60vh] flex flex-col items-center justify-center p-6 text-center select-none animate-fade-in">
        <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-lg space-y-4">
          <div className="h-12 w-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto border border-rose-100 dark:border-rose-900/50">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="font-serif font-black text-base text-slate-900 dark:text-white">
              PDF Could Not Load
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
              PDF could not load. Check your connection and try again.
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
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-mono font-bold text-xs flex items-center gap-2 transition cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Open Direct Link</span>
            </a>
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
