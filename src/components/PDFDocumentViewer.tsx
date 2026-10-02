import React, { useState } from 'react';
import { 
  Download, 
  ExternalLink, 
  RotateCcw, 
  FileText, 
  Maximize2,
  Sparkles,
  AlertCircle
} from 'lucide-react';

interface PDFDocumentViewerProps {
  title: string;
  subtitle: string;
  pdfUrl: string;
  downloadFilename: string;
  themeColor?: 'emerald' | 'rose' | 'blue';
  icon?: React.ReactNode;
}

export default function PDFDocumentViewer({
  title,
  subtitle,
  pdfUrl,
  downloadFilename,
  themeColor = 'emerald',
  icon
}: PDFDocumentViewerProps) {
  const [viewerType, setViewerType] = useState<'google' | 'direct'>('google');
  const [isLoading, setIsLoading] = useState(true);
  const [key, setKey] = useState(0);

  const googleViewerUrl = `https://docs.google.com/viewer?url=${encodeURIComponent(pdfUrl)}&embedded=true`;
  const currentSrc = viewerType === 'google' ? googleViewerUrl : pdfUrl;

  const colorStyles = {
    emerald: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400',
      btn: 'bg-emerald-600 hover:bg-emerald-700 text-white',
      border: 'border-emerald-200 dark:border-emerald-800'
    },
    rose: {
      bg: 'bg-rose-50 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400',
      btn: 'bg-rose-600 hover:bg-rose-700 text-white',
      border: 'border-rose-200 dark:border-rose-800'
    },
    blue: {
      bg: 'bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400',
      btn: 'bg-blue-600 hover:bg-blue-700 text-white',
      border: 'border-blue-200 dark:border-blue-800'
    }
  }[themeColor];

  return (
    <div className="w-full space-y-4 text-left animate-fade-in">
      
      {/* Top Action & Navigation Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl px-5 py-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          {icon && (
            <div className={`p-2 rounded-xl ${colorStyles.bg} shrink-0`}>
              {icon}
            </div>
          )}
          <div>
            <h2 className="font-serif text-lg font-black text-slate-900 dark:text-white leading-tight">
              {title}
            </h2>
            <p className="text-[11px] font-mono text-slate-400">
              {subtitle}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          
          {/* Reload / Refresh Frame */}
          <button
            onClick={() => {
              setIsLoading(true);
              setKey(prev => prev + 1);
            }}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
            title="Reload PDF Viewer"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {/* Open Direct Full PDF in Tab */}
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition flex items-center space-x-1.5 cursor-pointer border border-slate-200 dark:border-slate-700"
            title="Open in Full Browser Tab"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Open in Tab</span>
          </a>

          {/* Direct Download Button */}
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            download={downloadFilename}
            className={`px-4 py-2 rounded-xl ${colorStyles.btn} text-xs font-bold transition flex items-center space-x-1.5 shadow-xs cursor-pointer`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download PDF</span>
          </a>

        </div>
      </div>

      {/* Main High-Performance PDF Frame */}
      <div className="relative w-full h-[86vh] min-h-[750px] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 bg-slate-900 shadow-xl">
        
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-10 bg-slate-900 flex flex-col items-center justify-center space-y-3 text-white">
            <div className="w-8 h-8 border-3 border-sky-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-mono text-slate-300">
              Loading Official PDF Document...
            </p>
          </div>
        )}

        <iframe
          key={key}
          src={currentSrc}
          title={title}
          onLoad={() => setIsLoading(false)}
          className="w-full h-full border-0 bg-white"
          allow="autoplay"
        />

        {/* Fallback prompt at bottom if browser throttles */}
        <div className="absolute bottom-4 right-4 z-20">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-black text-white text-[11px] font-mono font-bold backdrop-blur-md border border-white/20 shadow-2xl flex items-center gap-1.5 transition"
          >
            <span>Preview in Full Screen</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>

      </div>

    </div>
  );
}
