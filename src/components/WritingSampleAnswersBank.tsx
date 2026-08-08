import React, { useState, useMemo } from 'react';
import { sampleAnswers50Data, WritingSampleAnswer } from '../data/writingSampleAnswersData';
import Task1VisualDiagram from './Task1VisualDiagram';
import { 
  Search, 
  Filter, 
  Award, 
  BookOpen, 
  Copy, 
  Check, 
  PenTool, 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  Layers, 
  FileText, 
  ExternalLink,
  Tag,
  CheckCircle2,
  HelpCircle,
  Image as ImageIcon
} from 'lucide-react';

interface WritingSampleAnswersBankProps {
  onSelectPromptToPractice?: (taskType: "Task 1" | "Task 2", promptText: string, titleText: string) => void;
  onGoBack?: () => void;
}

export default function WritingSampleAnswersBank({ onSelectPromptToPractice, onGoBack }: WritingSampleAnswersBankProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTaskType, setSelectedTaskType] = useState<'All' | 'Task 1' | 'Task 2'>('All');
  const [selectedBandGroup, setSelectedBandGroup] = useState<'All' | 'Band 6.0-6.5' | 'Band 7.0-7.5' | 'Band 8.0-8.5'>('All');
  const [selectedSubType, setSelectedSubType] = useState<string>('All');
  const [expandedCardId, setExpandedCardId] = useState<string | null>('sa_t1_1'); // default first expanded
  const [activeTabPerCard, setActiveTabPerCard] = useState<Record<string, 'structure' | 'comments'>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Subtype list options based on selected task type
  const subTypes = useMemo(() => {
    if (selectedTaskType === 'Task 1') {
      return ['All', 'Line Graph', 'Bar Chart', 'Pie Chart', 'Table', 'Process Diagram', 'Map'];
    } else if (selectedTaskType === 'Task 2') {
      return ['All', 'Agree / Disagree', 'Discuss Both Views', 'Advantages / Disadvantages', 'Cause & Solution', 'Two-Part Question'];
    }
    return ['All', 'Line Graph', 'Bar Chart', 'Pie Chart', 'Table', 'Process Diagram', 'Map', 'Agree / Disagree', 'Discuss Both Views', 'Advantages / Disadvantages', 'Cause & Solution', 'Two-Part Question'];
  }, [selectedTaskType]);

  // Filtered dataset
  const filteredSamples = useMemo(() => {
    return sampleAnswers50Data.filter(sample => {
      // 1. Task Type Filter
      if (selectedTaskType !== 'All' && sample.taskType !== selectedTaskType) {
        return false;
      }

      // 2. SubType Filter
      if (selectedSubType !== 'All' && sample.subType !== selectedSubType) {
        return false;
      }

      // 3. Band Group Filter
      if (selectedBandGroup === 'Band 6.0-6.5') {
        if (sample.bandScore !== 'Band 6.0' && sample.bandScore !== 'Band 6.5') return false;
      } else if (selectedBandGroup === 'Band 7.0-7.5') {
        if (sample.bandScore !== 'Band 7.0' && sample.bandScore !== 'Band 7.5') return false;
      } else if (selectedBandGroup === 'Band 8.0-8.5') {
        if (sample.bandScore !== 'Band 8.0' && sample.bandScore !== 'Band 8.5') return false;
      }

      // 4. Search Filter
      if (searchTerm.trim() !== '') {
        const query = searchTerm.toLowerCase();
        const matchesTitle = sample.title.toLowerCase().includes(query);
        const matchesPrompt = sample.prompt.toLowerCase().includes(query);
        const matchesVocab = sample.keyVocab.some(v => v.toLowerCase().includes(query));
        const matchesSubType = sample.subType.toLowerCase().includes(query);
        if (!matchesTitle && !matchesPrompt && !matchesVocab && !matchesSubType) {
          return false;
        }
      }

      return true;
    });
  }, [searchTerm, selectedTaskType, selectedBandGroup, selectedSubType]);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getTabForCard = (id: string) => {
    return activeTabPerCard[id] || 'structure';
  };

  const setTabForCard = (id: string, tab: 'structure' | 'comments') => {
    setActiveTabPerCard(prev => ({ ...prev, [id]: tab }));
  };

  return (
    <div className="min-h-screen bg-[#FCFBF9] dark:bg-stone-950 text-stone-900 dark:text-stone-100 font-sans p-4 sm:p-6 md:p-8 animate-fade-in" id="writing-sample-answers-bank">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Top Header Banner */}
        <div className="bg-gradient-to-r from-[#002147] via-[#003366] to-[#002147] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-[#002147]">
          <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-mono font-bold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>100 Official Sample Answers (50 Task 1 + 50 Task 2)</span>
              </div>
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold tracking-tight">
                IELTS Academic Writing Task 1 & 2 Model Answers
              </h1>
              <p className="text-xs sm:text-sm text-stone-200 font-sans leading-relaxed">
                Collection of 100 structurally sound, band-rated sample answers (Band 6.0 to 8.5) complete with interactive Task 1 visual diagrams, prominent question cards, structure breakdowns, and examiner feedback.
              </p>
            </div>

            <div className="flex items-center space-x-3 shrink-0">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 text-center min-w-[120px]">
                <span className="block text-3xl font-serif font-black text-amber-400">100</span>
                <span className="text-[10px] font-mono uppercase tracking-wider text-stone-300 font-bold">50 T1 + 50 T2</span>
              </div>
              {onGoBack && (
                <button
                  onClick={onGoBack}
                  className="px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold transition flex items-center space-x-2 cursor-pointer"
                >
                  <span>Back to Practice</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
          
          {/* Row 1: Search Input & Category Filters */}
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
            
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by topic, prompt keywords, vocabulary (e.g. 'Emissions', 'Automation', 'Urbanization')..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#002147] dark:focus:ring-amber-500 transition"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Task Type Buttons */}
            <div className="flex items-center bg-stone-100 dark:bg-stone-950 p-1 rounded-xl border border-stone-200 dark:border-stone-800 shrink-0">
              <button
                onClick={() => { setSelectedTaskType('All'); setSelectedSubType('All'); }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedTaskType === 'All' 
                    ? 'bg-white dark:bg-stone-800 text-[#002147] dark:text-amber-400 shadow-xs' 
                    : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                }`}
              >
                All (100)
              </button>
              <button
                onClick={() => { setSelectedTaskType('Task 1'); setSelectedSubType('All'); }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedTaskType === 'Task 1' 
                    ? 'bg-[#002147] text-white dark:bg-amber-500 dark:text-stone-950 shadow-xs' 
                    : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                }`}
              >
                Task 1 (50)
              </button>
              <button
                onClick={() => { setSelectedTaskType('Task 2'); setSelectedSubType('All'); }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  selectedTaskType === 'Task 2' 
                    ? 'bg-[#002147] text-white dark:bg-amber-500 dark:text-stone-950 shadow-xs' 
                    : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                }`}
              >
                Task 2 (50)
              </button>
            </div>

          </div>

          {/* Row 2: Secondary Filters (Band Group & Subtype) */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-stone-150 dark:border-stone-800 text-xs">
            
            {/* Band Group Selection */}
            <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0">
              <span className="text-stone-400 font-mono text-[11px] uppercase font-bold shrink-0">Target Band:</span>
              <button
                onClick={() => setSelectedBandGroup('All')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition shrink-0 ${
                  selectedBandGroup === 'All'
                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200'
                }`}
              >
                All Bands
              </button>
              <button
                onClick={() => setSelectedBandGroup('Band 6.0-6.5')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition shrink-0 ${
                  selectedBandGroup === 'Band 6.0-6.5'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100'
                }`}
              >
                Band 6.0 – 6.5
              </button>
              <button
                onClick={() => setSelectedBandGroup('Band 7.0-7.5')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition shrink-0 ${
                  selectedBandGroup === 'Band 7.0-7.5'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100'
                }`}
              >
                Band 7.0 – 7.5
              </button>
              <button
                onClick={() => setSelectedBandGroup('Band 8.0-8.5')}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition shrink-0 ${
                  selectedBandGroup === 'Band 8.0-8.5'
                    ? 'bg-amber-500 text-stone-950 font-black'
                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20'
                }`}
              >
                Band 8.0 – 8.5
              </button>
            </div>

            {/* Sub-type Selector Dropdown */}
            <div className="flex items-center space-x-2 shrink-0">
              <span className="text-stone-400 font-mono text-[11px] uppercase font-bold">Category:</span>
              <select
                value={selectedSubType}
                onChange={(e) => setSelectedSubType(e.target.value)}
                className="px-3 py-1 rounded-lg bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs font-semibold text-stone-800 dark:text-stone-200 focus:outline-none"
              >
                {subTypes.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

          </div>

        </div>

        {/* Results Counter */}
        <div className="flex justify-between items-center px-1 text-xs text-stone-500 dark:text-stone-400 font-mono">
          <span>Showing <strong>{filteredSamples.length}</strong> of 100 model answers</span>
          <span>Click any card to expand full essay &amp; visual diagram</span>
        </div>

        {/* Sample Answer Cards List */}
        <div className="space-y-4">
          {filteredSamples.length > 0 ? (
            filteredSamples.map((sample, idx) => {
              const isExpanded = expandedCardId === sample.id;
              const activeTab = getTabForCard(sample.id);

              return (
                <div 
                  key={sample.id}
                  className={`bg-white dark:bg-stone-900 rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isExpanded 
                      ? 'border-[#002147] dark:border-amber-500/50 shadow-md ring-1 ring-[#002147]/10 dark:ring-amber-500/10' 
                      : 'border-stone-200/80 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700 shadow-2xs'
                  }`}
                >
                  {/* Card Collapsed / Header View */}
                  <div 
                    onClick={() => setExpandedCardId(isExpanded ? null : sample.id)}
                    className="p-5 sm:p-6 cursor-pointer select-none space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                          sample.taskType === 'Task 1' 
                            ? 'bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/20' 
                            : 'bg-purple-500/10 text-purple-700 dark:text-purple-400 border border-purple-500/20'
                        }`}>
                          {sample.taskType}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700">
                          {sample.subType}
                        </span>
                        <span className="text-xs text-stone-400 font-mono">
                          {sample.wordCount} words
                        </span>
                      </div>

                      <div className="flex items-center space-x-3">
                        <span className={`px-3 py-1 rounded-lg text-xs font-mono font-black uppercase ${
                          sample.bandScore === 'Band 8.5' || sample.bandScore === 'Band 8.0'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                            : sample.bandScore === 'Band 7.5' || sample.bandScore === 'Band 7.0'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                            : 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                        }`}>
                          {sample.bandScore}
                        </span>

                        <div className="p-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-500">
                          {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </div>
                      </div>
                    </div>

                    <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-50 group-hover:text-[#002147] transition">
                      #{idx + 1}. {sample.title}
                    </h3>

                    <p className="text-xs text-stone-600 dark:text-stone-400 font-serif leading-relaxed line-clamp-2">
                      <strong className="font-sans text-[10px] uppercase font-bold text-stone-400 tracking-wider mr-1">Prompt:</strong>
                      "{sample.prompt}"
                    </p>

                    {/* Key Vocab pills preview */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {sample.keyVocab.map((vocab, vIdx) => (
                        <span 
                          key={vIdx}
                          className="px-2 py-0.5 rounded bg-amber-500/5 text-amber-800 dark:text-amber-300 border border-amber-500/10 text-[10px] font-mono"
                        >
                          {vocab}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Expanded Content View */}
                  {isExpanded && (
                    <div className="border-t border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-950/40 p-5 sm:p-6 space-y-6">
                      
                      {/* ================= PROMINENT QUESTION CARD (TASK 1 & TASK 2) ================= */}
                      <div className="bg-amber-500/5 dark:bg-amber-500/10 border-l-4 border-amber-500 rounded-r-2xl p-4 sm:p-5 space-y-3">
                        <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-800 dark:text-amber-300">
                          <span className="flex items-center space-x-1.5 uppercase tracking-wider">
                            <HelpCircle className="h-4 w-4 text-amber-500" />
                            <span>Official {sample.taskType} Question Prompt</span>
                          </span>
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-900 dark:text-amber-200 text-[10px]">
                            {sample.subType}
                          </span>
                        </div>

                        {/* Question Prompt Text */}
                        <p className="font-serif text-sm sm:text-base font-semibold text-stone-900 dark:text-stone-100 leading-relaxed">
                          "{sample.prompt}"
                        </p>

                        {/* Task 1 Visual Diagram / Online Image Asset */}
                        {sample.taskType === 'Task 1' && (
                          <Task1VisualDiagram 
                            subType={sample.subType} 
                            title={sample.title} 
                            imageUrl={sample.imageUrl} 
                          />
                        )}
                      </div>

                      {/* Key Vocabulary Box */}
                      <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                        <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                          <Tag className="h-4 w-4 text-amber-500" />
                          <span>High-Band Target Vocabulary:</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {sample.keyVocab.map((item, i) => (
                            <span 
                              key={i} 
                              className="px-2.5 py-1 rounded-md bg-white dark:bg-stone-900 border border-amber-500/30 text-xs font-mono font-bold text-stone-800 dark:text-stone-200"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Interactive Tabs Header inside Expanded Card */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-stone-200 dark:border-stone-800 pb-3">
                        <div className="flex items-center space-x-1.5 bg-stone-100 dark:bg-stone-900 p-1 rounded-xl border border-stone-200 dark:border-stone-800">
                          <button
                            onClick={() => setTabForCard(sample.id, 'structure')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                              activeTab === 'structure'
                                ? 'bg-white dark:bg-stone-800 text-[#002147] dark:text-amber-400 shadow-xs'
                                : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                            }`}
                          >
                            <Layers className="h-3.5 w-3.5" />
                            <span>Structural Analysis</span>
                          </button>
                          <button
                            onClick={() => setTabForCard(sample.id, 'comments')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                              activeTab === 'comments'
                                ? 'bg-white dark:bg-stone-800 text-[#002147] dark:text-amber-400 shadow-xs'
                                : 'text-stone-500 hover:text-stone-800 dark:text-stone-400'
                            }`}
                          >
                            <Award className="h-3.5 w-3.5" />
                            <span>Examiner Notes</span>
                          </button>
                        </div>

                        {/* Action Button */}
                        {onSelectPromptToPractice && (
                          <button
                            onClick={() => onSelectPromptToPractice(sample.taskType, sample.prompt, sample.title)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#002147] text-white dark:bg-amber-500 dark:text-stone-950 text-xs font-bold hover:bg-[#00142b] transition flex items-center space-x-1.5 cursor-pointer shadow-3xs"
                          >
                            <PenTool className="h-3.5 w-3.5" />
                            <span>Practice This Prompt</span>
                          </button>
                        )}
                      </div>

                      {/* Tab 2: Structural Paragraph-by-Paragraph Analysis */}
                      {activeTab === 'structure' && (
                        <div className="space-y-4 animate-fade-in font-serif">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            
                            <div className="p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1">
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block font-sans">
                                1. Introduction Paragraph
                              </span>
                              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                                {sample.structureAnalysis.introduction}
                              </p>
                            </div>

                            <div className="p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1">
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 block font-sans">
                                2. {sample.taskType === 'Task 1' ? 'Overview Statement' : 'Thesis Statement'}
                              </span>
                              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                                {sample.structureAnalysis.overviewOrThesis}
                              </p>
                            </div>

                            <div className="p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1">
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block font-sans">
                                3. Body Paragraph 1
                              </span>
                              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                                {sample.structureAnalysis.bodyParagraph1}
                              </p>
                            </div>

                            <div className="p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1">
                              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 block font-sans">
                                4. Body Paragraph 2
                              </span>
                              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                                {sample.structureAnalysis.bodyParagraph2}
                              </p>
                            </div>

                            {sample.structureAnalysis.conclusion && (
                              <div className="md:col-span-2 p-4 rounded-xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-1">
                                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 block font-sans">
                                  5. Conclusion Statement
                                </span>
                                <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                                  {sample.structureAnalysis.conclusion}
                                </p>
                              </div>
                            )}

                          </div>
                        </div>
                      )}

                      {/* Tab 3: Official Examiner Feedback */}
                      {activeTab === 'comments' && (
                        <div className="p-5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 space-y-3 animate-fade-in font-serif">
                          <div className="flex items-center space-x-2 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Official Assessment & Examiner Commentary:</span>
                          </div>
                          <p className="text-xs sm:text-sm text-stone-750 dark:text-stone-250 leading-relaxed">
                            {sample.examinerComments}
                          </p>
                        </div>
                      )}

                    </div>
                  )}

                </div>
              );
            })
          ) : (
            <div className="text-center py-12 bg-white dark:bg-stone-900 rounded-2xl border border-dashed border-stone-300 dark:border-stone-800 space-y-3">
              <Search className="h-8 w-8 text-stone-400 mx-auto" />
              <h4 className="font-serif font-bold text-base text-stone-800 dark:text-stone-200">
                No matching sample answers found
              </h4>
              <p className="text-xs text-stone-500 max-w-sm mx-auto">
                Try adjusting your search query or selecting a different task category or band target filter.
              </p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedTaskType('All');
                  setSelectedBandGroup('All');
                  setSelectedSubType('All');
                }}
                className="px-4 py-2 rounded-xl bg-[#002147] text-white text-xs font-bold"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
