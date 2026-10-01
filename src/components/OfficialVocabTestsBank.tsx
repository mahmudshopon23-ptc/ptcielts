import React, { useState } from 'react';
import { 
  VOCAB_2500_PDF_URL, 
  officialVocabList, 
  VocabWordItem 
} from '../data/officialVocabTestsData';
import { 
  Search, 
  BookMarked, 
  Download, 
  ExternalLink, 
  Copy, 
  Check, 
  Layers, 
  FileText, 
  Sparkles, 
  Volume2, 
  Award,
  BookOpen
} from 'lucide-react';
import { motion } from 'motion/react';

export default function OfficialVocabTestsBank() {
  const [viewMode, setViewMode] = useState<'interactive' | 'pdf'>('interactive');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [copiedWord, setCopiedWord] = useState<string | null>(null);

  const topicsList = [
    'all',
    'Environment & Climate',
    'Technology & AI',
    'Education & Learning',
    'Society & Culture',
    'Economy & Business',
    'Health & Medicine',
    'Urbanization & Cities'
  ];

  const filteredWords = officialVocabList.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesWord = item.word.toLowerCase().includes(query);
    const matchesMeaning = item.meaning.toLowerCase().includes(query);
    const matchesTopic = selectedTopic === 'all' || item.topic === selectedTopic;
    return (matchesWord || matchesMeaning) && matchesTopic;
  });

  const handleCopyWord = (word: string) => {
    navigator.clipboard.writeText(word);
    setCopiedWord(word);
    setTimeout(() => setCopiedWord(null), 2000);
  };

  const handlePronounce = (word: string) => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(word);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="w-full space-y-6 text-left">
      
      {/* ================= HEADER CONTROL BAR ================= */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400 uppercase">
              Official IELTS Resource Bank
            </span>
            <span className="text-xs font-mono text-slate-400">• 2500 Vocabulary Words</span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BookMarked className="h-6 w-6 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>2500 Advanced IELTS Academic Vocabulary</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xl">
            Essential Band 7.5–9.0 academic word lists, collocations, natural idioms, and high-scoring context sentences.
          </p>
        </div>

        {/* View Mode Toggle & Direct PDF Link */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center space-x-1 border border-slate-200/80 dark:border-slate-700">
            <button
              onClick={() => setViewMode('interactive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center space-x-1.5 ${
                viewMode === 'interactive'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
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
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>PDF Document Reader</span>
            </button>
          </div>

          <a
            href={VOCAB_2500_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            download="2500_IELTS_Academic_Vocabulary.pdf"
            className="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-xs"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Download PDF</span>
          </a>
        </div>
      </div>

      {/* ================= VIEW 1: INTERACTIVE EXPLORER ================= */}
      {viewMode === 'interactive' && (
        <div className="space-y-6">
          
          {/* Search & Topic Filters */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by word, synonym, meaning..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition"
                />
              </div>

              <span className="text-xs font-mono text-slate-400">
                Showing {filteredWords.length} words
              </span>
            </div>

            {/* Topics Filter Bar */}
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-mono text-slate-400 mr-1">Topics:</span>
              {topicsList.map((top) => (
                <button
                  key={top}
                  onClick={() => setSelectedTopic(top)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                    selectedTopic === top
                      ? 'bg-blue-600 text-white font-bold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {top === 'all' ? 'All Topics' : top}
                </button>
              ))}
            </div>
          </div>

          {/* Vocabulary Word Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredWords.map((item) => (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs hover:border-blue-500/50 dark:hover:border-blue-500/50 transition duration-200 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  {/* Word & Pronunciation */}
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-base font-bold font-serif text-slate-900 dark:text-white">
                          {item.word}
                        </h3>
                        <button
                          onClick={() => handlePronounce(item.word)}
                          className="p-1 rounded-md text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 transition cursor-pointer"
                          title="Listen to pronunciation"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center space-x-2 text-[11px] font-mono text-slate-400">
                        <span>{item.pronunciation}</span>
                        <span>•</span>
                        <span className="italic">{item.partOfSpeech}</span>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                      {item.ieltsBand}
                    </span>
                  </div>

                  {/* Meaning */}
                  <p className="text-xs text-slate-700 dark:text-slate-300 font-medium">
                    {item.meaning}
                  </p>

                  {/* Synonyms & Collocations */}
                  {item.collocations && item.collocations.length > 0 && (
                    <div className="bg-slate-50 dark:bg-slate-950/80 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-1 text-[11px]">
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400 block">
                        Collocations:
                      </span>
                      <div className="text-slate-600 dark:text-slate-300 flex flex-wrap gap-1">
                        {item.collocations.map((col, idx) => (
                          <span key={idx} className="bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-800">
                            {col}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Example Sentence */}
                  <div className="bg-blue-50/40 dark:bg-blue-950/20 p-2.5 rounded-xl border border-blue-200/60 dark:border-blue-900/40 text-xs text-slate-800 dark:text-slate-200 italic leading-relaxed">
                    "{item.exampleSentence}"
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-400 border-t border-slate-100 dark:border-slate-800">
                  <span className="truncate max-w-[140px]">{item.topic}</span>
                  <button
                    onClick={() => handleCopyWord(item.word)}
                    className="text-slate-400 hover:text-blue-600 flex items-center gap-1 transition cursor-pointer"
                  >
                    {copiedWord === item.word ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedWord === item.word ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ================= VIEW 2: PDF DOCUMENT READER ================= */}
      {viewMode === 'pdf' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4 text-blue-600" />
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                2500 IELTS Vocabulary PDF Document
              </span>
            </div>
            <a
              href={VOCAB_2500_PDF_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-600 dark:text-blue-400 font-semibold flex items-center gap-1 hover:underline"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Embedded PDF iframe */}
          <div className="w-full h-[75vh] min-h-[600px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
            <iframe
              src={`${VOCAB_2500_PDF_URL}#toolbar=1&navpanes=1`}
              title="2500 IELTS Vocabulary PDF"
              className="w-full h-full border-0"
            />
          </div>
        </div>
      )}

    </div>
  );
}
