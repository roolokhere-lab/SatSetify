import abstractBg from "../assets/images/abstract_creative_bg_1787761118468.jpg";
import React, { useState, useEffect, useRef } from "react";
import { useLanguage, LanguageSwitcher } from "../context/LanguageContext";
import { 
  ShieldCheck, 
  Zap, 
  Sparkles,
  Sun,
  Moon
} from "lucide-react";

interface ValuePoint {
  id: string;
  word: string;
  subtext: string;
  icon: React.ElementType;
  themeColor: string;
  glowColor: string;
  textColor: string;
  gradientText: string;
}

const VALUE_POINTS: ValuePoint[] = [
  {
    id: "secure",
    word: "Secure",
    subtext: "Data Protection & Privacy",
    icon: ShieldCheck,
    themeColor: "#38bdf8", // Sky blue / Cyan
    glowColor: "rgba(56, 189, 248, 0.25)",
    textColor: "text-sky-400",
    gradientText: "from-sky-400 via-cyan-200 to-white"
  },
  {
    id: "effective",
    word: "Effective",
    subtext: "Fast & Streamlined Workflow",
    icon: Zap,
    themeColor: "#10b981", // Emerald green
    glowColor: "rgba(16, 185, 129, 0.25)",
    textColor: "text-emerald-400",
    gradientText: "from-emerald-400 via-teal-200 to-white"
  },
  {
    id: "clarify",
    word: "Clarify",
    subtext: "Clear, Focused & Aligned",
    icon: Sparkles,
    themeColor: "#a855f7", // Violet / Purple
    glowColor: "rgba(168, 85, 247, 0.25)",
    textColor: "text-purple-400",
    gradientText: "from-purple-400 via-fuchsia-200 to-white"
  }
];

interface IntroLoadingPopupProps {
  onComplete: () => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

export const IntroLoadingPopup: React.FC<IntroLoadingPopupProps> = ({ onComplete, theme, toggleTheme }) => {
  const { t } = useLanguage();
  const [stepIndex, setStepIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  const TOTAL_DURATION_MS = 18000; // ~18 seconds total
  const LOOPS_COUNT = 4; // Cycles through the 3 values 4 times (3 * 4 = 12 changes)
  const TOTAL_STEPS = VALUE_POINTS.length * LOOPS_COUNT; // 12 total steps
  const STEP_DURATION = TOTAL_DURATION_MS / TOTAL_STEPS; // 1500ms (1.5s per value change)

  // Handle 3 quick clicks to immediately open/skip the loading screen
  const handleTripleClickSkip = () => {
    clickCountRef.current += 1;
    if (clickCountRef.current >= 3) {
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickCountRef.current = 0;
      onComplete();
      return;
    }

    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 1200);
  };

  useEffect(() => {
    // Total timer for auto completion
    const completeTimer = setTimeout(() => {
      onComplete();
    }, TOTAL_DURATION_MS);

    // Progress counter (0 to 100% over 18s, with jump from 25% to 75%)
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) return 100;
        if (prev === 25) return 75; // Jump from 25% to 75%
        return prev + 1;
      });
    }, TOTAL_DURATION_MS / 100);

    // Step cycler (loops through values ~4 times over 18s)
    const stepInterval = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % TOTAL_STEPS);
    }, STEP_DURATION);

    return () => {
      clearTimeout(completeTimer);
      clearInterval(progressInterval);
      clearInterval(stepInterval);
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
    };
  }, [onComplete, TOTAL_STEPS, STEP_DURATION, TOTAL_DURATION_MS]);

  useEffect(() => {
    if (progress >= 100) {
      onComplete();
    }
  }, [progress, onComplete]);

  // Current active value point based on current step in the loop
  const currentIndex = stepIndex % VALUE_POINTS.length;
  const currentPoint = VALUE_POINTS[currentIndex];
  const CurrentIcon = currentPoint.icon;

  return (
    <div 
      onClick={handleTripleClickSkip}
      title={t("Klik 3 kali untuk langsung masuk ke halaman utama", "Triple-click to jump straight to the homepage")}
      className="fixed inset-0 z-40 flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden select-none cursor-pointer"
    >
      
      {/* Creative Mindblown Background Image */}
      <div 
        className="absolute inset-0 z-[-20] bg-cover bg-center bg-no-repeat opacity-80"
        style={{ backgroundImage: `url(${abstractBg})` }}
      />
      
      {/* Dark overlay to ensure text readability */}
      <div className="absolute inset-0 z-[-15] bg-slate-950/60 backdrop-blur-sm" />

      {/* Subtle Ambient Background Lighting Glow */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[480px] h-[300px] sm:h-[480px] rounded-full blur-[100px] pointer-events-none transition-all duration-700 -z-10"
        style={{
          backgroundColor: currentPoint.glowColor
        }}
      />

      {/* Main Container */}
      <div className="w-full max-w-md relative animate-slide-up flex flex-col items-center">
        
        {/* Simple & Clean Glass Card with fixed, rock-solid layout */}
        <div 
          className="w-full rounded-2xl bg-slate-950/85 backdrop-blur-xl border border-slate-800/90 p-5 sm:p-6 shadow-xl transition-all duration-500 overflow-hidden relative space-y-4"
        >
          {/* Consistent Horizontal Layout (Icon Frame + Text Block) */}
          <div className="w-full flex items-center justify-center gap-4 sm:gap-5 py-2">
            
            {/* Rock-solid Constant Size Line Icon Frame */}
            <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-slate-900/90 border border-slate-800/90 flex items-center justify-center shrink-0 relative overflow-hidden transition-all duration-500 shadow-inner">
              <div 
                key={`icon-${stepIndex}`}
                className="w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center animate-fadeIn transition-all duration-500"
              >
                <CurrentIcon 
                  className={`w-full h-full ${currentPoint.textColor} transition-all duration-500 stroke-[1.8]`}
                  style={{
                    filter: `drop-shadow(0 0 6px ${currentPoint.themeColor})`
                  }}
                />
              </div>
            </div>

            {/* Consistent Sized Text Container with Keyed Animation for smooth looping */}
            <div className="text-left flex flex-col justify-center min-w-[190px] sm:min-w-[220px]">
              <div 
                key={`title-${stepIndex}`}
                className="h-8 sm:h-9 flex items-center animate-fadeIn"
              >
                <h2 className={`text-2xl sm:text-3xl font-black font-display tracking-tight bg-gradient-to-r ${currentPoint.gradientText} bg-clip-text text-transparent transition-all duration-500 leading-none`}>
                  {currentPoint.word}
                </h2>
              </div>

              <div 
                key={`sub-${stepIndex}`}
                className="h-5 flex items-center gap-1.5 mt-0.5 animate-fadeIn"
              >
                <span 
                  className="w-1.5 h-1.5 rounded-full shrink-0 transition-colors duration-500"
                  style={{ backgroundColor: currentPoint.themeColor }}
                />
                <span className="text-[10px] sm:text-[11px] font-mono font-medium tracking-wide text-slate-400 uppercase truncate">
                  {currentPoint.subtext}
                </span>
              </div>
            </div>

          </div>

          {/* 3-Step Passive Indicator Dots */}
          <div className="flex items-center justify-center gap-2 pt-2 border-t border-slate-900">
            {VALUE_POINTS.map((pt, idx) => {
              const isActive = idx === currentIndex;
              return (
                <div
                  key={pt.id}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    isActive
                      ? "w-8 opacity-100"
                      : "w-2 bg-slate-800 opacity-40"
                  }`}
                  style={{
                    backgroundColor: isActive ? pt.themeColor : undefined
                  }}
                />
              );
            })}
          </div>

          {/* Simple Smooth Progress Bar */}
          <div className="space-y-1.5">
            <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden border border-slate-800/60">
              <div 
                className="h-full rounded-full transition-all duration-150 ease-linear"
                style={{
                  width: `${progress}%`,
                  backgroundColor: currentPoint.themeColor
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 px-0.5">
              <span>SatSetify</span>
              <span>{progress}%</span>
            </div>
          </div>

        </div>

        {/* Theme Toggle & Language Switch below loading box */}
        <div
          className="mt-6 flex items-center justify-center gap-3"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-1 p-1 bg-slate-900/60 backdrop-blur-md border border-slate-700/50 rounded-full cursor-pointer shadow-lg transition-colors hover:bg-slate-800"
            title={t("Ganti Tema Terang/Gelap", "Toggle Light/Dark Theme")}
          >
            <div className={`p-1.5 rounded-full transition-colors ${theme === 'light' ? 'bg-slate-800 text-yellow-400' : 'text-slate-400'}`}>
              <Sun className="w-4 h-4" />
            </div>
            <div className={`p-1.5 rounded-full transition-colors ${theme === 'dark' ? 'bg-slate-800 text-blue-400' : 'text-slate-400'}`}>
              <Moon className="w-4 h-4" />
            </div>
          </button>
          <LanguageSwitcher theme="dark" />
        </div>

      </div>
    </div>
  );
};
