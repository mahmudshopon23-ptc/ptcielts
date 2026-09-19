import React from "react";
import { motion } from "motion/react";

const REAL_IMAGE_URL = "/assets/boy_study_clean.png";
const FALLBACK_SUPABASE_URL = "https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/HOME%20IMAGE%20BOY/WEB%20F%20P.jpeg";

// Chat bubble feedback item interface with distinct stylish typography
interface FeedbackItem {
  text: string;
  angle: number; // Angle on circle (in degrees)
  fontFamily: string;
  fontWeight: number;
  fontStyle?: "normal" | "italic";
  fontSize: string;
  letterSpacing?: string;
  borderColor: string;
  tailSide: "br" | "bl" | "tl" | "tr";
}

export const StudentDeskRealImage: React.FC = () => {
  const [imgSrc, setImgSrc] = React.useState(REAL_IMAGE_URL);

  // Outer Circle Feedbacks (Largest circle) - e.g. Handwritten Caveat & Modern Space Grotesk
  const outerFeedbacks: FeedbackItem[] = [
    {
      text: "Really love this",
      angle: 35,
      fontFamily: "'Caveat', cursive",
      fontWeight: 700,
      fontSize: "13px",
      letterSpacing: "0.02em",
      borderColor: "border-rose-400/40 dark:border-rose-400/45",
      tailSide: "br",
    },
    {
      text: "Best mock tests",
      angle: 215,
      fontFamily: "'Space Grotesk', sans-serif",
      fontWeight: 600,
      fontSize: "10.5px",
      letterSpacing: "0.04em",
      borderColor: "border-blue-500/30 dark:border-sky-400/35",
      tailSide: "bl",
    },
  ];

  // Middle Circle Feedbacks (Mid circle) - e.g. Smooth Comfortaa & Bold Plus Jakarta Sans
  const middleFeedbacks: FeedbackItem[] = [
    {
      text: "Nice website",
      angle: 130,
      fontFamily: "'Comfortaa', cursive, sans-serif",
      fontWeight: 700,
      fontSize: "11px",
      letterSpacing: "-0.01em",
      borderColor: "border-indigo-400/35 dark:border-indigo-400/40",
      tailSide: "bl",
    },
    {
      text: "Band 8.0 reached!",
      angle: 310,
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      fontWeight: 800,
      fontSize: "11px",
      letterSpacing: "-0.02em",
      borderColor: "border-emerald-500/35 dark:border-emerald-400/40",
      tailSide: "br",
    },
  ];

  // Inner Circle Feedbacks (Smallest circle) - e.g. Elegant Playfair Display & Sleek Outfit
  const innerFeedbacks: FeedbackItem[] = [
    {
      text: "Truly helpful",
      angle: 75,
      fontFamily: "'Playfair Display', serif",
      fontWeight: 600,
      fontStyle: "italic",
      fontSize: "11.5px",
      letterSpacing: "0.01em",
      borderColor: "border-purple-400/35 dark:border-purple-400/40",
      tailSide: "br",
    },
    {
      text: "Super accurate AI",
      angle: 255,
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 600,
      fontSize: "11px",
      letterSpacing: "0.03em",
      borderColor: "border-sky-400/35 dark:border-cyan-400/40",
      tailSide: "bl",
    },
  ];

  // Helper component to render a compact, smoothly curved message bubble snugly wrapping the text
  const renderMessageBubble = (item: FeedbackItem) => {
    const isBottomRight = item.tailSide === "br";
    const isBottomLeft = item.tailSide === "bl";

    return (
      <div className="relative group pointer-events-auto cursor-default transition-transform hover:scale-110">
        {/* Compact, snug speech bubble body with smooth rounded pill corners */}
        <div
          className={`relative inline-flex items-center justify-center px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-md border ${item.borderColor}`}
        >
          <span
            className="text-slate-850 dark:text-slate-100 whitespace-nowrap select-none leading-normal"
            style={{
              fontFamily: item.fontFamily,
              fontWeight: item.fontWeight,
              fontStyle: item.fontStyle || "normal",
              fontSize: item.fontSize,
              letterSpacing: item.letterSpacing || "normal",
            }}
          >
            {item.text}
          </span>

          {/* Smooth micro-tail attached organically to the bottom corner */}
          {isBottomRight && (
            <div
              className={`absolute -bottom-1 right-2.5 w-1.5 h-1.5 bg-white dark:bg-slate-900 border-r border-b ${item.borderColor} rotate-45 transform`}
            />
          )}
          {isBottomLeft && (
            <div
              className={`absolute -bottom-1 left-2.5 w-1.5 h-1.5 bg-white dark:bg-slate-900 border-l border-b ${item.borderColor} rotate-45 transform`}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto flex items-center justify-center min-h-[440px] sm:min-h-[520px] md:min-h-[580px] select-none">
      
      {/* ============================================================
          BEHIND THE STUDENT: 3 ROTATING CIRCULAR LINES + CHAT BUBBLE FEEDBACKS (z-0)
          Distributed across: Outer Circle, Middle Circle, and Inner Circle
          ============================================================ */}
      <div className="absolute top-[42%] left-[50%] -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0">
        
        {/* Glow backdrop behind head/back */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[380px] h-[280px] sm:h-[380px] rounded-full bg-blue-500/10 dark:bg-sky-500/15 blur-3xl" />

        {/* ============================================================
            1. OUTERNMOST / LARGEST CIRCLE (Dashed line with wide spacing)
            Rotating Clockwise + Outer Message Bubbles
            ============================================================ */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[440px] sm:h-[440px] md:w-[490px] md:h-[490px] pointer-events-none"
        >
          {/* Rotating SVG Line */}
          <svg viewBox="0 0 500 500" className="w-full h-full">
            <circle
              cx="250"
              cy="250"
              r="240"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeDasharray="16 22"
              className="text-blue-500/40 dark:text-sky-400/40"
            />
          </svg>

          {/* Outer circle chat feedback bubbles (Pure Text, Snug & Stylish) */}
          {outerFeedbacks.map((item, idx) => (
            <div
              key={idx}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                transform: `rotate(${item.angle}deg) translate(clamp(165px, 23vw, 240px)) rotate(-${item.angle}deg)`
              }}
            >
              {/* Counter-rotation to keep the speech bubble and text upright */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
              >
                {renderMessageBubble(item)}
              </motion.div>
            </div>
          ))}
        </motion.div>

        {/* ============================================================
            2. MIDDLE CIRCLE (Medium Dashes)
            Rotating Counter-Clockwise + Middle Message Bubbles
            ============================================================ */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[270px] h-[270px] sm:w-[350px] sm:h-[350px] md:w-[390px] md:h-[390px] pointer-events-none"
        >
          {/* Rotating SVG Line */}
          <svg viewBox="0 0 400 400" className="w-full h-full">
            <circle
              cx="200"
              cy="200"
              r="190"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeDasharray="9 13"
              className="text-indigo-400/35 dark:text-cyan-400/35"
            />
          </svg>

          {/* Middle circle chat feedback bubbles (Pure Text, Snug & Stylish) */}
          {middleFeedbacks.map((item, idx) => (
            <div
              key={idx}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                transform: `rotate(${item.angle}deg) translate(clamp(130px, 18vw, 185px)) rotate(-${item.angle}deg)`
              }}
            >
              {/* Counter-rotation to keep the speech bubble and text upright */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
              >
                {renderMessageBubble(item)}
              </motion.div>
            </div>
          ))}
        </motion.div>

        {/* ============================================================
            3. INNER CIRCLE (Fine Dashes)
            Rotating Clockwise + Inner Message Bubbles
            ============================================================ */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[210px] h-[210px] sm:w-[270px] sm:h-[270px] md:w-[300px] md:h-[300px] pointer-events-none"
        >
          {/* Rotating SVG Line */}
          <svg viewBox="0 0 320 320" className="w-full h-full">
            <circle
              cx="160"
              cy="160"
              r="148"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="5 8"
              className="text-blue-600/30 dark:text-sky-300/30"
            />
          </svg>

          {/* Inner circle chat feedback bubbles (Pure Text, Snug & Stylish) */}
          {innerFeedbacks.map((item, idx) => (
            <div
              key={idx}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                transform: `rotate(${item.angle}deg) translate(clamp(100px, 14vw, 142px)) rotate(-${item.angle}deg)`
              }}
            >
              {/* Counter-rotation to keep the speech bubble and text upright */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              >
                {renderMessageBubble(item)}
              </motion.div>
            </div>
          ))}
        </motion.div>

      </div>

      {/* ============================================================
          IN FRONT: REAL STUDENT IMAGE WITH BACKGROUND REMOVED (z-10)
          The student sits in front of the 3 rotating circles & feedback bubbles!
          ============================================================ */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[560px] sm:max-w-[660px] md:max-w-[760px] flex justify-center pointer-events-none"
      >
        <img
          src={imgSrc}
          onError={() => setImgSrc(FALLBACK_SUPABASE_URL)}
          alt="Student practicing IELTS exam on laptop at desk"
          className="w-full h-auto object-contain drop-shadow-xl select-none"
          loading="eager"
        />
      </motion.div>

    </div>
  );
};

export default StudentDeskRealImage;
