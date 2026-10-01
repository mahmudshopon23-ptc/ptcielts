import React, { useState } from 'react';
import { 
  OFFICIAL_100_SPEAKING_PDF_URL, 
  official100SpeakingTestsList, 
  OfficialSpeakingTestItem 
} from '../data/official100SpeakingTestsData';
import { 
  Search, 
  Mic, 
  BookOpen, 
  Download, 
  ExternalLink, 
  Copy, 
  Check, 
  Layers, 
  Sparkles, 
  FileText, 
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { motion } from 'motion/react';

export default function OfficialSpeakingTestsBank() {
  const [viewMode, setViewMode] = useState<'interactive' | 'pdf'>('interactive');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredTests = official100SpeakingTestsList.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesCode = item.testCode.toLowerCase().includes(query);
    const matchesTopic = item.topic.toLowerCase().includes(query);
    const matchesCue = item.part2.topic.toLowerCase().includes(query);
    return matchesCode || matchesTopic || matchesCue;
  });

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="w-full space-y-6 text-left">
      
      {/* ================= HEADER CONTROL BAR ================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-400 uppercase">
              Official IELTS Resource Bank
            </span>
            <span className="text-xs font-mono text-slate-400">• 100 Tests</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Mic className="h-6 w-6 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>100 Official IELTS Speaking Practice Tests</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
            Complete authentic collection of Part 1 Introduction prompts, Part 2 Long Turn Cue Cards, and Part 3 Analytical Discussion questions.
          </p>
        </div>

        {/* View Mode Toggle & Direct PDF Link */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center space-x-1 border border-slate-200/80 dark:border-slate-700">
            <button
              onClick={() => setViewMode('interactive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
                viewMode === 'interactive'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Interactive Explorer</span>
            </button>
            <button
              onClick={() => setViewMode('pdf')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
                viewMode === 'pdf'
                  ? 'bg-white dark:bg-slate-900 text-rose-600 dark:text-rose-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>PDF Document Reader</span>
            </button>
          </div>

          <a
            href={OFFICIAL_100_SPEAKING_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            download="100_Official_IELTS_Speaking_Tests.pdf"
            className="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-xs"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Download PDF</span>
          </a>
        </div>
      </div>

      {/* ================= VIEW 1: INTERACTIVE EXPLORER ================= */}
      {viewMode === 'interactive' && (
        <div className="space-y-6">
          
          {/* Search Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by topic, keyword (e.g. Travel, Cities, AI)..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-rose-500 transition"
              />
            </div>
            <span className="text-xs font-mono text-slate-400">
              Showing {filteredTests.length} tests
            </span>
          </div>

          {/* Test Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredTests.map((test) => (
              <div
                key={test.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs hover:border-rose-500/50 dark:hover:border-rose-500/50 transition duration-200 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3.5">
                  {/* Card Header */}
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300">
                        {test.testCode}
                      </span>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
                        {test.topic}
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      Test #{test.testNumber}
                    </span>
                  </div>

                  {/* Part 1 Questions */}
                  <div className="bg-slate-50 dark:bg-slate-950/80 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                    <span className="text-[10.5px] font-bold text-rose-600 dark:text-rose-400 font-mono uppercase tracking-wider block">
                      Part 1: General Questions
                    </span>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {test.part1.map((q, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-slate-400 font-mono text-[10px]">{idx + 1}.</span>
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Part 2 Cue Card */}
                  <div className="bg-rose-50/40 dark:bg-rose-950/20 p-3.5 rounded-2xl border border-rose-200/60 dark:border-rose-900/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-bold text-rose-700 dark:text-rose-400 font-mono uppercase tracking-wider">
                        Part 2: Long Turn Cue Card
                      </span>
                      <button
                        onClick={() => handleCopy(test.part2.topic, `${test.id}_p2`)}
                        className="text-[10px] text-slate-400 hover:text-rose-600 flex items-center gap-1 transition cursor-pointer"
                      >
                        {copiedId === `${test.id}_p2` ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                        <span>{copiedId === `${test.id}_p2` ? "Copied" : "Copy"}</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-900 dark:text-slate-100 font-bold">
                      "{test.part2.topic}"
                    </p>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5 pl-3 border-l-2 border-rose-400">
                      <div>You should say:</div>
                      {test.part2.points.map((pt, idx) => (
                        <div key={idx}>• {pt}</div>
                      ))}
                    </div>
                  </div>

                  {/* Part 3 Discussion */}
                  <div className="bg-slate-50 dark:bg-slate-950/80 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-1.5">
                    <span className="text-[10.5px] font-bold text-indigo-600 dark:text-indigo-400 font-mono uppercase tracking-wider block">
                      Part 3: Discussion
                    </span>
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                      {test.part3.map((q, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-slate-400 font-mono text-[10px]">{idx + 1}.</span>
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-100 dark:border-slate-800">
                  <span>Standard 11-14 mins</span>
                  <span>Band 0–9 Format</span>
                </div>
              </div>
            ))}
          </div>

          {filteredTests.length === 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-400 space-y-2">
              <p className="text-sm font-semibold">No speaking tests matched your search.</p>
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-rose-600 hover:underline cursor-pointer"
              >
                Clear search query
              </button>
            </div>
          )}

        </div>
      )}

      {/* ================= VIEW 2: PDF DOCUMENT READER ================= */}
      {viewMode === 'pdf' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4 text-rose-600" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                100 Official Speaking Tests PDF Document
              </span>
            </div>
            <a
              href={OFFICIAL_100_SPEAKING_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-rose-600 dark:text-rose-400 font-semibold flex items-center gap-1 hover:underline"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Embedded PDF iframe */}
          <div className="w-full h-[75vh] min-h-[600px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
            <iframe
              src={`${OFFICIAL_100_SPEAKING_PDF_URL}#toolbar=1&navpanes=1`}
              title="100 Official IELTS Speaking Tests"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}

    </div>
  );
}
