import React from "react";

interface DualPoleSliderProps {
  leftLabel: string;
  rightLabel: string;
  value: number; // 0 - 100, 50 is center/balanced
  onChange: (val: number) => void;
  accent?: "purple" | "sky";
  variant?: "full" | "minimal"; // "full" = full colored gradient track (Creator Lab Set), "minimal" = neutral track with colored thumb/dot only (Formula Prompt Set)
}

export const DualPoleSlider: React.FC<DualPoleSliderProps> = ({
  leftLabel,
  rightLabel,
  value,
  onChange,
  accent = "purple",
  variant = "full",
}) => {
  const isCenter = value === 50;
  const isLeft = value < 50;
  const isRight = value > 50;

  const isPurple = accent === "purple";
  const activeText = isPurple ? "text-purple-300" : "text-sky-300";
  const gradientLeft = isPurple
    ? "from-purple-600 via-purple-500 to-fuchsia-400"
    : "from-sky-600 via-sky-500 to-blue-400";
  const gradientRight = isPurple
    ? "from-purple-600 via-purple-500 to-indigo-400"
    : "from-sky-600 via-sky-500 to-indigo-400";
  const thumbClasses = isPurple
    ? "[&::-webkit-slider-thumb]:bg-slate-200 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-purple-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-purple-950/80 hover:[&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:bg-slate-200 [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-purple-500 [&::-moz-range-thumb]:shadow-lg"
    : "[&::-webkit-slider-thumb]:bg-slate-200 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-sky-500 [&::-webkit-slider-thumb]:shadow-lg [&::-webkit-slider-thumb]:shadow-sky-950/80 hover:[&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:bg-slate-200 [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-sky-500 [&::-moz-range-thumb]:shadow-lg";

  return (
    <div className="space-y-2 select-none py-1">
      {/* Top Labels */}
      <div className="flex justify-between items-center text-[10px] font-sans font-semibold tracking-wide">
        <button
          type="button"
          onClick={() => onChange(Math.max(10, value - 20))}
          className={`transition-colors cursor-pointer uppercase ${
            isLeft ? `${activeText} font-bold` : "text-slate-400 hover:text-slate-300"
          }`}
          title={`Condong ke ${leftLabel}`}
        >
          {leftLabel}
        </button>

        <button
          type="button"
          onClick={() => onChange(Math.min(90, value + 20))}
          className={`transition-colors cursor-pointer uppercase ${
            isRight ? `${activeText} font-bold` : "text-slate-400 hover:text-slate-300"
          }`}
          title={`Condong ke ${rightLabel}`}
        >
          {rightLabel}
        </button>
      </div>

      {/* Slider Track with Center Notch & Modern Fader Handle */}
      <div className={`relative h-3.5 w-full rounded-full border shadow-inner flex items-center ${
        variant === "full" 
          ? (isPurple 
              ? "bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 border-purple-400/50 shadow-[0_0_12px_rgba(217,70,239,0.35)]" 
              : "bg-gradient-to-r from-sky-600 via-blue-500 to-indigo-500 border-sky-400/50 shadow-[0_0_12px_rgba(14,165,233,0.35)]")
          : "bg-slate-950 border-slate-800/90"
      }`}>
        {/* Subtle Middle Tick Notch */}
        <div className="absolute left-1/2 top-0.5 bottom-0.5 w-[2px] bg-slate-700/80 -translate-x-1/2 z-0 rounded-full" />

        {/* Dynamic Bidirectional Glow Fill (Only if not full colored track) */}
        {variant !== "full" && isLeft && (
          <div
            className={`absolute top-0.5 bottom-0.5 rounded-l-full bg-gradient-to-l ${gradientLeft} transition-all duration-100 ease-out z-0 opacity-80`}
            style={{ left: `${value}%`, width: `${50 - value}%` }}
          />
        )}
        {variant !== "full" && isRight && (
          <div
            className={`absolute top-0.5 bottom-0.5 rounded-r-full bg-gradient-to-r ${gradientRight} transition-all duration-100 ease-out z-0 opacity-80`}
            style={{ left: "50%", width: `${value - 50}%` }}
          />
        )}

        {/* Modern Range Input with Tactile Sleek Slider Thumb */}
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => onChange(parseInt(e.target.value, 10))}
          className={`absolute inset-0 w-full h-full appearance-none bg-transparent cursor-grab active:cursor-grabbing z-10 
            [&::-webkit-slider-thumb]:appearance-none 
            [&::-webkit-slider-thumb]:w-4.5 [&::-webkit-slider-thumb]:h-4.5 
            [&::-webkit-slider-thumb]:rounded-full 
            ${thumbClasses}
            [&::-webkit-slider-thumb]:transition-transform hover:[&::-webkit-slider-thumb]:scale-115
            [&::-moz-range-thumb]:w-4.5 [&::-moz-range-thumb]:h-4.5 
            [&::-moz-range-thumb]:rounded-full 
            ${thumbClasses}`}
        />
      </div>
    </div>
  );
};
