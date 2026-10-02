import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version || '4.0.379'}/build/pdf.worker.min.mjs`;
  } catch {
    // Fallback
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
          // ignore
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

  useEffect(() => {
    let isCancelled = false;
    setLoading(true);

    const abortController = new AbortController();

    const loadDocument = async () => {
      try {
        const response = await fetch(pdfUrl, {
          signal: abortController.signal,
        });

        if (!response.ok) return;

        const arrayBuffer = await response.arrayBuffer();
        if (isCancelled) return;

        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(arrayBuffer),
          cMapUrl: 'https://unpkg.com/pdfjs-dist@4.0.379/cmaps/',
          cMapPacked: true,
        });

        const doc = await loadingTask.promise;

        if (!isCancelled) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setLoading(false);
        }
      } catch (err: any) {
        if (isCancelled || err?.name === 'AbortError' || err?.name === 'AbortException' || err?.message?.includes('aborted')) {
          return;
        }
        setLoading(false);
      }
    };

    loadDocument();

    return () => {
      isCancelled = true;
      abortController.abort();
    };
  }, [pdfUrl]);

  if (loading) {
    return (
      <div className="w-full min-h-[80vh] flex flex-col items-center justify-center space-y-3">
        <div className="w-8 h-8 border-2 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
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
