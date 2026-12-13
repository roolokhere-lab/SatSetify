import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  X, 
  Download, 
  Share2, 
  RefreshCw, 
  Palette, 
  Heart,
  Sun,
  Smile,
  Leaf,
  Flame,
  CloudSun,
  Check
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { openExternalUrl } from "../lib/desktopRuntime";

interface QuoteBannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuote: string;
  userName?: string;
  onRegenerateQuote?: () => void;
  isLoadingRegen?: boolean;
  initialTheme?: ThemeType;
  appTheme?: 'light' | 'dark';
}

type ThemeType = "pink" | "emerald" | "red" | "gold" | "sky";

// Custom Social Icon Components (Icon Only)
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.96 9.96 0 001.333 4.993L2 22l5.233-1.337a9.96 9.96 0 004.779 1.226h.004c5.506 0 9.989-4.478 9.99-9.984A9.987 9.987 0 0012.012 2zm0 18.271h-.003a8.31 8.31 0 01-4.234-1.157l-.304-.18-3.149.805.84-3.07-.197-.314a8.297 8.297 0 01-1.272-4.372c.001-4.577 3.729-8.303 8.308-8.303 2.218 0 4.303.864 5.87 2.433a8.266 8.266 0 012.428 5.871c-.001 4.578-3.729 8.304-8.308 8.304zm4.555-6.22c-.25-.125-1.477-.729-1.706-.812-.229-.083-.396-.125-.563.125-.167.25-.646.812-.792.979-.146.167-.292.188-.542.063a6.85 6.85 0 01-2.011-1.24 7.56 7.56 0 01-1.391-1.733c-.146-.25-.016-.385.109-.509.112-.112.25-.292.375-.438.125-.146.167-.25.25-.417.083-.167.042-.313-.021-.438-.063-.125-.563-1.354-.771-1.854-.203-.487-.409-.42-.563-.427l-.48-.009c-.167 0-.437.063-.667.313s-.875.854-.875 2.083c0 1.229.896 2.417 1.021 2.583.125.167 1.762 2.69 4.27 3.774.597.258 1.063.412 1.426.527.6.19 1.146.163 1.577.099.48-.071 1.477-.604 1.686-1.188.208-.583.208-1.083.146-1.188-.063-.104-.229-.167-.479-.292z"/>
  </svg>
);

const XTwitterIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const InstagramIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const TikTokIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.29-2.81.85-5.66 3.03-7.42 1.56-1.28 3.58-1.87 5.58-1.64.02 1.45-.04 2.9.01 4.35-.91-.12-1.84.07-2.61.56-1.02.62-1.67 1.75-1.66 2.94.02 1.25.72 2.39 1.83 2.94 1.1.53 2.45.45 3.48-.2 1.05-.63 1.67-1.82 1.64-3.03.02-3.92.01-7.84.01-11.76z" />
  </svg>
);

const ThreadsIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
  <svg className={className} viewBox="0 0 16 16" fill="currentColor">
    <path d="M6.321 6.016c-.27-.18-1.166-.802-1.166-.802.756-1.081 1.753-1.502 3.132-1.502.975 0 1.803.327 2.394.948s.928 1.509 1.005 2.644q.492.207.905.484c1.109.745 1.719 1.86 1.719 3.137 0 2.716-2.226 5.075-6.256 5.075C4.594 16 1 13.987 1 7.994 1 2.034 4.482 0 8.044 0 9.69 0 13.55.243 15 5.036l-1.36.353C12.516 1.974 10.163 1.43 8.006 1.43c-3.565 0-5.582 2.171-5.582 6.79 0 4.143 2.254 6.343 5.63 6.343 2.777 0 4.847-1.443 4.847-3.556 0-1.438-1.208-2.127-1.27-2.127-.236 1.234-.868 3.31-3.644 3.31-1.618 0-3.013-1.118-3.013-2.582 0-2.09 1.984-2.847 3.55-2.847.586 0 1.294.04 1.663.114 0-.637-.54-1.728-1.9-1.728-1.25 0-1.566.405-1.967.868ZM8.716 8.19c-2.04 0-2.304.87-2.304 1.416 0 .878 1.043 1.168 1.6 1.168 1.02 0 2.067-.282 2.232-2.423a6.2 6.2 0 0 0-1.528-.161"/>
  </svg>
);

export const QuoteBannerModal: React.FC<QuoteBannerModalProps> = ({
  isOpen,
  onClose,
  initialQuote,
  userName = "Sobat SatSet",
  onRegenerateQuote,
  isLoadingRegen = false,
  initialTheme = "pink",
  appTheme = "dark",
}) => {
  const { lang, t } = useLanguage();
  const [quoteText, setQuoteText] = useState("");
  const [activeTheme, setActiveTheme] = useState<ThemeType>(initialTheme);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const defaultQuote = t(
    "Setiap langkah kecil yang kamu selesaikan hari ini adalah investasi besar untuk ketenangan pikiranmu.",
    "Every small step you finish today is a big investment in your peace of mind."
  );

  useEffect(() => {
    if (initialTheme) {
      setActiveTheme(initialTheme);
    }
  }, [initialTheme, isOpen]);

  useEffect(() => {
    if (initialQuote) {
      // Clean quote text from quotes or Markdown formatting
      const cleaned = initialQuote.replace(/^["'“`]+|["'”`]+$/g, "").trim();
      setQuoteText(cleaned || defaultQuote);
    }
  }, [initialQuote, defaultQuote]);

  if (!isOpen) return null;

  // Cute, Organic, Gen Z Aesthetic Themes for "ur mind-tra set" integrated with Personas
  const themes = {
    pink: {
      id: "pink",
      name: "Empathy / Friend 💖",
      badgeBg: "bg-pink-500 text-white border-pink-300 shadow-md",
      cardBg: "from-pink-100 via-rose-100 to-pink-200",
      accentGlow: "bg-pink-300/60",
      textGrad: "from-pink-950 via-rose-900 to-purple-950",
      brandText: "text-pink-600",
      border: "border-pink-300 border-[3px] rounded-2xl",
      activeThemeBorder: "border-pink-400 bg-pink-500/15 text-pink-200 shadow-[0_0_16px_rgba(244,114,182,0.35)] ring-2 ring-pink-400/50",
      stickerText: "HUG VIBES 💕",
      stickerBg: "bg-pink-200 text-pink-800 border-pink-300",
      // Canvas colors (High Resolution 1920x1080 Landscape 16:9)
      canvasBgStart: "#ffe4e6", // rose-100
      canvasBgMid: "#fce7f3", // pink-100
      canvasBgEnd: "#fbcfe8", // pink-200
      canvasGlow1: "rgba(255, 255, 255, 0.8)",
      canvasGlow2: "rgba(244, 114, 182, 0.3)",
      canvasGlow3: "rgba(251, 113, 133, 0.25)",
      canvasAccent: "#db2777", // pink-600
      canvasText: "#831843", // pink-900
      badgeText: "ur mind-tra set 💖",
      tagText: "— Daily Hug from YourSatSet 💕",
    },
    sky: {
      id: "sky",
      name: "Logic / Objective 🧠",
      badgeBg: "bg-sky-500 text-white border-sky-300 shadow-md",
      cardBg: "from-sky-100 via-blue-50 to-cyan-100",
      accentGlow: "bg-sky-300/60",
      textGrad: "from-sky-950 via-blue-950 to-cyan-950",
      brandText: "text-sky-600",
      border: "border-sky-300 border-[3px] rounded-2xl",
      activeThemeBorder: "border-sky-400 bg-sky-500/15 text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.35)] ring-2 ring-sky-400/50",
      stickerText: "OBJ // 100% 🔷",
      stickerBg: "bg-sky-200 text-sky-900 border-sky-300",
      // Canvas colors
      canvasBgStart: "#e0f2fe", // sky-100
      canvasBgMid: "#f0f9ff", // sky-50
      canvasBgEnd: "#cffafe", // cyan-100
      canvasGlow1: "rgba(255, 255, 255, 0.85)",
      canvasGlow2: "rgba(56, 189, 248, 0.35)",
      canvasGlow3: "rgba(103, 232, 249, 0.25)",
      canvasAccent: "#0284c7", // sky-600
      canvasText: "#0c4a6e", // sky-900
      badgeText: "ur mind-tra set 🧠",
      tagText: "— Clear Mind, Sharp Focus 🔷",
    },
    gold: {
      id: "gold",
      name: "Hope / Energy ☀️",
      badgeBg: "bg-amber-500 text-slate-950 border-amber-300 shadow-md",
      cardBg: "from-amber-100 via-orange-50 to-amber-200",
      accentGlow: "bg-amber-300/60",
      textGrad: "from-amber-950 via-orange-950 to-yellow-950",
      brandText: "text-amber-700",
      border: "border-amber-300 border-[3px] rounded-2xl",
      activeThemeBorder: "border-amber-400 bg-amber-500/15 text-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.35)] ring-2 ring-amber-400/50",
      stickerText: "ENERGY + 🌟",
      stickerBg: "bg-amber-200 text-amber-950 border-amber-300",
      // Canvas colors
      canvasBgStart: "#fef3c7", // amber-100
      canvasBgMid: "#fffbeb", // amber-50
      canvasBgEnd: "#ffedd5", // orange-100
      canvasGlow1: "rgba(255, 255, 255, 0.85)",
      canvasGlow2: "rgba(251, 191, 36, 0.35)",
      canvasGlow3: "rgba(251, 146, 60, 0.25)",
      canvasAccent: "#d97706", // amber-600
      canvasText: "#78350f", // amber-900
      badgeText: "ur mind-tra set ☀️",
      tagText: "— Radiate Hope & Good Vibes 🌟",
    },
    emerald: {
      id: "emerald",
      name: "Grounded / Action 🌿",
      badgeBg: "bg-emerald-500 text-white border-emerald-300 shadow-md",
      cardBg: "from-emerald-100 via-teal-50 to-emerald-200",
      accentGlow: "bg-emerald-300/60",
      textGrad: "from-emerald-950 via-teal-900 to-emerald-900",
      brandText: "text-emerald-700",
      border: "border-emerald-300 border-[3px] rounded-2xl",
      activeThemeBorder: "border-emerald-400 bg-emerald-500/15 text-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.35)] ring-2 ring-emerald-400/50",
      stickerText: "ACTION READY 🎯",
      stickerBg: "bg-emerald-200 text-emerald-950 border-emerald-300",
      // Canvas colors
      canvasBgStart: "#dcfce7", // emerald-100
      canvasBgMid: "#f0fdf4", // green-50
      canvasBgEnd: "#ccfbf1", // teal-100
      canvasGlow1: "rgba(255, 255, 255, 0.8)",
      canvasGlow2: "rgba(52, 211, 153, 0.3)",
      canvasGlow3: "rgba(45, 212, 191, 0.25)",
      canvasAccent: "#059669", // emerald-600
      canvasText: "#064e3b", // emerald-900
      badgeText: "ur mind-tra set 🌿",
      tagText: "— Step by Step, Action by Action 🎯",
    },
    red: {
      id: "red",
      name: "Honest / Humorous 🔥",
      badgeBg: "bg-rose-500 text-white border-rose-300 shadow-md",
      cardBg: "from-rose-100 via-red-50 to-orange-100",
      accentGlow: "bg-rose-300/60",
      textGrad: "from-rose-950 via-red-950 to-neutral-950",
      brandText: "text-rose-600",
      border: "border-rose-300 border-[3px] rounded-2xl",
      activeThemeBorder: "border-rose-400 bg-rose-500/15 text-rose-200 shadow-[0_0_16px_rgba(244,63,94,0.35)] ring-2 ring-rose-400/50",
      stickerText: "REAL TALK ⚡",
      stickerBg: "bg-rose-200 text-rose-950 border-rose-300",
      // Canvas colors
      canvasBgStart: "#ffe4e6", // rose-100
      canvasBgMid: "#fff1f2", // rose-50
      canvasBgEnd: "#ffedd5", // orange-100
      canvasGlow1: "rgba(255, 255, 255, 0.85)",
      canvasGlow2: "rgba(244, 63, 94, 0.35)",
      canvasGlow3: "rgba(251, 146, 60, 0.25)",
      canvasAccent: "#e11d48", // rose-600
      canvasText: "#881337", // rose-900
      badgeText: "ur mind-tra set 🔥",
      tagText: "— Stop Overthinking, Start Winning 🥊",
    },
  };

  const currentTheme = themes[activeTheme] || themes.pink;

  // Helper for text wrapping with precision
  const getWrappedLines = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
    const words = text.split(" ");
    let line = "";
    const lines: string[] = [];

    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + " ";
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        lines.push(line.trim());
        line = words[n] + " ";
      } else {
        line = testLine;
      }
    }
    if (line.trim()) {
      lines.push(line.trim());
    }
    return lines;
  };

  // Canvas Drawing Helpers for Cute Organic Touches
  // 1. Cute Organic Heart Doodle
  const drawCanvasHeart = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) => {
    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.translate(x, y);
    ctx.scale(size / 30, size / 30);
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-15, -15, -30, 5, 0, 25);
    ctx.bezierCurveTo(30, 5, 15, -15, 0, 0);
    ctx.fill();
    ctx.restore();
  };

  // 2. Cute Organic Botanical Sprout / Leaf Doodle
  const drawCanvasLeaf = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string, rot: number = 0) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.ellipse(0, 0, size, size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // 3. Cute Whimsical 4-Point Star Sparkle
  const drawCanvasSparkle = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.fill();

    ctx.beginPath();
    ctx.fillStyle = "#ffffff";
    ctx.arc(cx, cy, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // 4. Cute Organic Cloud / Bubble Wave
  const drawCanvasCloudBlob = (ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) => {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.8, cy - r * 0.2, r * 0.7, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.8, cy - r * 0.1, r * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  // Render high-resolution LANDSCAPE 16:9 canvas image (1920x1080)
  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Fixed 16:9 Landscape Aspect Ratio (1920x1080 HD)
    const width = 1920;
    const height = 1080;

    canvas.width = width;
    canvas.height = height;

    // 1. Cute Organic Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, currentTheme.canvasBgStart);
    bgGrad.addColorStop(0.5, currentTheme.canvasBgMid);
    bgGrad.addColorStop(1, currentTheme.canvasBgEnd);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Soft Organic Glow Bubbles
    const glow1 = ctx.createRadialGradient(width * 0.82, height * 0.2, 40, width * 0.82, height * 0.2, width * 0.45);
    glow1.addColorStop(0, currentTheme.canvasGlow1);
    glow1.addColorStop(1, "transparent");
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, width, height);

    const glow2 = ctx.createRadialGradient(width * 0.18, height * 0.8, 40, width * 0.18, height * 0.8, width * 0.45);
    glow2.addColorStop(0, currentTheme.canvasGlow2);
    glow2.addColorStop(1, "transparent");
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, width, height);

    const glow3 = ctx.createRadialGradient(width * 0.5, height * 0.5, 30, width * 0.5, height * 0.5, width * 0.4);
    glow3.addColorStop(0, currentTheme.canvasGlow3);
    glow3.addColorStop(1, "transparent");
    ctx.fillStyle = glow3;
    ctx.fillRect(0, 0, width, height);

    // Designer Touch: Aesthetic Dot Grid Pattern
    ctx.save();
    ctx.fillStyle = currentTheme.canvasAccent;
    ctx.globalAlpha = 0.08;
    const dotSpacing = 24;
    const dotSize = 2.5;
    for (let i = 0; i < width; i += dotSpacing) {
      for (let j = 0; j < height; j += dotSpacing) {
        ctx.beginPath();
        ctx.arc(i, j, dotSize, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Designer Touch: Theme-Specific Pattern Lines & Geometric Geometry
    ctx.save();
    if (activeTheme === "pink") {
      // Soft sweeping pastel waves & ribbon lines
      ctx.strokeStyle = "rgba(244, 63, 94, 0.18)";
      ctx.lineWidth = 3;
      for (let i = -200; i < width + 400; i += 120) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.bezierCurveTo(i + 200, height * 0.3, i - 150, height * 0.7, i + 300, height);
        ctx.stroke();
      }
    } else if (activeTheme === "sky") {
      // Architectural Isometric & Tech Grid Lines
      ctx.strokeStyle = "rgba(14, 165, 233, 0.16)";
      ctx.lineWidth = 1.5;
      for (let i = -height; i < width; i += 90) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + height, height);
        ctx.stroke();
      }
      for (let i = width + height; i > 0; i -= 90) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - height, height);
        ctx.stroke();
      }
    } else if (activeTheme === "gold") {
      // Sunburst Ray Lines radiating from top-right
      ctx.strokeStyle = "rgba(217, 119, 6, 0.18)";
      ctx.lineWidth = 2;
      const originX = width * 0.9;
      const originY = height * 0.1;
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 18) {
        ctx.beginPath();
        ctx.moveTo(originX, originY);
        ctx.lineTo(originX + Math.cos(angle) * 1800, originY + Math.sin(angle) * 1800);
        ctx.stroke();
      }
    } else if (activeTheme === "emerald") {
      // Botanical Crosshatch Mesh & Step Grid Lines
      ctx.strokeStyle = "rgba(5, 150, 105, 0.15)";
      ctx.lineWidth = 2;
      for (let i = 0; i < width; i += 80) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let j = 0; j < height; j += 80) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(width, j);
        ctx.stroke();
      }
    } else if (activeTheme === "red") {
      // Bold Hazard Diagonal Speed Stripes
      ctx.fillStyle = "rgba(225, 29, 72, 0.08)";
      for (let i = -height; i < width + height; i += 80) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 40, 0);
        ctx.lineTo(i + 40 - height, height);
        ctx.lineTo(i - height, height);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();

    // 3. Render Theme-Specific Cute Touches & Motifs
    const padX = 96;
    const padY = 72;
    const cardWidth = width - padX * 2; // 1728px
    const cardHeight = height - padY * 2; // 936px
    const cardRadius = 52; // extra cute soft curve

    if (activeTheme === "pink") {
      // Floating Strawberry Hearts
      const heartsList = [
        { x: 260, y: 190, size: 28, alpha: "rgba(244, 63, 94, 0.5)" },
        { x: 1660, y: 210, size: 34, alpha: "rgba(236, 72, 153, 0.45)" },
        { x: 1720, y: 860, size: 30, alpha: "rgba(244, 114, 182, 0.4)" },
        { x: 220, y: 840, size: 32, alpha: "rgba(217, 70, 239, 0.45)" },
        { x: 1800, y: 480, size: 22, alpha: "rgba(251, 113, 133, 0.4)" },
        { x: 140, y: 520, size: 24, alpha: "rgba(244, 63, 94, 0.4)" }
      ];
      heartsList.forEach(h => drawCanvasHeart(ctx, h.x, h.y, h.size, h.alpha));
    } else if (activeTheme === "emerald") {
      // Soft Matcha Sprouts & Clover Dots
      drawCanvasLeaf(ctx, 240, 200, 26, "rgba(16, 185, 129, 0.4)", 0.4);
      drawCanvasLeaf(ctx, 1680, 220, 28, "rgba(5, 150, 105, 0.35)", -0.5);
      drawCanvasLeaf(ctx, 1720, 840, 24, "rgba(16, 185, 129, 0.35)", 0.8);
      drawCanvasLeaf(ctx, 200, 860, 26, "rgba(4, 120, 87, 0.35)", -0.3);
    } else if (activeTheme === "red") {
      // Dreamy Fairy Sparkles & Pastel Stars
      const stars = [
        { x: 240, y: 180, r: 24, c: "rgba(225, 29, 72, 0.6)" },
        { x: 1680, y: 220, r: 28, c: "rgba(232, 121, 249, 0.55)" },
        { x: 1740, y: 840, r: 22, c: "rgba(168, 85, 247, 0.5)" },
        { x: 200, y: 860, r: 26, c: "rgba(216, 180, 254, 0.55)" },
        { x: 960, y: 150, r: 18, c: "rgba(244, 114, 182, 0.5)" }
      ];
      stars.forEach(s => drawCanvasSparkle(ctx, s.x, s.y, s.r, s.c));
    } else if (activeTheme === "gold") {
      // Sunny Peach & Honey Glow Blobs
      drawCanvasSparkle(ctx, 250, 190, 24, "rgba(245, 158, 11, 0.55)");
      drawCanvasSparkle(ctx, 1670, 210, 28, "rgba(251, 146, 60, 0.5)");
      drawCanvasSparkle(ctx, 1710, 850, 22, "rgba(245, 158, 11, 0.45)");
      drawCanvasSparkle(ctx, 210, 850, 26, "rgba(251, 191, 36, 0.5)");
    } else if (activeTheme === "sky") {
      // Soft Cotton Cloud Blobs
      drawCanvasCloudBlob(ctx, 240, 190, 36, "rgba(255, 255, 255, 0.5)");
      drawCanvasCloudBlob(ctx, 1680, 220, 42, "rgba(255, 255, 255, 0.45)");
      drawCanvasCloudBlob(ctx, 1720, 840, 38, "rgba(255, 255, 255, 0.45)");
      drawCanvasCloudBlob(ctx, 210, 860, 35, "rgba(255, 255, 255, 0.5)");
    }

    // 4. Main Cute Organic Card Container
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(padX, padY, cardWidth, cardHeight, cardRadius);
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = currentTheme.canvasAccent;
    ctx.stroke();
    ctx.restore();

    // Coordinates & Padding Anchors
    const badgeX = padX + 72;
    const badgeY = padY + 64;

    // Header Badge (Cute Pill)
    ctx.save();
    ctx.font = "bold 26px system-ui, sans-serif";
    const badgeText = currentTheme.badgeText;
    const badgeMetrics = ctx.measureText(badgeText);
    const pillW = badgeMetrics.width + 56;
    const pillH = 54;

    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, pillW, pillH, 27);
    ctx.fillStyle = currentTheme.canvasAccent;
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.fillText(badgeText, badgeX + 28, badgeY + 36);
    ctx.restore();

    // Top-Right Sticker Stamp (Aesthetic Pill)
    ctx.save();
    ctx.font = "bold 20px monospace, system-ui, sans-serif";
    const stickerText = currentTheme.stickerText;
    const stickerMetrics = ctx.measureText(stickerText);
    const stickerW = stickerMetrics.width + 40;
    const stickerH = 46;
    const stickerX = padX + cardWidth - stickerW - 80;
    const stickerY = badgeY + 4;

    ctx.translate(stickerX + stickerW / 2, stickerY + stickerH / 2);
    ctx.rotate(activeTheme === "pink" ? 0.08 : activeTheme === "red" ? -0.08 : 0.04);
    ctx.beginPath();
    ctx.roundRect(-stickerW / 2, -stickerH / 2, stickerW, stickerH, 23);
    ctx.fillStyle = currentTheme.canvasAccent;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.fillText(stickerText, -stickerW / 2 + 20, 7);
    ctx.restore();

    // Header Right Cute Motifs
    ctx.save();
    ctx.font = "36px serif"; // For emojis
    if (activeTheme === "pink") {
      drawCanvasHeart(ctx, padX + cardWidth - 50, badgeY + 28, 28, currentTheme.canvasAccent);
      drawCanvasHeart(ctx, padX + 80, padY + cardHeight - 140, 24, "rgba(244, 63, 94, 0.35)");
      ctx.fillText("🌷", padX + cardWidth - 160, padY + cardHeight - 130);
      ctx.fillText("✨", padX + 50, padY + 120);
    } else if (activeTheme === "emerald") {
      drawCanvasLeaf(ctx, padX + cardWidth - 50, badgeY + 28, 24, currentTheme.canvasAccent, 0.5);
      ctx.fillText("🌱", padX + cardWidth - 160, padY + cardHeight - 130);
      ctx.fillText("🎯", padX + 50, padY + 120);
    } else if (activeTheme === "red") {
      drawCanvasSparkle(ctx, padX + cardWidth - 50, badgeY + 28, 20, currentTheme.canvasAccent);
      ctx.fillText("🔥", padX + cardWidth - 160, padY + cardHeight - 130);
      ctx.fillText("🥊", padX + 50, padY + 120);
    } else if (activeTheme === "gold") {
      drawCanvasSparkle(ctx, padX + cardWidth - 50, badgeY + 28, 22, currentTheme.canvasAccent);
      ctx.fillText("🍯", padX + cardWidth - 160, padY + cardHeight - 130);
      ctx.fillText("🌻", padX + 50, padY + 120);
    } else if (activeTheme === "sky") {
      drawCanvasCloudBlob(ctx, padX + cardWidth - 60, badgeY + 28, 22, currentTheme.canvasAccent);
      ctx.fillText("☁️", padX + cardWidth - 160, padY + cardHeight - 130);
      ctx.fillText("🦋", padX + 50, padY + 120);
    }
    ctx.restore();

    // 5. Cute Quotation Mark Accent
    ctx.save();
    const quoteMarkY = badgeY + 130;
    ctx.font = "900 160px serif";
    ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
    ctx.fillText("“", badgeX, quoteMarkY);
    ctx.restore();

    // 6. Main Quote Text with Auto Font-Sizing & Precision Line Wrapping for 16:9
    ctx.save();
    const maxTextWidth = cardWidth - 160;

    let fontSize = 60;
    if (quoteText.length < 50) fontSize = 68;
    else if (quoteText.length < 90) fontSize = 58;
    else if (quoteText.length < 150) fontSize = 48;
    else fontSize = 38;

    ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;

    let lines = getWrappedLines(ctx, quoteText, maxTextWidth);

    while (lines.length > 4 && fontSize > 28) {
      fontSize -= 3;
      ctx.font = `900 ${fontSize}px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif`;
      lines = getWrappedLines(ctx, quoteText, maxTextWidth);
    }

    const lineHeight = Math.floor(fontSize * 1.38);
    const totalTextBlockHeight = lines.length * lineHeight;

    const startY = padY + Math.floor(cardHeight * 0.50) - Math.floor(totalTextBlockHeight / 2);

    lines.forEach((l, idx) => {
      const lineY = startY + idx * lineHeight;
      
      ctx.save();
      ctx.fillStyle = currentTheme.canvasText;
      ctx.fillText(`“${l}${idx === lines.length - 1 ? '”' : ''}`, badgeX, lineY);
      ctx.restore();
    });
    ctx.restore();

    // 7. Footer Divider & Watermark (NO "Verified Solution")
    ctx.save();
    const footerY = padY + cardHeight - 88;

    ctx.beginPath();
    ctx.moveTo(badgeX, footerY - 24);
    ctx.lineTo(badgeX + maxTextWidth, footerY - 24);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.08)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillStyle = currentTheme.canvasAccent;
    ctx.fillText(currentTheme.tagText, badgeX, footerY + 16);

    ctx.font = "bold 18px monospace, sans-serif";
    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillText("satsetify.ai.studio", padX + cardWidth - 280, footerY + 16);

    ctx.restore();
  };

  // Re-render canvas whenever quote or theme updates
  useEffect(() => {
    renderCanvas();
  }, [quoteText, activeTheme]);

  // Handle Download PNG
  const handleDownloadImage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `ur mind-tra set_Banner_16x9_${Date.now()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // Social Sharing Handlers (Icon Only Buttons)
  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(`" ${quoteText} "\n\n— ur mind-tra set ✨ via YourSatSet\nhttps://satsetify.ai.studio`);
    void openExternalUrl(`https://api.whatsapp.com/send?text=${text}`);
  };

  const handleShareTwitter = () => {
    const text = encodeURIComponent(`"${quoteText}"\n\n— ur mind-tra set ✨ via YourSatSet\nhttps://satsetify.ai.studio`);
    void openExternalUrl(`https://twitter.com/intent/tweet?text=${text}`);
  };

  const handleShareThreads = () => {
    const text = encodeURIComponent(`"${quoteText}"\n\n— ur mind-tra set ✨ via YourSatSet\nhttps://satsetify.ai.studio`);
    void openExternalUrl(`https://www.threads.net/intent/post?text=${text}`);
  };

  const handleShareInstagram = () => {
    handleDownloadImage();
    void openExternalUrl("https://www.instagram.com/");
  };

  const handleShareTikTok = () => {
    handleDownloadImage();
    void openExternalUrl("https://www.tiktok.com/");
  };

  const handleNativeShare = async () => {
    const canvas = canvasRef.current;
    if (navigator.share && canvas) {
      try {
        canvas.toBlob(async (blob) => {
          if (!blob) return;
          const file = new File([blob], "ur mind-tra set_Banner_16x9.png", { type: "image/png" });
          await navigator.share({
            title: "ur mind-tra set",
            text: `"${quoteText}" — ur mind-tra set ✨`,
            files: [file],
          });
        });
      } catch (e) {
        handleShareWhatsApp();
      }
    } else {
      handleShareWhatsApp();
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 ${appTheme === 'dark' ? 'bg-slate-950/85' : 'bg-slate-800/60'} backdrop-blur-md animate-fade-in overflow-y-auto no-invert`}>
      {/* Hidden 1920x1080 Landscape 16:9 Canvas */}
      <canvas ref={canvasRef} className="hidden" />

      <div className={`relative w-full max-w-4xl ${appTheme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} border rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-left transition-colors`}>
        {/* Header Bar */}
        <div className={`flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 ${appTheme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-200'} border-b shrink-0 transition-colors`}>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="p-2 sm:p-2.5 rounded-xl bg-gradient-to-br from-pink-500/20 via-rose-500/20 to-purple-500/20 border border-pink-400/40 text-pink-500 dark:text-pink-300 shadow-inner">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 animate-pulse text-pink-500 dark:text-pink-400" />
            </div>
            <div>
              <h3 className={`font-display font-black ${appTheme === 'dark' ? 'text-slate-100' : 'text-slate-900'} text-sm sm:text-lg flex items-center gap-1.5 sm:gap-2`}>
                <span>ur mind-tra set</span>
                <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-pink-500 dark:text-pink-400 fill-pink-500/40 dark:fill-pink-400/40 animate-pulse" />
              </h3>
              <p className={`text-[11px] sm:text-xs ${appTheme === 'dark' ? 'text-slate-400' : 'text-slate-500'} font-sans mt-0.5`}>
                {t(
                  "Dapatkan/share banner ur mind-tra set untuk dapat melindungi dan mengingatkanmu",
                  "Get & share your ur mind-tra set banner to protect and gently remind you"
                )}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 ${appTheme === 'dark' ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'} rounded-full transition-colors cursor-pointer min-w-[36px] min-h-[36px] flex items-center justify-center`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-7 overflow-y-auto space-y-5 sm:space-y-6">
          {/* Live Visual Card Preview (16:9 Landscape Banner) */}
          <div className="flex flex-col items-center relative px-1 sm:px-2 pt-2">
            {/* Cute Tape Detail */}
            <div className="absolute -top-1.5 sm:-top-3 z-20 left-1/2 -translate-x-1/2 w-24 sm:w-36 h-5 sm:h-7 bg-white/20 backdrop-blur-md border border-white/20 shadow-sm rotate-1 rounded-md"></div>

            {/* 16:9 Landscape Format Card */}
            <div className={`w-full aspect-[16/9] min-h-[190px] sm:min-h-[220px] max-h-[380px] p-4 sm:p-8 bg-gradient-to-br ${currentTheme.cardBg} ${currentTheme.border} shadow-[0_16px_50px_rgba(0,0,0,0.25)] relative overflow-hidden transition-all duration-300 flex flex-col justify-between transform -rotate-1 hover:rotate-0 z-10`}>
              {/* Designer Dot Grid Pattern */}
              <div 
                className="absolute inset-0 z-0 opacity-[0.04] pointer-events-none mix-blend-multiply" 
                style={{ backgroundImage: 'radial-gradient(currentColor 1.5px, transparent 1.5px)', backgroundSize: '16px 16px', color: currentTheme.canvasAccent }}
              ></div>

              {/* Decorative Ambient Backlight Glow */}
              <div className={`absolute top-0 right-0 w-64 h-64 ${currentTheme.accentGlow} rounded-full blur-3xl pointer-events-none z-0`}></div>
              
              {/* Theme-Specific Overlay Elements & Aesthetic Stickers on Live Preview Card */}
              {activeTheme === "pink" && (
                <>
                  <div className="absolute top-3 right-12 z-20 px-2 py-0.5 rounded-full bg-pink-300 text-pink-900 border border-pink-400 font-mono text-[9px] font-black rotate-6 shadow-sm pointer-events-none">
                    HUG VIBES 💕
                  </div>
                  <Heart className="absolute top-4 right-32 w-5 sm:w-6 h-5 sm:h-6 text-pink-500/40 fill-pink-400/30 pointer-events-none animate-pulse" />
                  <Heart className="absolute bottom-10 right-20 w-6 sm:w-7 h-6 sm:h-7 text-rose-500/35 fill-rose-400/30 pointer-events-none rotate-12" />
                  <Heart className="absolute bottom-5 left-10 w-4 sm:w-5 h-4 sm:h-5 text-pink-400/40 fill-pink-400/25 pointer-events-none" />
                  <span className="absolute top-12 left-6 text-pink-400/30 text-lg font-mono pointer-events-none">✨</span>
                </>
              )}

              {activeTheme === "emerald" && (
                <>
                  <div className="absolute top-3 right-12 z-20 px-2 py-0.5 rounded-full bg-emerald-300 text-emerald-950 border border-emerald-400 font-mono text-[9px] font-black rotate-3 shadow-sm pointer-events-none">
                    ACTION READY 🎯
                  </div>
                  <Leaf className="absolute top-4 right-32 w-5 sm:w-6 h-5 sm:h-6 text-emerald-600/40 pointer-events-none rotate-45" />
                  <Leaf className="absolute bottom-10 right-20 w-6 sm:w-7 h-6 sm:h-7 text-teal-600/35 pointer-events-none -rotate-12" />
                  <span className="absolute bottom-4 left-8 text-emerald-600/30 text-sm font-mono font-bold pointer-events-none">[ STEP 01 ]</span>
                </>
              )}

              {activeTheme === "red" && (
                <>
                  <div className="absolute top-3 right-12 z-20 px-2 py-0.5 rounded-full bg-rose-400 text-rose-950 border border-rose-500 font-mono text-[9px] font-black -rotate-6 shadow-sm pointer-events-none">
                    REAL TALK ⚡
                  </div>
                  <span className="absolute top-4 right-32 text-rose-600/50 text-xl font-mono pointer-events-none">🔥</span>
                  <span className="absolute bottom-8 right-20 text-orange-500/40 text-lg font-mono pointer-events-none">🥊</span>
                  <span className="absolute bottom-4 left-10 text-rose-500/40 text-base font-mono pointer-events-none">✦</span>
                </>
              )}

              {activeTheme === "gold" && (
                <>
                  <div className="absolute top-3 right-12 z-20 px-2 py-0.5 rounded-full bg-amber-300 text-amber-950 border border-amber-400 font-mono text-[9px] font-black rotate-2 shadow-sm pointer-events-none">
                    ENERGY + 🌟
                  </div>
                  <Sun className="absolute top-4 right-32 w-5 sm:w-6 h-5 sm:h-6 text-amber-500/40 pointer-events-none animate-spin-slow" />
                  <Smile className="absolute bottom-8 right-20 w-6 sm:w-7 h-6 sm:h-7 text-orange-500/35 pointer-events-none" />
                  <span className="absolute bottom-4 left-8 text-amber-500/30 text-base pointer-events-none">✨</span>
                </>
              )}

              {activeTheme === "sky" && (
                <>
                  <div className="absolute top-3 right-12 z-20 px-2 py-0.5 rounded-full bg-sky-300 text-sky-950 border border-sky-400 font-mono text-[9px] font-black -rotate-2 shadow-sm pointer-events-none">
                    OBJ // 100% 🔷
                  </div>
                  <CloudSun className="absolute top-4 right-32 w-6 sm:w-7 h-6 sm:h-7 text-sky-500/40 pointer-events-none" />
                  <span className="absolute bottom-8 right-20 text-blue-500/40 text-xl pointer-events-none">💎</span>
                  <span className="absolute bottom-4 left-8 text-sky-600/30 font-mono text-[10px] pointer-events-none">SYS: OBJECTIVE</span>
                </>
              )}

              {/* Card Header Badge */}
              <div className="flex items-center justify-between relative z-10">
                <div className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-bold ${currentTheme.badgeBg}`}>
                  <span>{currentTheme.badgeText}</span>
                </div>
                {activeTheme === "pink" && <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-pink-500 fill-pink-400/60" />}
                {activeTheme === "emerald" && <Leaf className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />}
                {activeTheme === "red" && <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600 fill-rose-500" />}
                {activeTheme === "gold" && <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" />}
                {activeTheme === "sky" && <CloudSun className="w-4 h-4 sm:w-5 sm:h-5 text-sky-600" />}
              </div>

              {/* Main Quote Content */}
              <div className="my-auto space-y-1 sm:space-y-2 relative z-10 py-1 sm:py-2">
                <span className={`text-2xl sm:text-5xl font-serif font-black leading-none block opacity-25 ${currentTheme.brandText}`}>“</span>
                <p className={`font-display font-black text-xs sm:text-2xl md:text-3xl text-transparent bg-clip-text bg-gradient-to-r ${currentTheme.textGrad} leading-snug sm:leading-relaxed tracking-tight`}>
                  {quoteText || defaultQuote}
                </p>
              </div>

              {/* Card Footer */}
              <div className="pt-1.5 sm:pt-3 border-t border-black/10 flex items-center justify-between relative z-10 text-[9px] sm:text-xs">
                <div>
                  <span className={`font-black block text-[11px] sm:text-sm ${currentTheme.brandText}`}>
                    {currentTheme.tagText}
                  </span>
                  <span className="text-[9px] sm:text-[10px] opacity-60 font-mono text-black/50">
                    satsetify.ai.studio
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls Section */}
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* 1. Quote Text Display */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                  <label className="flex items-center gap-1.5 font-display">
                    <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                    <span>ur mind-tra set</span>
                  </label>
                  {onRegenerateQuote && (
                    <button
                      onClick={onRegenerateQuote}
                      disabled={isLoadingRegen}
                      className="text-xs text-pink-300 hover:text-pink-100 flex items-center gap-1.5 font-semibold transition-all cursor-pointer disabled:opacity-50 bg-pink-500/20 hover:bg-pink-500/30 px-3 py-1 rounded-xl border border-pink-400/40 shadow-sm"
                      title={t("Racik kalimat baru dari AI", "Generate a fresh quote from AI")}
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRegen ? "animate-spin" : ""}`} />
                      <span>{t("Generate Ulang ✨", "Generate Again ✨")}</span>
                    </button>
                  )}
                </div>

                {/* Read-only box */}
                <div className={`w-full p-4 ${appTheme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-200' : 'bg-slate-50 border-slate-200 text-slate-800'} border rounded-2xl text-xs sm:text-sm font-sans font-bold leading-relaxed min-h-[90px] flex items-center select-text shadow-inner transition-colors`}>
                  <p className="italic">“{quoteText}”</p>
                </div>
              </div>

              {/* 2. Theme Presets */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-200 flex items-center justify-between font-display">
                  <span className="flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-pink-400" />
                    <span>{t("Pilih Tema", "Choose Theme")}</span>
                  </span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {(Object.keys(themes) as ThemeType[]).map((tKey) => {
                    const t = themes[tKey];
                    const isSelected = activeTheme === tKey;
                    return (
                      <button
                        key={tKey}
                        onClick={() => setActiveTheme(tKey)}
                        className={`p-2.5 sm:p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 relative overflow-hidden ${
                          isSelected
                            ? `${t.activeThemeBorder} scale-[1.02] shadow-lg`
                            : appTheme === 'dark'
                              ? "border-slate-800 bg-slate-950/70 hover:bg-slate-850/80 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                              : "border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 hover:border-slate-300 shadow-sm"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`text-xs font-bold truncate ${
                            isSelected 
                              ? (appTheme === 'dark' ? "text-slate-100" : "text-slate-900") 
                              : (appTheme === 'dark' ? "text-slate-300" : "text-slate-600")
                          }`}>
                            {t.name}
                          </span>
                        </div>
                        {isSelected ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          </div>
                        ) : (
                          <div className={`w-2 h-2 rounded-full ${appTheme === 'dark' ? 'bg-slate-700' : 'bg-slate-300'} shrink-0`}></div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Actions Section: Prominent Download CTA & Social Media Share */}
            <div className="pt-3 border-t border-slate-800/80 space-y-4">
              <button
                onClick={handleDownloadImage}
                className="w-full py-4 px-6 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 hover:from-emerald-300 hover:via-teal-300 hover:to-cyan-300 text-slate-950 font-black rounded-2xl text-sm sm:text-base shadow-xl shadow-emerald-500/30 border-2 border-emerald-300/50 transition-all flex items-center justify-center gap-2.5 cursor-pointer hover:scale-[1.01] active:scale-[0.98]"
              >
                <Download className="w-5 h-5 text-slate-950" />
                <span>Download ur mind-tra set</span>
              </button>

              {/* Social Media Share Buttons */}
              <div className={`p-4 rounded-2xl ${appTheme === 'dark' ? 'bg-slate-950/60 border-slate-800/80' : 'bg-slate-50 border-slate-200'} border space-y-2.5 transition-colors`}>
                <div className="flex items-center justify-between">
                  <p className={`text-xs font-semibold ${appTheme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{t("Bagikan Langsung ke Media Sosial:", "Share Directly to Social Media:")}</p>
                  <div className="flex items-center gap-1 text-xs text-pink-400 font-bold">
                    <Heart className="w-3.5 h-3.5 fill-pink-400/40" />
                    <span>Spread the Good Vibes ✨</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5">
                  <button
                    onClick={handleShareWhatsApp}
                    className="p-3 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-400/30 rounded-2xl transition-all cursor-pointer flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 min-h-[44px]"
                    title={t("Bagikan ke WhatsApp", "Share to WhatsApp")}
                  >
                    <WhatsAppIcon className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleShareTwitter}
                    className="p-3 bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-400/30 rounded-2xl transition-all cursor-pointer flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 min-h-[44px]"
                    title={t("Bagikan ke Twitter / X", "Share to Twitter / X")}
                  >
                    <XTwitterIcon className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleShareInstagram}
                    className="p-3 bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-400/30 rounded-2xl transition-all cursor-pointer flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 min-h-[44px]"
                    title={t("Bagikan ke Instagram", "Share to Instagram")}
                  >
                    <InstagramIcon className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleShareTikTok}
                    className="p-3 bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 border border-teal-400/30 rounded-2xl transition-all cursor-pointer flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 min-h-[44px]"
                    title={t("Bagikan ke TikTok", "Share to TikTok")}
                  >
                    <TikTokIcon className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleShareThreads}
                    className="p-3 bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-400/30 rounded-2xl transition-all cursor-pointer flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 min-h-[44px]"
                    title={t("Bagikan ke Threads", "Share to Threads")}
                  >
                    <ThreadsIcon className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleNativeShare}
                    className="p-3 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 border border-indigo-400/30 rounded-2xl transition-all cursor-pointer flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 min-h-[44px]"
                    title={t("Bagikan via Sistem Share", "Share via System Share")}
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
