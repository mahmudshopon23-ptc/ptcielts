import React, { useEffect, useRef, useState } from 'react';
import { OFFICIAL_100_SPEAKING_PDF_URL } from '../data/official100SpeakingTestsData';
import { Loader2 } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

// Configure standard worker
if (typeof window !== 'undefined' && 'Worker' in window) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version || '6.3.289'}/build/pdf.worker.min.mjs`;
}

// Global cached promise to avoid reloading and preventing AbortException on StrictMode re-mounts
let cachedSpeakingPdfDocPromise: Promise<any> | null = null;

function getSpeakingPdfDocument() {
  if (!cachedSpeakingPdfDocPromise) {
    const loadingTask = pdfjsLib.getDocument({
      url: OFFICIAL_100_SPEAKING_PDF_URL,
      cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version || '6.3.289'}/cmaps/`,
      cMapPacked: true,
    });
    cachedSpeakingPdfDocPromise = loadingTask.promise.catch((err) => {
      cachedSpeakingPdfDocPromise = null; // reset on error so it can retry
      throw err;
    });
  }
  return cachedSpeakingPdfDocPromise;
}

interface PdfPageProps {
  pageNum: number;
  pdfDoc: any;
  containerWidth: number;
}

const SinglePdfPage = React.memo(function SinglePdfPage({ pageNum, pdfDoc, containerWidth }: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const renderTaskRef = useRef<any>(null);
  const [isRendered, setIsRendered] = useState(false);
  const [isVisible, setIsVisible] = useState(pageNum <= 3);

  // Lazy load intersection observer
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { rootMargin: '800px 0px' }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [pageNum]);

  useEffect(() => {
    if (!isVisible || !pdfDoc || !canvasRef.current || containerWidth <= 0) return;

    let isMounted = true;

    async function doRender() {
      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
        }

        const page = await pdfDoc.getPage(pageNum);
        if (!isMounted || !canvasRef.current) return;

        // Calculate scale to fit page width perfectly without cutting off anything
        const unscaledViewport = page.getViewport({ scale: 1 });
        const targetWidth = Math.min(containerWidth, 880); // standard clean document width
        const scale = targetWidth / unscaledViewport.width;
        const viewport = page.getViewport({ scale });

        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        if (!context) return;

        // Support Retina / High-DPI displays for crisp text
        const outputScale = window.devicePixelRatio || 1;
        canvas.width = Math.floor(viewport.width * outputScale);
        canvas.height = Math.floor(viewport.height * outputScale);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;

        const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : undefined;

        const renderContext = {
          canvasContext: context,
          viewport,
          transform,
        };

        const renderTask = page.render(renderContext);
        renderTaskRef.current = renderTask;

        await renderTask.promise;
        if (isMounted) {
          setIsRendered(true);
        }
      } catch (err: any) {
        if (err?.name !== 'RenderingCancelledException') {
          console.error(`Page ${pageNum} render error:`, err);
        }
      }
    }

    doRender();

    return () => {
      isMounted = false;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [isVisible, pdfDoc, pageNum, containerWidth]);

  return (
    <div
      ref={containerRef}
      id={`speaking-pdf-page-${pageNum}`}
      className="w-full flex justify-center py-4"
    >
      <div className="w-full max-w-[880px] bg-white rounded-lg shadow-sm border border-stone-200 dark:border-stone-800 overflow-hidden flex justify-center min-h-[600px] relative">
        <canvas ref={canvasRef} className="block" />
        {!isRendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-50 dark:bg-stone-900/50">
            <Loader2 className="h-6 w-6 text-stone-400 animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
});

export default function OfficialSpeakingTestsBank() {
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [containerWidth, setContainerWidth] = useState<number>(880);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Measure container width
  useEffect(() => {
    function updateWidth() {
      if (wrapperRef.current) {
        setContainerWidth(wrapperRef.current.clientWidth);
      }
    }

    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Load PDF Document safely with cached promise
  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    getSpeakingPdfDocument()
      .then((doc: any) => {
        if (!isMounted) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setLoading(false);
      })
      .catch((err: any) => {
        console.error('Failed to load Speaking PDF:', err);
        if (!isMounted) return;
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div ref={wrapperRef} className="w-full flex flex-col items-center">
      {loading && (
        <div className="flex flex-col items-center justify-center py-24 space-y-3">
          <Loader2 className="h-8 w-8 text-stone-400 animate-spin" />
          <p className="text-stone-500 text-sm font-medium">Loading...</p>
        </div>
      )}

      {!loading && pdfDoc && (
        <div className="w-full flex flex-col items-center space-y-2">
          {Array.from({ length: numPages }, (_, i) => i + 1).map((pageNum) => (
            <SinglePdfPage
              key={`speaking-test-page-${pageNum}`}
              pageNum={pageNum}
              pdfDoc={pdfDoc}
              containerWidth={containerWidth}
            />
          ))}
        </div>
      )}
    </div>
  );
}
