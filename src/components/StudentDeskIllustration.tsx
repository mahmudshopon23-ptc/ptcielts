import React from "react";

export default function StudentDeskIllustration() {
  return (
    <div className="w-full max-w-[480px] sm:max-w-[520px] mx-auto filter drop-shadow-2xl">
      <svg
        viewBox="0 0 540 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
      >
        <defs>
          {/* Ambient Glows */}
          <radialGradient id="screenAmbientGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#2563eb" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="laptopScreenGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="60%" stopColor="#0369a1" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </linearGradient>

          <linearGradient id="laptopBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          <linearGradient id="deskWoodGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          <linearGradient id="deskEdgeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          <linearGradient id="shirtGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="40%" stopColor="#1d4ed8" />
            <stop offset="100%" stopColor="#1e3a8a" />
          </linearGradient>

          <linearGradient id="chairGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0f172a" />
          </linearGradient>

          <linearGradient id="hairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>

          <linearGradient id="mugGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        {/* 1. Screen Light Spread (Illuminating student face & desk) */}
        <ellipse cx="270" cy="245" rx="150" ry="110" fill="url(#screenAmbientGlow)" />

        {/* 2. Modern Study Desk (Perspective) */}
        {/* Desk top */}
        <polygon
          points="55,335 485,335 450,375 90,375"
          fill="url(#deskWoodGrad)"
        />
        {/* Desk front chamfer/edge */}
        <polygon
          points="90,375 450,375 448,390 92,390"
          fill="url(#deskEdgeGrad)"
        />
        {/* Desk surface light reflection highlight */}
        <line
          x1="65"
          y1="337"
          x2="475"
          y2="337"
          stroke="#94a3b8"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />

        {/* Desk Accessories */}
        {/* Study mug */}
        <rect x="400" y="325" width="22" height="28" rx="4" fill="url(#mugGrad)" />
        <path
          d="M 422 331 C 429 331, 429 344, 422 344"
          stroke="#0284c7"
          strokeWidth="3.5"
          fill="none"
        />
        {/* Pen & notepad */}
        <rect
          x="105"
          y="342"
          width="48"
          height="24"
          rx="3"
          transform="rotate(-8 105 342)"
          fill="#f8fafc"
          opacity="0.9"
        />
        <line
          x1="110"
          y1="348"
          x2="145"
          y2="343"
          stroke="#cbd5e1"
          strokeWidth="1.5"
        />
        <line
          x1="111"
          y1="353"
          x2="140"
          y2="349"
          stroke="#cbd5e1"
          strokeWidth="1.5"
        />

        {/* 3. Open Laptop (Facing towards student) */}
        {/* Laptop Base on desk */}
        <polygon
          points="198,322 342,322 330,342 210,342"
          fill="url(#laptopBodyGrad)"
        />
        {/* Laptop trackpad */}
        <rect
          x="250"
          y="333"
          width="40"
          height="7"
          rx="1.5"
          fill="#475569"
          opacity="0.8"
        />
        {/* Laptop keyboard area */}
        <polygon
          points="208,324 332,324 324,332 216,332"
          fill="#1e293b"
        />
        {/* Keyboard keys soft glow */}
        <line x1="212" y1="327" x2="328" y2="327" stroke="#38bdf8" strokeWidth="1" opacity="0.6" strokeDasharray="3 2" />
        <line x1="214" y1="330" x2="326" y2="330" stroke="#38bdf8" strokeWidth="1" opacity="0.5" strokeDasharray="3 2" />

        {/* Laptop Screen Lid & Display (Open upright) */}
        <polygon
          points="208,210 332,210 342,322 198,322"
          fill="#0f172a"
          stroke="#64748b"
          strokeWidth="2"
        />
        {/* Active Test Screen Interface */}
        <polygon
          points="214,215 326,215 334,316 206,316"
          fill="url(#laptopScreenGrad)"
        />

        {/* Realistic IELTS CD Screen Simulation Details */}
        {/* Header bar on test screen */}
        <rect x="216" y="217" width="108" height="12" fill="#0369a1" />
        {/* Timer in corner */}
        <rect x="296" y="219" width="24" height="8" rx="2" fill="#ef4444" />
        {/* Audio waveform / Listening track on screen */}
        <path
          d="M 222 245 Q 230 238, 238 245 T 254 245 T 270 245 T 286 245 T 302 245 T 318 245"
          stroke="#bae6fd"
          strokeWidth="1.8"
          fill="none"
        />
        {/* Text lines / Questions on screen */}
        <rect x="222" y="258" width="55" height="4" rx="1" fill="#e0f2fe" opacity="0.9" />
        <rect x="222" y="266" width="90" height="3" rx="1" fill="#bae6fd" opacity="0.75" />
        <rect x="222" y="272" width="78" height="3" rx="1" fill="#bae6fd" opacity="0.75" />
        <rect x="222" y="278" width="85" height="3" rx="1" fill="#bae6fd" opacity="0.75" />
        {/* Multiple choice options on screen */}
        <circle cx="226" cy="292" r="3" fill="#38bdf8" />
        <rect x="233" y="290" width="45" height="4" rx="1" fill="#ffffff" />
        <circle cx="226" cy="302" r="3" fill="#0284c7" />
        <rect x="233" y="300" width="55" height="4" rx="1" fill="#bae6fd" opacity="0.8" />

        {/* 4. Student (Seen from Back / Angle facing the Screen) */}
        {/* Ergonomic Office Chair Backrest behind student's lower torso */}
        <rect
          x="215"
          y="275"
          width="110"
          height="125"
          rx="22"
          fill="url(#chairGrad)"
          stroke="#475569"
          strokeWidth="2"
        />
        {/* Chair mesh texture */}
        <path
          d="M 230 295 L 310 295 M 225 315 L 315 315 M 225 335 L 315 335"
          stroke="#1e293b"
          strokeWidth="2"
          opacity="0.6"
        />

        {/* Student Back & Torso */}
        {/* Main upper back (Navy / Blue shirt) */}
        <path
          d="M 205 350 C 200 310, 210 248, 238 232 C 255 224, 285 224, 302 232 C 330 248, 340 310, 335 350 Z"
          fill="url(#shirtGrad)"
        />
        {/* Shirt spine & wrinkle shading */}
        <path
          d="M 270 240 Q 268 285, 270 345"
          stroke="#1e40af"
          strokeWidth="3.5"
          opacity="0.5"
        />
        <path
          d="M 245 260 Q 255 270, 268 275"
          stroke="#1e40af"
          strokeWidth="2"
          opacity="0.4"
        />
        <path
          d="M 295 260 Q 285 270, 272 275"
          stroke="#1e40af"
          strokeWidth="2"
          opacity="0.4"
        />

        {/* Student Shoulders & Arms Extending to Desk Keyboard */}
        {/* Left Arm & Hand */}
        <path
          d="M 210 260 C 190 280, 195 320, 225 332 C 235 335, 245 332, 248 328 C 242 324, 222 316, 218 290 Z"
          fill="#1d4ed8"
        />
        {/* Left hand typing on keyboard */}
        <ellipse cx="236" cy="328" rx="8" ry="4.5" fill="#fbcfe8" opacity="0.9" />

        {/* Right Arm & Hand */}
        <path
          d="M 330 260 C 350 280, 345 320, 315 332 C 305 335, 295 332, 292 328 C 298 324, 318 316, 322 290 Z"
          fill="#1e40af"
        />
        {/* Right hand typing on keyboard */}
        <ellipse cx="304" cy="328" rx="8" ry="4.5" fill="#fbcfe8" opacity="0.9" />

        {/* Student Neck */}
        <path
          d="M 256 226 L 284 226 L 282 208 L 258 208 Z"
          fill="#fed7aa"
        />
        {/* Neck shadow */}
        <path
          d="M 258 218 Q 270 224, 282 218 L 284 226 L 256 226 Z"
          fill="#fdba74"
        />

        {/* Student Head & Hair (Back of head facing forward toward the screen) */}
        <ellipse cx="270" cy="180" rx="36" ry="42" fill="url(#hairGrad)" />

        {/* Hair styling / strokes (clean modern cut) */}
        <path
          d="M 238 185 C 235 155, 255 140, 270 140 C 285 140, 305 155, 302 185 C 295 160, 285 152, 270 152 C 255 152, 245 160, 238 185 Z"
          fill="#334155"
        />
        <path
          d="M 245 195 C 242 208, 252 214, 270 214 C 288 214, 298 208, 295 195 C 285 204, 270 205, 255 204 Z"
          fill="#090d16"
        />

        {/* Over-Ear Study / IELTS Headphones */}
        {/* Headphone headband across top of head */}
        <path
          d="M 235 180 C 235 142, 305 142, 305 180"
          stroke="#0284c7"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        {/* Headphone earcups on left and right */}
        <rect
          x="230"
          y="170"
          width="9"
          height="22"
          rx="4.5"
          fill="#0284c7"
          stroke="#bae6fd"
          strokeWidth="1.5"
        />
        <rect
          x="301"
          y="170"
          width="9"
          height="22"
          rx="4.5"
          fill="#0284c7"
          stroke="#bae6fd"
          strokeWidth="1.5"
        />

        {/* Subtle glow highlight on hair edges from laptop screen illumination */}
        <path
          d="M 240 160 Q 270 148, 300 160"
          stroke="#38bdf8"
          strokeWidth="2"
          opacity="0.65"
          fill="none"
        />
      </svg>
    </div>
  );
}
