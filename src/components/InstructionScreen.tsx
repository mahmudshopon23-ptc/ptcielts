import React, { useState } from "react";
import { Shield, Book, Clock, Volume2, AlertCircle, ArrowLeft, Sun, Moon, Sparkles } from "lucide-react";
import { getListeningFormattedDuration, getListeningShortFormatted } from "../data/listeningData";

interface InstructionScreenProps {
  candidateName: string;
  setCandidateName?: (val: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  activeModule?: "reading" | "listening" | "writing";
  isFullMockMode?: boolean;
  selectedTestId?: number;
}

export function generateExamId(email: string = "candidate@gmail.com", testId: number = 1): string {
  const cleanEmail = email.trim().toLowerCase();
  const namePart = cleanEmail.split("@")[0] || "cd";
  const prefix = namePart.substring(0, 2).toUpperCase() || "MA";
  const padTestId = String(testId).padStart(2, "0");
  return `PTC Mock - ${prefix}01-${padTestId}`;
}

export default function InstructionScreen({
  candidateName,
  setCandidateName,
  onConfirm,
  onCancel,
  darkMode,
  setDarkMode,
  activeModule = "listening",
  isFullMockMode = false,
  selectedTestId = 1,
}: InstructionScreenProps) {
  const isListening = activeModule === "listening";
  const isWriting = activeModule === "writing";
  const [passportId, setPassportId] = React.useState("IELTS-CD-202658A");
  const [candidateEmail, setCandidateEmail] = React.useState("mahmudshoponbd@gmail.com");
  const [targetBand, setTargetBand] = React.useState("7.5");

  const generatedExamId = generateExamId(candidateEmail, selectedTestId);

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-12 px-4 dark:bg-stone-950 font-sans transition-all" id="instruction-verification-screen">
      <div className="mx-auto max-w-3xl bg-white rounded-2xl shadow-xl border border-stone-200 dark:bg-stone-900 dark:border-stone-800 p-6 md:p-10 space-y-8 text-left">
        
        {/* Verification Title */}
        <div className="border-b border-stone-200 pb-5 dark:border-stone-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold tracking-widest text-[#C5A059] uppercase">
              {isFullMockMode ? "Full Mock Test Verification Room" : "Candidate Verification Room"}
            </span>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100 flex items-center space-x-2 mt-1">
              <Shield className="h-6 w-6 text-[#002147] dark:text-amber-500" />
              <span>Candidate Registration & Test Entry Form</span>
            </h2>
          </div>
          <div className="flex space-x-2 shrink-0">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="flex items-center space-x-1.5 rounded border border-stone-200 hover:bg-stone-50 dark:bg-stone-800 dark:border-stone-700 dark:hover:bg-stone-750 text-xs px-2.5 py-1.5 font-semibold text-stone-600 dark:text-stone-300 cursor-pointer transition-colors"
              title={darkMode ? "Switch to Bright Mode" : "Switch to Dark Mode"}
              id="instruction-theme-toggle"
            >
              {darkMode ? <Sun className="h-3.5 w-3.5 text-amber-500" /> : <Moon className="h-3.5 w-3.5 text-stone-500" />}
              <span>{darkMode ? "Bright" : "Dark"}</span>
            </button>
            <button
              onClick={onCancel}
              className="flex items-center space-x-1 rounded border border-stone-200 hover:bg-stone-50 text-xs px-2.5 py-1.5 font-semibold text-stone-600 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-stone-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Portal Lobby</span>
            </button>
          </div>
        </div>

        {/* Full Mock Sequence Indicator Banner if Full Mock Mode */}
        {isFullMockMode && (
          <div className="bg-blue-900 text-white p-4 rounded-xl border border-blue-800 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-200 block">
                FULL MOCK TEST TEST SEQUENCE (24-HOUR VALIDITY)
              </span>
              <p className="text-xs text-blue-100 font-serif mt-0.5">
                The exam progresses sequentially through 3 modules. Scores are generated upon full submission.
              </p>
            </div>
            <div className="flex items-center space-x-2 text-xs font-mono font-bold text-amber-300 bg-blue-950 px-3 py-1.5 rounded-lg border border-blue-800">
              <span className="bg-amber-400 text-blue-950 px-2 py-0.5 rounded text-[10px]">1. Listening</span>
              <span>➔</span>
              <span className="opacity-75">2. Reading</span>
              <span>➔</span>
              <span className="opacity-75">3. Writing</span>
            </div>
          </div>
        )}

        {/* Candidate Detail Registration Form */}
        <div className="space-y-4">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-widest font-mono">Candidate Dossier Registration</span>
          <div className="bg-stone-50 rounded-xl p-6 border border-stone-200 dark:bg-stone-950 dark:border-stone-850 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-stone-500 font-mono text-[10px] uppercase block mb-1 font-bold">Candidate Full Name</label>
              <input
                type="text"
                value={candidateName}
                onChange={(e) => setCandidateName && setCandidateName(e.target.value)}
                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 font-semibold text-stone-800 dark:text-stone-100 focus:outline-none focus:border-blue-600"
                placeholder="Enter candidate full name"
                id="candidate-name-input"
              />
            </div>

            <div>
              <label className="text-stone-500 font-mono text-[10px] uppercase block mb-1 font-bold">Passport / National ID</label>
              <input
                type="text"
                value={passportId}
                onChange={(e) => setPassportId(e.target.value)}
                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 font-mono font-semibold text-stone-800 dark:text-stone-100 focus:outline-none focus:border-blue-600"
                placeholder="Passport or ID Number"
                id="candidate-passport-input"
              />
            </div>

            <div>
              <label className="text-stone-500 font-mono text-[10px] uppercase block mb-1 font-bold">Candidate Email</label>
              <input
                type="email"
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 font-semibold text-stone-800 dark:text-stone-100 focus:outline-none focus:border-blue-600"
                placeholder="candidate@example.com"
                id="candidate-email-input"
              />
            </div>

            <div>
              <label className="text-stone-500 font-mono text-[10px] uppercase block mb-1 font-bold flex justify-between">
                <span>Official PTC Exam ID</span>
                <span className="text-blue-600 dark:text-sky-400 font-semibold">(Auto-Generated)</span>
              </label>
              <input
                type="text"
                readOnly
                value={generatedExamId}
                className="w-full bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg px-3 py-2 font-mono font-bold text-blue-900 dark:text-sky-300 cursor-not-allowed focus:outline-none"
                id="candidate-exam-id-input"
              />
            </div>

            <div>
              <label className="text-stone-500 font-mono text-[10px] uppercase block mb-1 font-bold">Target IELTS Band Score</label>
              <select
                value={targetBand}
                onChange={(e) => setTargetBand(e.target.value)}
                className="w-full bg-white dark:bg-stone-900 border border-stone-300 dark:border-stone-700 rounded-lg px-3 py-2 font-mono font-semibold text-stone-800 dark:text-stone-100 focus:outline-none focus:border-blue-600"
                id="candidate-target-band-select"
              >
                <option value="6.0">Band 6.0 (Competent User)</option>
                <option value="6.5">Band 6.5 (Competent Plus)</option>
                <option value="7.0">Band 7.0 (Good User)</option>
                <option value="7.5">Band 7.5 (Good User Plus)</option>
                <option value="8.0">Band 8.0 (Very Good User)</option>
                <option value="8.5">Band 8.5 (Expert Level)</option>
                <option value="9.0">Band 9.0 (Expert Master)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Cambridge Exam Directives */}
        <div className="space-y-4">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-widest font-mono">Exam directives</span>
          <div className="space-y-4 text-xs text-stone-600 dark:text-stone-300">
            <div className="flex items-start space-x-3">
              <div className="bg-stone-100 p-2 rounded text-[#002147] dark:bg-stone-800 dark:text-amber-500 shrink-0 mt-0.5">
                <Clock className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <strong className="block text-stone-800 dark:text-stone-100 font-serif">
                  {isListening 
                    ? `Time Constraint: ${getListeningFormattedDuration(selectedTestId)}` 
                    : isWriting 
                    ? "Time Constraint (60 Minutes)" 
                    : "Time Constraint (60 Minutes)"}
                </strong>
                <p className="leading-relaxed font-sans">
                  {isListening ? (
                    `The listening test duration is synchronized with the complete audio recording plus 2 extra minutes to transfer and verify your answers (Total: ${getListeningShortFormatted(selectedTestId)}). The countdown begins when you enter the exam.`
                  ) : isWriting ? (
                    "You have 60 minutes to complete two academic writing tasks. Task 1 requires a descriptive report of at least 150 words (20 mins). Task 2 requires a discursive essay of at least 250 words (40 mins)."
                  ) : (
                    "You have exactly 60 minutes to answer 40 questions spanning 3 academic passages. The countdown clock starts the moment you confirm your details and enter the exam room."
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-stone-100 p-2 rounded text-[#002147] dark:bg-stone-800 dark:text-amber-500 shrink-0 mt-0.5">
                {isListening ? <Volume2 className="h-4 w-4" /> : isWriting ? <Book className="h-4 w-4" /> : <Book className="h-4 w-4" />}
              </div>
              <div className="space-y-0.5">
                <strong className="block text-stone-800 dark:text-stone-100 font-serif">
                  {isListening ? "Listening Control and Audio Player" : isWriting ? "Word Counter & Response Editor" : "Highlight and Annotation Controls"}
                </strong>
                <p className="leading-relaxed font-sans">
                  {isListening ? (
                    "Use the custom high-fidelity tape player simulator to play and pause the audio recording. You should read the questions and fill in the blanks on the right side of the screen as the recording plays."
                  ) : isWriting ? (
                    "Type your essay directly into the response editor. Real-time word count monitors track your progress against official word limits."
                  ) : (
                    "To highlight text, click and drag over sentences in the left passage pane. A floating menu will appear allowing you to paint the selection in 4 colors or add sticky comment annotations. Click any highlight to edit notes or delete paint."
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="bg-stone-100 p-2 rounded text-red-650 dark:bg-stone-800 dark:text-red-400 shrink-0 mt-0.5">
                <AlertCircle className="h-4 w-4" />
              </div>
              <div className="space-y-0.5">
                <strong className="block text-stone-800 dark:text-stone-100 font-serif">Submission and Grading Protocol</strong>
                <p className="leading-relaxed font-sans">
                  Once answers are submitted, they are permanently locked. Your final performance is calculated against official psychometric tables to give feedback, band estimations, and detailed reviews with the correct answer keys.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Decisive Actions */}
        <div className="pt-6 border-t border-stone-200 dark:border-stone-800 flex flex-col sm:flex-row justify-between items-center gap-4">
          <span className="text-[11px] text-stone-400 select-none text-center sm:text-left">
            By clicking the start button below, you confirm that your identity details are accurate.
          </span>
          <div className="flex flex-wrap gap-3 shrink-0 w-full sm:w-auto">
            <button
              onClick={onCancel}
              className="flex-1 sm:flex-initial rounded-lg border border-stone-250 bg-white hover:bg-stone-50 dark:bg-stone-800 dark:border-stone-750 text-xs font-semibold px-5 py-3 text-stone-700 dark:text-stone-300 transition cursor-pointer"
            >
              Go to Manual
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 sm:flex-initial rounded-lg bg-[#002147] hover:bg-[#00142b] text-white text-xs font-bold px-6 py-3 transition shadow-md border border-[#002147] uppercase font-mono tracking-widest cursor-pointer"
              id="confirm-start-exam-btn"
            >
              My Details are Correct, Start Test!
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
