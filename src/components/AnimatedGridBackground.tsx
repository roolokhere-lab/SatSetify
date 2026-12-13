import React, { useEffect, useState } from "react";
import { motion } from "motion/react";

export const AnimatedGridBackground = () => {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [dots, setDots] = useState<{ x: number; y: number; delay: number; duration: number }[]>([]);
  const [pathPoints, setPathPoints] = useState<{ x: number; y: number }[]>([]);

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const updateLayout = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        const scrollWidth = document.documentElement.scrollWidth;
        const scrollHeight = document.documentElement.scrollHeight;
        
        if (scrollHeight === dimensions.height && scrollWidth === dimensions.width) return;
        setDimensions({ width: scrollWidth, height: scrollHeight });

        const GRID_SIZE = 40;
        const cols = Math.floor(scrollWidth / GRID_SIZE);
        const rows = Math.floor(scrollHeight / GRID_SIZE);
        
        // Generate random blinking dots at intersections
        const newDots = [];
        const numDots = Math.floor((cols * rows) * 0.04); // 4% of intersections
        for (let i = 0; i < numDots; i++) {
          const c = Math.floor(Math.random() * (cols + 1));
          const r = Math.floor(Math.random() * (rows + 1));
          newDots.push({
            x: c * GRID_SIZE,
            y: r * GRID_SIZE,
            delay: Math.random() * 5,
            duration: 1.5 + Math.random() * 3,
          });
        }
        setDots(newDots);

        // Generate organic random zigzag path
        const newPathPoints = [];
        let currentC = Math.floor(cols / 2); // Start near center
        let currentR = 0;
        
        newPathPoints.push({ x: currentC * GRID_SIZE, y: currentR * GRID_SIZE });

        while (currentR <= rows + 2) {
          // Advance row by a random amount (between 3 and 10 rows)
          currentR += Math.floor(Math.random() * 8) + 3;
          
          // Organic swing (not perfectly symmetrical)
          let nextC;
          const minSwing = Math.floor(cols * 0.1); 
          
          if (currentC > cols / 2) {
            // If on the right, randomly pick a spot on the left side
            const maxAllowed = currentC - minSwing;
            nextC = Math.floor(Math.random() * (maxAllowed > 1 ? maxAllowed : 2));
            nextC = Math.max(1, nextC); // don't hug edge too hard
          } else {
            // If on the left, randomly pick a spot on the right side
            const minAllowed = currentC + minSwing;
            nextC = Math.floor(Math.random() * (cols - 1 - minAllowed)) + minAllowed;
            nextC = Math.min(cols - 2, nextC);
          }
          
          currentC = nextC;
          newPathPoints.push({
            x: currentC * GRID_SIZE,
            y: currentR * GRID_SIZE,
          });
        }
        setPathPoints(newPathPoints);
      }, 300); // debounce
    };

    updateLayout();
    window.addEventListener("resize", updateLayout);
    
    const observer = new MutationObserver(updateLayout);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("resize", updateLayout);
      observer.disconnect();
    };
  }, [dimensions.width, dimensions.height]);

  if (dimensions.height === 0) return null;

  const pathD = pathPoints.length > 0 
    ? `M ${pathPoints[0].x} ${pathPoints[0].y} ` + pathPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(" ")
    : "";

  const animationDuration = Math.max(10, pathPoints.length * 1.5);

  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" style={{ height: dimensions.height }}>
      <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Gradients to fade out the line in the middle of each segment */}
          {pathPoints.slice(0, -1).map((p1, i) => {
            const p2 = pathPoints[i + 1];
            return (
              <linearGradient 
                key={`grad-${i}`} 
                id={`grad-${i}`} 
                gradientUnits="userSpaceOnUse" 
                x1={p1.x} y1={p1.y} 
                x2={p2.x} y2={p2.y}
              >
                {/* Visible near the starting point */}
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.7" />
                {/* Transparent in the middle */}
                <stop offset="35%" stopColor="#10b981" stopOpacity="0" />
                <stop offset="65%" stopColor="#10b981" stopOpacity="0" />
                {/* Visible near the ending point */}
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.7" />
              </linearGradient>
            );
          })}

          <mask id="animated-draw-mask">
            {pathD && (
              <motion.path
                d={pathD}
                fill="transparent"
                stroke="white"
                strokeWidth={10} 
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ 
                  duration: animationDuration, 
                  repeat: Infinity, 
                  ease: "linear" 
                }}
              />
            )}
          </mask>
        </defs>

        {/* Base faded structural lines (Optional: very dim background trace) */}
        {pathPoints.slice(0, -1).map((p1, i) => {
          const p2 = pathPoints[i + 1];
          return (
            <line 
              key={`base-line-${i}`}
              x1={p1.x} y1={p1.y} 
              x2={p2.x} y2={p2.y}
              stroke="#10b981"
              strokeWidth={0.5}
              className="opacity-10"
            />
          );
        })}

        {/* The glowing lines that fade in the middle and animate on their own */}
        <g mask="url(#animated-draw-mask)">
          {pathPoints.slice(0, -1).map((p1, i) => {
            const p2 = pathPoints[i + 1];
            return (
              <line 
                key={`anim-line-${i}`}
                x1={p1.x} y1={p1.y} 
                x2={p2.x} y2={p2.y}
                stroke={`url(#grad-${i})`}
                strokeWidth={1}
                className="drop-shadow-[0_0_4px_rgba(16,185,129,0.5)]"
              />
            );
          })}
        </g>
        
        {/* Path Anchor Points (Glowing nodes) */}
        {pathPoints.map((p, i) => (
          <circle
            key={`anchor-${i}`}
            cx={p.x}
            cy={p.y}
            r={2.5} 
            fill="#34d399"
            className="drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]"
          />
        ))}

        {/* Blinking Dots (Random) */}
        {dots.map((dot, i) => (
          <motion.circle
            key={`dot-${i}`}
            cx={dot.x}
            cy={dot.y}
            r={1.5} 
            fill="#34d399"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.8, 0] }}
            transition={{
              duration: dot.duration,
              repeat: Infinity,
              delay: dot.delay,
              ease: "easeInOut",
            }}
            className="drop-shadow-[0_0_4px_rgba(52,211,153,0.6)]"
          />
        ))}
      </svg>
    </div>
  );
};
