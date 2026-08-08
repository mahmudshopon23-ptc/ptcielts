import React from 'react';

interface Task1VisualDiagramProps {
  subType: string;
  title: string;
  imageUrl?: string;
}

export default function Task1VisualDiagram({ subType, title, imageUrl }: Task1VisualDiagramProps) {
  // If an explicit image URL is provided, render the image with fallbacks
  if (imageUrl) {
    return (
      <div className="w-full bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden p-2 text-center my-3">
        <img 
          src={imageUrl} 
          alt={title} 
          className="max-h-72 w-full object-contain mx-auto rounded-lg shadow-2xs"
          referrerPolicy="no-referrer"
          onError={(e) => {
            // Fallback if image fails to load
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <div className="mt-2 text-[11px] font-mono font-bold text-stone-500 dark:text-stone-400">
          Official Task 1 Visual Reference: {title} ({subType})
        </div>
      </div>
    );
  }

  // Render high-fidelity SVG diagrams based on Task 1 subType
  return (
    <div className="w-full bg-stone-50 dark:bg-stone-900/90 border border-stone-200 dark:border-stone-800 rounded-xl p-4 my-3 text-center space-y-2">
      <div className="flex justify-between items-center text-[11px] font-mono text-stone-500 dark:text-stone-400 font-bold border-b border-stone-200/80 dark:border-stone-800 pb-2">
        <span className="text-amber-600 dark:text-amber-400 uppercase font-black">Visual Asset: {subType}</span>
        <span>{title}</span>
      </div>

      <div className="bg-white dark:bg-stone-950 p-4 rounded-lg border border-stone-200/70 dark:border-stone-850 shadow-3xs flex items-center justify-center min-h-[200px]">
        {subType === 'Line Graph' && (
          <svg className="w-full h-48 max-w-lg" viewBox="0 0 500 220" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Grid lines */}
            <line x1="50" y1="30" x2="470" y2="30" stroke="#e5e7eb" strokeDasharray="3 3" />
            <line x1="50" y1="80" x2="470" y2="80" stroke="#e5e7eb" strokeDasharray="3 3" />
            <line x1="50" y1="130" x2="470" y2="130" stroke="#e5e7eb" strokeDasharray="3 3" />
            <line x1="50" y1="180" x2="470" y2="180" stroke="#9ca3af" strokeWidth="1.5" />
            {/* Y Axis labels */}
            <text x="15" y="35" fontSize="10" fill="#6b7280" fontFamily="monospace">100%</text>
            <text x="20" y="85" fontSize="10" fill="#6b7280" fontFamily="monospace">60%</text>
            <text x="20" y="135" fontSize="10" fill="#6b7280" fontFamily="monospace">30%</text>
            <text x="25" y="185" fontSize="10" fill="#6b7280" fontFamily="monospace">0%</text>
            {/* X Axis labels */}
            <text x="60" y="205" fontSize="10" fill="#6b7280" fontFamily="monospace">1980</text>
            <text x="160" y="205" fontSize="10" fill="#6b7280" fontFamily="monospace">1995</text>
            <text x="260" y="205" fontSize="10" fill="#6b7280" fontFamily="monospace">2010</text>
            <text x="360" y="205" fontSize="10" fill="#6b7280" fontFamily="monospace">2020</text>
            <text x="450" y="205" fontSize="10" fill="#6b7280" fontFamily="monospace">2030 (P)</text>
            {/* Trend Line 1 (UK/Europe) */}
            <path d="M 60 50 L 160 85 L 260 110 L 360 135 L 450 150" stroke="#002147" strokeWidth="3" fill="none" />
            <circle cx="60" cy="50" r="4" fill="#002147" />
            <circle cx="160" cy="85" r="4" fill="#002147" />
            <circle cx="260" cy="110" r="4" fill="#002147" />
            <circle cx="360" cy="135" r="4" fill="#002147" />
            <circle cx="450" cy="150" r="4" fill="#002147" />
            {/* Trend Line 2 (Portugal/Asia) */}
            <path d="M 60 170 L 160 140 L 260 90 L 360 65 L 450 40" stroke="#f59e0b" strokeWidth="3" strokeDasharray="5 3" fill="none" />
            <circle cx="60" cy="170" r="4" fill="#f59e0b" />
            <circle cx="160" cy="140" r="4" fill="#f59e0b" />
            <circle cx="260" cy="90" r="4" fill="#f59e0b" />
            <circle cx="360" cy="65" r="4" fill="#f59e0b" />
            <circle cx="450" cy="40" r="4" fill="#f59e0b" />
            {/* Legend */}
            <rect x="280" y="10" width="180" height="25" rx="4" fill="#f9fafb" stroke="#e5e7eb" />
            <line x1="290" y1="22" x2="310" y2="22" stroke="#002147" strokeWidth="2.5" />
            <text x="315" y="25" fontSize="9" fill="#1f2937" fontFamily="sans-serif">Category A (High Start)</text>
            <line x1="390" y1="22" x2="410" y2="22" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="3 2" />
            <text x="415" y="25" fontSize="9" fill="#1f2937" fontFamily="sans-serif">Category B (Growth)</text>
          </svg>
        )}

        {subType === 'Bar Chart' && (
          <svg className="w-full h-48 max-w-lg" viewBox="0 0 500 220" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="40" y1="180" x2="470" y2="180" stroke="#9ca3af" strokeWidth="1.5" />
            <line x1="40" y1="30" x2="470" y2="30" stroke="#f3f4f6" />
            <line x1="40" y1="80" x2="470" y2="80" stroke="#f3f4f6" />
            <line x1="40" y1="130" x2="470" y2="130" stroke="#f3f4f6" />
            
            {/* Bar Groups */}
            {/* Group 1 */}
            <rect x="60" y="70" width="22" height="110" fill="#002147" rx="2" />
            <rect x="85" y="110" width="22" height="70" fill="#f59e0b" rx="2" />
            <text x="68" y="198" fontSize="10" fill="#6b7280" fontFamily="sans-serif">Region A</text>

            {/* Group 2 */}
            <rect x="160" y="50" width="22" height="130" fill="#002147" rx="2" />
            <rect x="185" y="90" width="22" height="90" fill="#f59e0b" rx="2" />
            <text x="168" y="198" fontSize="10" fill="#6b7280" fontFamily="sans-serif">Region B</text>

            {/* Group 3 */}
            <rect x="260" y="100" width="22" height="80" fill="#002147" rx="2" />
            <rect x="285" y="40" width="22" height="140" fill="#f59e0b" rx="2" />
            <text x="268" y="198" fontSize="10" fill="#6b7280" fontFamily="sans-serif">Region C</text>

            {/* Group 4 */}
            <rect x="360" y="120" width="22" height="60" fill="#002147" rx="2" />
            <rect x="385" y="80" width="22" height="100" fill="#f59e0b" rx="2" />
            <text x="368" y="198" fontSize="10" fill="#6b7280" fontFamily="sans-serif">Region D</text>

            {/* Legend */}
            <rect x="330" y="10" width="130" height="22" rx="4" fill="#f9fafb" stroke="#e5e7eb" />
            <rect x="340" y="16" width="10" height="10" fill="#002147" rx="1" />
            <text x="355" y="24" fontSize="9" fill="#1f2937">2010</text>
            <rect x="390" y="16" width="10" height="10" fill="#f59e0b" rx="1" />
            <text x="405" y="24" fontSize="9" fill="#1f2937">2020</text>
          </svg>
        )}

        {subType === 'Pie Chart' && (
          <div className="flex flex-row items-center justify-center space-x-8 py-2">
            <svg className="w-36 h-36" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="#e5e7eb" />
              {/* Pie Slice 1: 40% */}
              <path d="M 50 50 L 50 10 A 40 40 0 0 1 88 62 Z" fill="#002147" />
              {/* Pie Slice 2: 30% */}
              <path d="M 50 50 L 88 62 A 40 40 0 0 1 26 82 Z" fill="#f59e0b" />
              {/* Pie Slice 3: 20% */}
              <path d="M 50 50 L 26 82 A 40 40 0 0 1 14 36 Z" fill="#10b981" />
              {/* Pie Slice 4: 10% */}
              <path d="M 50 50 L 14 36 A 40 40 0 0 1 50 10 Z" fill="#6b7280" />
              <circle cx="50" cy="50" r="18" fill="white" />
            </svg>
            <div className="text-left space-y-1.5 text-[10px] font-mono font-bold text-stone-700 dark:text-stone-300">
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded bg-[#002147]"></span>
                <span>Category 1 (40%)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded bg-[#f59e0b]"></span>
                <span>Category 2 (30%)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded bg-[#10b981]"></span>
                <span>Category 3 (20%)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-3 h-3 rounded bg-stone-500"></span>
                <span>Other (10%)</span>
              </div>
            </div>
          </div>
        )}

        {subType === 'Table' && (
          <div className="w-full max-w-md overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px] font-mono">
              <thead>
                <tr className="bg-[#002147] text-white">
                  <th className="p-2 border border-stone-300 dark:border-stone-800">Country / Sector</th>
                  <th className="p-2 border border-stone-300 dark:border-stone-800 text-center">Category 1 (%)</th>
                  <th className="p-2 border border-stone-300 dark:border-stone-800 text-center">Category 2 (%)</th>
                  <th className="p-2 border border-stone-300 dark:border-stone-800 text-center">Category 3 (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 dark:divide-stone-800 text-stone-800 dark:text-stone-200">
                <tr className="bg-stone-50 dark:bg-stone-900">
                  <td className="p-2 font-bold border border-stone-200 dark:border-stone-800">Nation Alpha</td>
                  <td className="p-2 text-center border border-stone-200 dark:border-stone-800 text-amber-600 dark:text-amber-400 font-bold">32.1%</td>
                  <td className="p-2 text-center border border-stone-200 dark:border-stone-800">18.4%</td>
                  <td className="p-2 text-center border border-stone-200 dark:border-stone-800">4.3%</td>
                </tr>
                <tr>
                  <td className="p-2 font-bold border border-stone-200 dark:border-stone-800">Nation Beta</td>
                  <td className="p-2 text-center border border-stone-200 dark:border-stone-800">28.9%</td>
                  <td className="p-2 text-center border border-stone-200 dark:border-stone-800 text-amber-600 dark:text-amber-400 font-bold">24.2%</td>
                  <td className="p-2 text-center border border-stone-200 dark:border-stone-800">2.1%</td>
                </tr>
                <tr className="bg-stone-50 dark:bg-stone-900">
                  <td className="p-2 font-bold border border-stone-200 dark:border-stone-800">Nation Gamma</td>
                  <td className="p-2 text-center border border-stone-200 dark:border-stone-800">16.3%</td>
                  <td className="p-2 text-center border border-stone-200 dark:border-stone-800">12.0%</td>
                  <td className="p-2 text-center border border-stone-200 dark:border-stone-800 text-emerald-600 font-bold">8.9%</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        {(subType === 'Process Diagram' || subType === 'Flow Chart') && (
          <div className="w-full flex items-center justify-between space-x-2 py-4 overflow-x-auto text-[10px] font-mono">
            <div className="p-2.5 bg-stone-100 dark:bg-stone-800 rounded-lg border border-stone-300 dark:border-stone-700 font-bold text-center shrink-0">
              1. Raw Material / Input
            </div>
            <span className="text-amber-500 font-bold">➔</span>
            <div className="p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 rounded-lg font-bold text-center shrink-0">
              2. Chemical Processing
            </div>
            <span className="text-amber-500 font-bold">➔</span>
            <div className="p-2.5 bg-stone-100 dark:bg-stone-800 rounded-lg border border-stone-300 dark:border-stone-700 font-bold text-center shrink-0">
              3. Centrifuge Separation
            </div>
            <span className="text-amber-500 font-bold">➔</span>
            <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 rounded-lg font-bold text-center shrink-0">
              4. Final Packaging
            </div>
          </div>
        )}

        {subType === 'Map' && (
          <div className="grid grid-cols-2 gap-4 w-full max-w-md py-2">
            <div className="p-3 bg-stone-100 dark:bg-stone-900 rounded-lg border border-stone-300 dark:border-stone-800 text-left space-y-2">
              <span className="text-[10px] font-mono font-bold text-stone-500 block uppercase border-b pb-1">Past Layout (1995)</span>
              <div className="h-20 bg-stone-200 dark:bg-stone-800 rounded flex items-center justify-center text-[10px] font-mono text-stone-500 text-center p-1">
                [ Residential Zone &amp; Farmland ]
              </div>
            </div>
            <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/30 text-left space-y-2">
              <span className="text-[10px] font-mono font-bold text-amber-700 dark:text-amber-400 block uppercase border-b border-amber-500/20 pb-1">Present Layout (Modern)</span>
              <div className="h-20 bg-amber-500/20 rounded flex items-center justify-center text-[10px] font-mono text-amber-800 dark:text-amber-300 font-bold text-center p-1">
                [ Shopping Complex &amp; Apartments ]
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="text-[10px] font-mono text-stone-400 italic">
        Official IELTS Academic Task 1 Graphical Visualizer • Analyze key features &amp; make comparisons where relevant
      </div>
    </div>
  );
}
