import React from "react";

interface TypographyLogoMarqueeProps {
  theme?: "light" | "dark";
}

export default function TypographyLogoMarquee({ theme = "dark" }: TypographyLogoMarqueeProps) {
  const isLight = theme === "light";

  // Professional 3-row architectural specification showcase below Real-Time Activity
  // Enlarged showcase typography with varied typographic personalities & crisp dual-theme contrast

  const row1 = [
    {
      text: "NEURAL EMPATHY v2.5",
      font: "font-display font-extrabold text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-tight",
      lightColor: "text-rose-600",
      darkColor: "text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-rose-300 to-pink-500 font-black"
    },
    {
      text: "SATSET AI GATEWAY",
      font: "font-display font-black text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-normal transform -skew-x-6",
      lightColor: "text-emerald-700",
      darkColor: "text-emerald-400"
    },
    {
      text: "GEMINI",
      font: "font-mono font-black text-[13px] sm:text-base md:text-lg lg:text-[19px] tracking-widest",
      lightColor: "text-teal-700",
      darkColor: "text-teal-300"
    },
    {
      text: "HEARTSYNC™ ENGINE",
      font: "font-serif font-bold text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-normal",
      lightColor: "text-pink-700",
      darkColor: "text-pink-300"
    },
    {
      text: "CREATOR LAB STUDIO v2.5",
      font: "font-sans font-black text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-tight transform -skew-x-6",
      lightColor: "text-purple-700",
      darkColor: "text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-fuchsia-300"
    },
    {
      text: "SHAPPP!™ REALITY ENGINE",
      font: "font-display font-black text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-tighter transform -skew-x-12",
      lightColor: "text-red-600",
      darkColor: "text-red-400"
    },
    {
      text: "OPENAI",
      font: "font-mono font-black text-[13px] sm:text-base md:text-lg lg:text-[19px] tracking-widest",
      lightColor: "text-emerald-800",
      darkColor: "text-emerald-200"
    }
  ];

  const row2 = [
    {
      text: "CLAUDE",
      font: "font-serif font-black text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-tight",
      lightColor: "text-amber-800",
      darkColor: "text-amber-300"
    },
    {
      text: "AUTOPILOT AGENT CORE",
      font: "font-mono font-bold text-[13px] sm:text-base md:text-lg lg:text-[19px] tracking-tight transform -skew-x-6",
      lightColor: "text-cyan-800",
      darkColor: "text-cyan-300"
    },
    {
      text: "DEEPSEEK",
      font: "font-mono font-black text-[13px] sm:text-base md:text-lg lg:text-[19px] tracking-wider",
      lightColor: "text-blue-700",
      darkColor: "text-blue-400"
    },
    {
      text: "DUAL-POLE POLARITY",
      font: "font-display font-extrabold text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-tight",
      lightColor: "text-violet-800",
      darkColor: "text-violet-400"
    },
    {
      text: "MINDFULCALM™ ENGINE",
      font: "font-sans font-bold text-[12.5px] sm:text-[15px] md:text-[17px] lg:text-[18px] tracking-normal",
      lightColor: "text-emerald-700",
      darkColor: "text-emerald-300"
    },
    {
      text: "COZYWORKSPACE™ ENGINE",
      font: "font-mono font-bold text-[12.5px] sm:text-[15px] md:text-[17px] lg:text-[18px] italic tracking-tight",
      lightColor: "text-sky-800",
      darkColor: "text-sky-300"
    },
    {
      text: "UR MIND-TRA SET",
      font: "font-display font-black text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-tight transform -skew-x-6",
      lightColor: "text-amber-700",
      darkColor: "text-amber-200"
    },
    {
      text: "OPENAI PROTOCOL /V1",
      font: "font-mono font-semibold text-[12.5px] sm:text-[15px] md:text-[17px] lg:text-[18px] tracking-widest",
      lightColor: "text-indigo-800",
      darkColor: "text-indigo-200"
    }
  ];

  const row3 = [
    {
      text: "SOCIALHARMONY™ ENGINE",
      font: "font-sans font-bold text-[12.5px] sm:text-[15px] md:text-[17px] lg:text-[18px] tracking-normal",
      lightColor: "text-amber-800",
      darkColor: "text-amber-400"
    },
    {
      text: "CURSOR & CLINE PROXY",
      font: "font-mono font-extrabold text-[12.5px] sm:text-[15px] md:text-[17px] lg:text-[18px] tracking-tight",
      lightColor: "text-emerald-800",
      darkColor: "text-emerald-400"
    },
    {
      text: "ZERO FAILOVER SLA",
      font: "font-display font-black text-[12.5px] sm:text-[15px] md:text-[17px] lg:text-[18px] tracking-wide",
      lightColor: "text-teal-800",
      darkColor: "text-teal-400"
    },
    {
      text: "TASK SET HUB",
      font: "font-mono font-bold text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-tight",
      lightColor: "text-indigo-800",
      darkColor: "text-indigo-300"
    },
    {
      text: "MAGIC SET",
      font: "font-display font-extrabold text-[12.5px] sm:text-[15px] md:text-[17px] lg:text-[18px] tracking-wide transform -skew-x-6",
      lightColor: "text-purple-800",
      darkColor: "text-purple-300"
    },
    {
      text: "OTOMASI SET",
      font: "font-sans font-bold text-[12.5px] sm:text-[15px] md:text-[17px] lg:text-[18px] tracking-wider",
      lightColor: "text-orange-700",
      darkColor: "text-orange-400"
    },
    {
      text: "ZERO MONTHLY SUBSCRIPTION",
      font: "font-display font-black text-[13px] sm:text-base md:text-lg lg:text-[19px] italic tracking-tight",
      lightColor: "text-rose-700",
      darkColor: "text-rose-400"
    }
  ];

  const divider = (
    <span className={`select-none text-xs sm:text-sm md:text-base font-mono font-bold ${isLight ? "text-slate-300" : "text-slate-700"} px-0.5 sm:px-1`}>
      /
    </span>
  );

  return (
    <div className={`w-full max-w-6xl mx-auto mt-6 sm:mt-8 px-2 sm:px-4 select-none ${isLight ? "no-invert" : ""}`}>
      {/* Professional Architectural Spec Frame */}
      <div className={`py-4 sm:py-6 px-3 sm:px-6 border-y ${
        isLight 
          ? "border-slate-200/80 bg-slate-50/40" 
          : "border-slate-800/60 bg-slate-950/20"
      } backdrop-blur-sm rounded-xl`}>
        <div className="space-y-3 sm:space-y-4 text-center">
          
          {/* Row 1 */}
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-4 gap-y-2 sm:gap-y-2.5 leading-snug">
            {row1.map((item, idx) => (
              <React.Fragment key={`r1-${idx}`}>
                <span className={`inline-block uppercase ${item.font} ${isLight ? item.lightColor : item.darkColor}`}>
                  {item.text}
                </span>
                {idx < row1.length - 1 && divider}
              </React.Fragment>
            ))}
          </div>

          {/* Row 2 */}
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-4 gap-y-2 sm:gap-y-2.5 leading-snug">
            {row2.map((item, idx) => (
              <React.Fragment key={`r2-${idx}`}>
                <span className={`inline-block uppercase ${item.font} ${isLight ? item.lightColor : item.darkColor}`}>
                  {item.text}
                </span>
                {idx < row2.length - 1 && divider}
              </React.Fragment>
            ))}
          </div>

          {/* Row 3 */}
          <div className="flex flex-wrap items-center justify-center gap-x-2.5 sm:gap-x-4 gap-y-2 sm:gap-y-2.5 leading-snug">
            {row3.map((item, idx) => (
              <React.Fragment key={`r3-${idx}`}>
                <span className={`inline-block uppercase ${item.font} ${isLight ? item.lightColor : item.darkColor}`}>
                  {item.text}
                </span>
                {idx < row3.length - 1 && divider}
              </React.Fragment>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}
