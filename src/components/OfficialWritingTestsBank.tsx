import React, { useState } from 'react';
import { 
  OFFICIAL_100_WRITING_PDF_URL, 
  official100WritingTestsList, 
  OfficialWritingTestItem 
} from '../data/official100WritingTestsData';
import { 
  Search, 
  Filter, 
  FileText, 
  Download, 
  ExternalLink, 
  Copy, 
  Check, 
  PenTool, 
  BookOpen, 
  Layers, 
  Sparkles, 
  Maximize2, 
  Eye,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function OfficialWritingTestsBank() {
  const [viewMode, setViewMode] = useState<'interactive' | 'pdf'>('interactive');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTaskType, setSelectedTaskType] = useState<'all' | 'task1' | 'task2'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTest, setActiveTest] = useState<OfficialWritingTestItem | null>(official100WritingTestsList[0] || null);

  // Filter tests based on search and task type
  const filteredTests = official100WritingTestsList.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesCode = item.testCode.toLowerCase().includes(query);
    const matchesNumber = String(item.testNumber).includes(query);
    const matchesTask1 = item.task1.prompt.toLowerCase().includes(query) || item.task1.subType.toLowerCase().includes(query);
    const matchesTask2 = item.task2.prompt.toLowerCase().includes(query) || item.task2.subType.toLowerCase().includes(query);

    const matchesSearch = matchesCode || matchesNumber || matchesTask1 || matchesTask2;
    
    if (selectedTaskType === 'task1') {
      return matchesSearch && item.task1;
    }
    if (selectedTaskType === 'task2') {
      return matchesSearch && item.task2;
    }
    return matchesSearch;
  });

  const handleCopyPrompt = (text: string, id: string) => {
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
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 uppercase">
              Official IELTS Resource Bank
            </span>
            <span className="text-xs font-mono text-slate-400">• 100 Tests</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <PenTool className="h-6 w-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>100 Official IELTS Writing Practice Tests</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
            Complete collection of authentic Cambridge IELTS Academic Task 1 & Task 2 question prompts, charts, and essay tasks.
          </p>
        </div>

        {/* View Mode Toggle & Direct PDF Link */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center space-x-1 border border-slate-200/80 dark:border-slate-700">
            <button
              onClick={() => setViewMode('interactive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
                viewMode === 'interactive'
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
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
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>PDF Document Reader</span>
            </button>
          </div>

          <a
            href={OFFICIAL_100_WRITING_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            download="100_Official_IELTS_Writing_Tests.pdf"
            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-xs"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Download PDF</span>
          </a>
        </div>
      </div>

      {/* ================= VIEW 1: INTERACTIVE EXPLORER ================= */}
      {viewMode === 'interactive' && (
        <div className="space-y-6">
          
          {/* Search & Filter Bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by topic, test number (e.g. Test 1, Bar Chart)..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
              <span className="text-xs font-mono text-slate-400 hidden sm:inline">Filter:</span>
              <button
                onClick={() => setSelectedTaskType('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedTaskType === 'all'
                    ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                All Tasks
              </button>
              <button
                onClick={() => setSelectedTaskType('task1')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedTaskType === 'task1'
                    ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                Task 1 Charts
              </button>
              <button
                onClick={() => setSelectedTaskType('task2')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                  selectedTaskType === 'task2'
                    ? 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                Task 2 Essays
              </button>
            </div>
          </div>

          {/* Test Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredTests.map((test) => (
              <div
                key={test.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs hover:border-emerald-500/50 dark:hover:border-emerald-500/50 transition duration-200 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Card Header */}
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center space-x-2">
                      <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                        {test.testCode}
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Test #{test.testNumber}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      Page {test.page}
                    </span>
                  </div>

                  {/* Task 1 Block */}
                  {(selectedTaskType === 'all' || selectedTaskType === 'task1') && test.task1 && (
                    <div className="bg-slate-50 dark:bg-slate-950/80 p-3.5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 font-mono flex items-center gap-1">
                          <span>Task 1:</span>
                          <span className="text-slate-600 dark:text-slate-300 font-sans">{test.task1.subType}</span>
                        </span>
                        <button
                          onClick={() => handleCopyPrompt(test.task1.prompt, `${test.id}_t1`)}
                          className="text-[10px] text-slate-400 hover:text-emerald-600 flex items-center gap-1 transition cursor-pointer"
                        >
                          {copiedId === `${test.id}_t1` ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedId === `${test.id}_t1` ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        {test.task1.prompt}
                      </p>
                    </div>
                  )}

                  {/* Task 2 Block */}
                  {(selectedTaskType === 'all' || selectedTaskType === 'task2') && test.task2 && (
                    <div className="bg-emerald-50/40 dark:bg-emerald-950/20 p-3.5 rounded-2xl border border-emerald-200/60 dark:border-emerald-900/40 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 font-mono flex items-center gap-1">
                          <span>Task 2:</span>
                          <span className="text-slate-700 dark:text-slate-300 font-sans">{test.task2.subType}</span>
                        </span>
                        <button
                          onClick={() => handleCopyPrompt(test.task2.prompt, `${test.id}_t2`)}
                          className="text-[10px] text-slate-400 hover:text-emerald-600 flex items-center gap-1 transition cursor-pointer"
                        >
                          {copiedId === `${test.id}_t2` ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                          <span>{copiedId === `${test.id}_t2` ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                      <p className="text-xs text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                        "{test.task2.prompt}"
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-100 dark:border-slate-800">
                  <span>Task 1: 150+ words</span>
                  <span>Task 2: 250+ words</span>
                </div>
              </div>
            ))}
          </div>

          {filteredTests.length === 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center text-slate-400 space-y-2">
              <p className="text-sm font-semibold">No writing tests matched your search.</p>
              <button
                onClick={() => setSearchQuery('')}
                className="text-xs text-emerald-600 hover:underline cursor-pointer"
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
              <FileText className="h-4 w-4 text-emerald-600" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                100 Official Writing Tests PDF Document
              </span>
            </div>
            <a
              href={OFFICIAL_100_WRITING_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1 hover:underline"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Embedded PDF iframe */}
          <div className="w-full h-[75vh] min-h-[600px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
            <iframe
              src={`${OFFICIAL_100_WRITING_PDF_URL}#toolbar=1&navpanes=1`}
              title="100 Official IELTS Writing Tests"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}

    </div>
  );
}
