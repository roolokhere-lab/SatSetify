import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  ChevronDown, 
  CheckCircle2, 
  AlertCircle, 
  LayoutDashboard, 
  FileCode, 
  Zap, 
  Shield, 
  ArrowRight, 
  HelpCircle, 
  Star, 
  Lock, 
  Unlock,
  Heart,
  MessageSquareText,
  KeyRound,
  ShieldAlert,
  Copy,
  Check,
  Share2,
  Film,
  Instagram,
  Sliders,
  Camera,
  Layers,
  Ratio,
  Code2,
  Pencil,
  Sun,
  Moon,
  Send,
  Contrast,
  Cpu,
  Image as ImageIcon,
  Wand2,
  Users,
  Wind,
  BrainCircuit,
  RefreshCw,
  MousePointer2,
  Network
} from "lucide-react";
import { TransactionInfo } from "./types";
import { getFaqItems } from "./data";
import { useLanguage, LanguageSwitcher } from "./context/LanguageContext";
import { useAuth } from "./context/AuthContext";
import { isAdminTransaction } from "./lib/desktopRuntime";
import { saveTransactionToDatabase } from "./lib/transactionService";
import CheckoutModal from "./components/CheckoutModal";
import LiveStats from "./components/LiveStats";
import TrialAccountPurchaseModal from "./components/TrialAccountPurchaseModal";
import UnlockedPortal, { CHATBOT_PERSONAS } from "./components/UnlockedPortal";
import LoginModal from "./components/LoginModal";
import FeedbackForm from "./components/FeedbackForm";
import { DisclaimerModal } from "./components/DisclaimerModal";
import { GatewayModal } from "./components/GatewayModal";
import { QuoteBannerModal } from "./components/QuoteBannerModal";
import { IntroLoadingPopup } from "./components/IntroLoadingPopup";
import AdSenseManager from "./components/AdSenseManager";
import InstagramPromoModal from "./components/InstagramPromoModal";
import EmailPromoModal from "./components/EmailPromoModal";
import TypographyLogoMarquee from "./components/TypographyLogoMarquee";
import PWAInstallModal from "./components/PWAInstallModal";
import { usePWAInstall } from "./hooks/usePWAInstall";


import satsetifySLogo from "./assets/images/logo satsetify \"s\".png";
import satsetifyLogoType3 from "./assets/images/logo satsetify type 3.png";
import satsetifyLogoLight from "./assets/images/logo satsetify type lght.png";
import satsetifyBackground01 from "./assets/images/satsetify_background_01.jpeg";
import satsetifyBackground02 from "./assets/images/satsetify_background_02.jpeg";
import luxuryWatchTalent from "./assets/images/luxury_watch_talent_1789678864083.jpg";
import luxuryFragranceAd from "./assets/images/luxury_fragrance_ad_1789679729805.jpg";
import luxuryColdBrewAd from "./assets/images/luxury_cold_brew_ad_1789679741896.jpg";
import { AnimatedGridBackground } from "./components/AnimatedGridBackground";
import { withEmoji } from "./utils/emoji";

// Header Animated Logo: Displays 's' logo icon when unscrolled, and compact full logo when scrolled with smooth cross-fade animation
function HeaderAnimatedLogo({ isScrolled, theme }: { isScrolled?: boolean, theme?: 'light' | 'dark' }) {
  const currentLogoType = theme === 'light' ? satsetifyLogoLight : satsetifyLogoType3;
  
  return (
    <div 
      className="relative flex items-center cursor-pointer select-none py-1 group min-h-[28px]"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      {/* Icon 's' (Visible when top of page / unscrolled) */}
      <div 
        className={`flex items-center transition-all duration-500 ease-out transform ${
          isScrolled 
            ? "opacity-0 scale-75 pointer-events-none absolute -translate-x-2" 
            : "opacity-100 scale-100 translate-x-0 relative"
        }`}
      >
        <img 
          src={satsetifySLogo} 
          alt="SatSetify" 
          className="w-5.5 h-5.5 sm:w-6.5 sm:h-6.5 object-contain drop-shadow-[0_0_10px_rgba(50,231,175,0.35)] group-hover:scale-110 transition-transform duration-300" 
        />
      </div>

      {/* Logotype 'SatSetify' (Smoothly fades in and slides into place when scrolled) */}
      <div 
        className={`flex items-center transition-all duration-500 ease-out transform ${
          isScrolled 
            ? "opacity-100 scale-100 translate-x-0 relative" 
            : "opacity-0 scale-90 pointer-events-none absolute translate-x-2"
        }`}
      >
        <img 
          src={currentLogoType} 
          alt="SatSetify" 
          className={`h-3.5 sm:h-4.5 w-auto object-contain transition-transform duration-300 group-hover:scale-105 ${theme === 'light' ? 'no-invert opacity-90' : 'drop-shadow-[0_0_10px_rgba(50,231,175,0.3)]'}`} 
        />
      </div>
    </div>
  );
}

// Typewriter Hero Phrase Component (Types character by character without border or icon)
function TypewriterHeroText({ phrases }: { phrases: string[] }) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const targetPhrase = phrases[phraseIndex];
    let timeout: NodeJS.Timeout;

    if (!isDeleting && currentText === targetPhrase) {
      timeout = setTimeout(() => {
        setIsDeleting(true);
      }, 1600);
    } else if (isDeleting && currentText === "") {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    } else {
      const speed = isDeleting ? 30 : 60;
      timeout = setTimeout(() => {
        setCurrentText((prev) =>
          isDeleting
            ? targetPhrase.substring(0, prev.length - 1)
            : targetPhrase.substring(0, prev.length + 1)
        );
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [currentText, isDeleting, phraseIndex, phrases]);

  return (
    <span className="inline-flex items-center text-emerald-400 font-extrabold text-base sm:text-xl md:text-2xl tracking-tight whitespace-nowrap">
      <span>{currentText}</span>
      <span className="inline-block w-[2px] h-[0.9em] bg-emerald-400 ml-1 animate-pulse" />
    </span>
  );
}

function AllPersonasShowcase() {
  const { lang, t } = useLanguage();
  const shortRoleMap: Record<string, string> = {
    default: lang === "en" ? "Love & Partner Chat" : "Curhat Percintaan",
    grounded: lang === "en" ? "Relaxation & Healing" : "Relaksasi & Healing",
    hope: lang === "en" ? "Family & Friends" : "Keluarga & Sahabat",
    logic: lang === "en" ? "Business & Strategy" : "Bisnis & Strategi",
    tough_love: lang === "en" ? "Straight-Talk Buddy" : "Teman Blak-blakan",
  };
  return (
    <div className="w-full mt-4 space-y-2.5">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider">
          {t("Pilihan Persona YourSatSet:", "YourSatSet Persona Choices:")}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {CHATBOT_PERSONAS.map((persona) => (
          <div key={persona.id} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-300">
            <span className="no-invert">{persona.icon}</span>
            <span>{persona.name} • {shortRoleMap[persona.id] || persona.shortName}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface FormulaCardItem {
  id: string;
  category: string;
  role: string;
  framework: string;
  formula: string;
  leftPole: string;
  rightPole: string;
  percent: number;
  biasLabel: string;
}

function FormulaPromptMockup() {
  const { lang } = useLanguage();
  const cards: FormulaCardItem[] =
    lang === "en"
      ? [
          {
            id: "copywriting",
            category: "Viral Copywriting",
            role: "Senior Copywriter",
            framework: "Hook + Problem + CTA",
            formula: '"Craft 3 bold & persuasive copywriting hooks for Gen-Z audiences with a sharp, to-the-point punchline."',
            leftPole: "Casual",
            rightPole: "Formal",
            percent: 16,
            biasLabel: "84% Casual",
          },
          {
            id: "visual",
            category: "Visual AI Prompt",
            role: "Art Director",
            framework: "Lighting + Lens + Style",
            formula: '"Hyper-realistic commercial photo of luxury perfume on dark marble, 85mm macro lens, 5600K softbox, 8K."',
            leftPole: "Minimalist",
            rightPole: "Complex",
            percent: 20,
            biasLabel: "80% Minimalist",
          },
          {
            id: "strategy",
            category: "Business Strategy",
            role: "Systems Analyst",
            framework: "Root Cause + Action Plan",
            formula: '"Identify bottlenecks in the e-commerce conversion funnel and organize a 5-step high-priority execution checklist."',
            leftPole: "Direct",
            rightPole: "Comprehensive",
            percent: 18,
            biasLabel: "82% Direct",
          },
        ]
      : [
          {
            id: "copywriting",
            category: "Copywriting Viral",
            role: "Senior Copywriter",
            framework: "Hook + Problem + CTA",
            formula: '"Racik 3 variasi hook copywriting berani & persuasif untuk audiens Gen-Z dengan punchline to-the-point."',
            leftPole: "Santai",
            rightPole: "Formal",
            percent: 16,
            biasLabel: "84% Santai",
          },
          {
            id: "visual",
            category: "Visual AI Prompt",
            role: "Art Director",
            framework: "Lighting + Lens + Style",
            formula: '"Hyper-realistic commercial photo of luxury perfume on dark marble, 85mm macro lens, 5600K softbox, 8K."',
            leftPole: "Minimalis",
            rightPole: "Kompleks",
            percent: 20,
            biasLabel: "80% Minimalis",
          },
          {
            id: "strategy",
            category: "Business Strategy",
            role: "Systems Analyst",
            framework: "Root Cause + Action Plan",
            formula: '"Identifikasi bottleneck alur konversi funnel e-commerce dan susun 5 checklist eksekusi prioritas tinggi."',
            leftPole: "To-The-Point",
            rightPole: "Komprehensif",
            percent: 18,
            biasLabel: "82% To-The-Point",
          },
        ];

  return (
    <div className="mt-3 sm:mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
      {cards.map((item) => (
        <div
          key={item.id}
          className="relative rounded-2xl overflow-hidden border border-sky-500/25 bg-slate-950 p-3.5 sm:p-4 shadow-xl flex flex-col justify-between gap-3 text-left"
        >
          {/* Top Info & Tag */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-1.5">
              <span className="px-2 py-0.5 rounded-md text-[8px] font-mono font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30 uppercase tracking-wider">
                {item.category}
              </span>
              <span className="text-[8px] font-mono text-slate-400">
                {item.role}
              </span>
            </div>

            {/* Prompt Formula Quote Box */}
            <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800/80 min-h-[90px] flex flex-col justify-between">
              <p className="text-[11px] font-mono text-slate-200 leading-relaxed line-clamp-4">
                <span className="text-sky-400 font-bold">Prompt: </span>
                {item.formula}
              </p>
              <div className="pt-1.5 mt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[8px] font-mono text-slate-400">
                <span className="text-sky-400/90 font-medium truncate">
                  ⚡ {item.framework}
                </span>
              </div>
            </div>
          </div>

          {/* Dual-Pole Tone/Style Polarity Slider ("your style") Overlay with Cursor */}
          <div className="relative pt-1 z-20">
            <div className="p-2.5 rounded-xl bg-slate-900/95 backdrop-blur-md border border-sky-500/40 shadow-md ring-1 ring-white/10">
              <div className="flex items-center justify-between gap-1.5 mb-1.5">
                <span className="text-[8.5px] font-mono font-black text-sky-300 uppercase tracking-wider flex items-center gap-1">
                  <Sliders className="w-2.5 h-2.5 text-sky-400" />
                  <span>your style</span>
                </span>
                <span className="text-[7.5px] font-mono font-bold text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-1.5 py-0.2 rounded">
                  {item.biasLabel}
                </span>
              </div>

              <div className="flex items-center justify-between text-[7.5px] font-mono text-slate-400 mb-1">
                <span className="text-sky-200 font-bold">{item.leftPole}</span>
                <span className="text-slate-500">{item.rightPole}</span>
              </div>

              <div className="relative w-full h-1.5 bg-slate-950 rounded-full border border-slate-800 flex items-center">
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.9)] flex items-center justify-center z-10"
                  style={{ left: `${item.percent}%` }}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-sky-600"></div>
                  <div className="absolute -bottom-3.5 -right-3 text-white filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] pointer-events-none transform -rotate-12 animate-pulse">
                    <MousePointer2 className="w-4 h-4 text-white fill-white stroke-slate-950 stroke-[1.5]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface CommercialAdItem {
  id: string;
  name: string;
  category: string;
  image: string;
  leftPole: string;
  rightPole: string;
  percent: number; // percentage along the track
  biasLabel: string;
}

const COMMERCIAL_GALLERY: CommercialAdItem[] = [
  {
    id: "fragrance",
    name: "L'Aura Eau De Parfum",
    category: "Luxury Fragrance",
    image: luxuryFragranceAd,
    leftPole: "Feminim",
    rightPole: "Maskulin",
    percent: 22,
    biasLabel: "78% Feminim"
  },
  {
    id: "timepiece",
    name: "Aero Chronos Modern Luxury",
    category: "Precision Watch",
    image: luxuryWatchTalent,
    leftPole: "Modern",
    rightPole: "Classic",
    percent: 18,
    biasLabel: "82% Modern"
  },
  {
    id: "beverage",
    name: "Artisan Velvet Cold Brew",
    category: "Gourmet Beverage",
    image: luxuryColdBrewAd,
    leftPole: "Luxury",
    rightPole: "Ekonomis",
    percent: 14,
    biasLabel: "86% Luxury"
  }
];

function CreatorLabMockup() {
  const { lang } = useLanguage();
  const gallery: CommercialAdItem[] =
    lang === "en"
      ? [
          {
            id: "fragrance",
            name: "L'Aura Eau De Parfum",
            category: "Luxury Fragrance",
            image: luxuryFragranceAd,
            leftPole: "Feminine",
            rightPole: "Masculine",
            percent: 22,
            biasLabel: "78% Feminine",
          },
          {
            id: "timepiece",
            name: "Aero Chronos Modern Luxury",
            category: "Precision Watch",
            image: luxuryWatchTalent,
            leftPole: "Modern",
            rightPole: "Classic",
            percent: 18,
            biasLabel: "82% Modern",
          },
          {
            id: "beverage",
            name: "Artisan Velvet Cold Brew",
            category: "Gourmet Beverage",
            image: luxuryColdBrewAd,
            leftPole: "Luxury",
            rightPole: "Affordable",
            percent: 14,
            biasLabel: "86% Luxury",
          },
        ]
      : COMMERCIAL_GALLERY;

  return (
    <div className="mt-4 sm:mt-6 pb-4 sm:pb-5 px-1 sm:px-2 grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-5">
      {gallery.map((item) => (
        <div
          key={item.id}
          className="relative rounded-2xl border border-purple-500/30 bg-slate-950 shadow-2xl"
        >
          {/* Commercial Ad Image Canvas */}
          <div className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden bg-slate-900 ring-1 ring-white/10">
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 pointer-events-none"></div>
            <div className="absolute top-3 left-3 pointer-events-none z-10">
              <span className="px-2.5 py-1 rounded-md text-[9px] font-mono font-bold bg-slate-950/80 text-purple-200 backdrop-blur-md border border-purple-500/30 uppercase tracking-wider shadow-md">
                {item.category}
              </span>
            </div>
          </div>

          <div className="absolute -bottom-4 sm:-bottom-5 -right-2 sm:-right-3.5 left-2 sm:left-4 z-30 pointer-events-none">
            <div
              className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/95 backdrop-blur-xl border border-purple-500/50 shadow-[0_16px_36px_rgba(0,0,0,0.85),0_0_20px_rgba(168,85,247,0.25)] ring-1 ring-white/15 transform -rotate-2 sm:-rotate-3 hover:rotate-0 transition-transform"
              style={{
                transformStyle: "preserve-3d",
                perspective: "600px"
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] sm:text-[11px] font-mono font-black text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-purple-400" />
                  <span>Dual-Pole Polarity</span>
                </span>
                <span className="text-[8.5px] sm:text-[9.5px] font-mono font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 px-2 py-0.5 rounded-full shadow-sm">
                  {item.biasLabel}
                </span>
              </div>

              <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono text-slate-300 mb-1.5 font-medium">
                <span className="text-purple-300 font-bold drop-shadow-sm">{item.leftPole}</span>
                <span className="text-slate-400">{item.rightPole}</span>
              </div>

              <div className="relative w-full h-2 sm:h-2.5 rounded-full p-0.5 bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500 flex items-center shadow-[0_0_12px_rgba(217,70,239,0.45)]">
                <div className="w-full h-full rounded-full bg-gradient-to-r from-purple-500 via-fuchsia-500 to-pink-500"></div>
                <div
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 sm:w-4.5 sm:h-4.5 rounded-full bg-white border-2 border-purple-500 shadow-[0_0_12px_rgba(168,85,247,1)] flex items-center justify-center z-10"
                  style={{ left: `${item.percent}%` }}
                >
                  <div className="w-2 h-2 rounded-full bg-purple-600"></div>
                  <div className="absolute -bottom-4 -right-3 text-white filter drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] pointer-events-none transform -rotate-12 animate-pulse">
                    <MousePointer2 className="w-4.5 h-4.5 sm:w-5 sm:h-5 text-white fill-white stroke-slate-950 stroke-[1.5]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function YourSatSetPersonaMockup() {
  const { lang } = useLanguage();
  const [activeScenario, setActiveScenario] = useState<"asmara" | "curhat" | "solusi" | "klarifikasi">("asmara");
  const [activeMessage, setActiveMessage] = useState(2);

  const scenarioData =
    lang === "en"
      ? {
          asmara: {
            title: "Romance",
            emoji: "💕",
            badge: "Empathy & Warm 💕",
            messages: [
              {
                sender: "user" as const,
                text: "Hey... yesterday they left me on read out of nowhere... 🥺 I'm too shy to text first again, yet I've been overthinking it all night 🙈",
              },
              {
                sender: "bot" as const,
                name: "YourSatSet",
                text: "Sending a big virtual hug first 🤗💕 It's totally natural to overthink, just try not to jump to the worst conclusions yet 🥺 They might just be overwhelmed or low on social battery 🔋\n\nWant me to help draft a casual, warm message that doesn't feel clingy but invites a quick reply? 🐾✨",
              },
              {
                sender: "user" as const,
                text: "Yes please.. help me craft it! Thank you so much YourSatSet 💖",
              },
            ],
          },
          curhat: {
            title: "Work",
            emoji: "💼",
            badge: "Support & Clarity ☕",
            messages: [
              {
                sender: "user" as const,
                text: "Tasks keep piling up from morning to night, deadlines are super tight and my head feels ready to explode... How do I even start? 🤯",
              },
              {
                sender: "bot" as const,
                name: "YourSatSet",
                text: "It's completely normal to feel overwhelmed when everything looks urgent. The secret isn't doing it all at once—pick 1 first \"Domino Task\" with the highest impact ☕💼\n\nWant me to group your priorities into 3 sat-set steps right now?",
              },
              {
                sender: "user" as const,
                text: "Yes, help me organize them so I stop panicking and stay calm 🙏",
              },
            ],
          },
          solusi: {
            title: "Ideas",
            emoji: "💡",
            badge: "Creative & Strategy ✨",
            messages: [
              {
                sender: "user" as const,
                text: "I want to make promo content for my product, but I'm out of ideas and short on time. Any sat-set solution? 💡",
              },
              {
                sender: "bot" as const,
                name: "YourSatSet",
                text: "Gotcha! Use the \"1 Idea -> 5 Assets\" formula:\n🎬 1 Short Video Script: 3s hook + problem fix\n📸 4-Slide Visual Carousel: Education + testimonial proof\n📢 Sat-Set Promo Copy: Ready for WA Status / DM broadcast\n\nNo more starting from scratch daily—just add context and go sat-set! ✨",
              },
              {
                sender: "user" as const,
                text: "Awesome formula! Running this right away today 🔥",
              },
            ],
          },
          klarifikasi: {
            title: "Action",
            emoji: "🚀",
            badge: "Deep Work Sprint 🔥",
            messages: [
              {
                sender: "user" as const,
                text: "Getting distracted by social media way too easily while working on important stuff. I need a 30-minute focus challenge! 🚀",
              },
              {
                sender: "bot" as const,
                name: "YourSatSet",
                text: "Challenge accepted! Deep Work mode ON:\n🎯 Focus on 1 Thing: Pick just 1 task file to finish\n🔕 Phone Away: Place your phone 2 meters from your desk\n⏱️ 30-Minute Sprint: I'll keep time with you right here. Ready? Go! 🔥",
              },
              {
                sender: "user" as const,
                text: "Ready, phone is away! Starting the sprint now! 👊",
              },
            ],
          },
        }
      : {
          asmara: {
            title: "Asmara",
            emoji: "💕",
            badge: "Empathy & Warm 💕",
            messages: [
              {
                sender: "user" as const,
                text: "Kak... kemarin dia tiba-tiba cuma read doang chatku... 🥺 Aku gengsi mau mulai chat duluan, tapi kepikiran terus dari semalam 🙈",
              },
              {
                sender: "bot" as const,
                name: "YourSatSet",
                text: "Aaww peluk jauhh dulu sinii 🤗💕 Wajar banget ngerasa kepikiran, tapi jangan langsung overthinking yang buruk-buruk dulu yaa 🥺 Bisa jadi dia emang lagi riweuh atau baterai energinya lagi habis 🔋\n\nMau aku bantu racik chat santai & manis biar gak kelihatan ngejar tapi bikin dia gercep bales? 🐾✨",
              },
              {
                sender: "user" as const,
                text: "Mau banget kak.. tolong bantu racik ya! Makasih banyak YourSatSet 💖",
              },
            ],
          },
          curhat: {
            title: "Kerja",
            emoji: "💼",
            badge: "Support & Clarity ☕",
            messages: [
              {
                sender: "user" as const,
                text: "Kerjaan menumpuk dari pagi sampai malam, deadline mepet semua dan kepala rasanya mau pecah... Gimana cara mulai beresinnya ya? 🤯",
              },
              {
                sender: "bot" as const,
                name: "YourSatSet",
                text: "Wajar banget kalau ngerasa overwhelmed saat semua hal terasa mendesak. Kuncinya bukan ngerjain semuanya sekaligus, tapi pilih 1 \"Domino Task\" pertama yang paling berdampak ☕💼\n\nMau aku bantu kelompokkan prioritas tugasmu jadi 3 langkah sat-set sekarang?",
              },
              {
                sender: "user" as const,
                text: "Bantu kelompokkan ya, biar gak panik dan kepala bisa adem lagi 🙏",
              },
            ],
          },
          solusi: {
            title: "Solusi",
            emoji: "💡",
            badge: "Creative & Strategy ✨",
            messages: [
              {
                sender: "user" as const,
                text: "Aku pengen bikin konten promosi produk tapi bingung ide & gak punya banyak waktu luang. Ada solusi sat-set? 💡",
              },
              {
                sender: "bot" as const,
                name: "YourSatSet",
                text: "Beres! Pakai formula \"1 Ide Jadi 5 Aset\":\n🎬 1 Naskah Video Singkat: Hook 3 detik + solusi masalah\n📸 Carousel Visual 4 Slide: Edukasi + bukti testimoni\n📢 Copy Promo Sat-Set: Siap kirim ke status WA / DM broadcast\n\nGak perlu mikir dari nol tiap hari, tinggal isi konteks lalu sat-set! ✨",
              },
              {
                sender: "user" as const,
                text: "Mantap banget formulanya! Langsung jalanin hari ini 🔥",
              },
            ],
          },
          klarifikasi: {
            title: "Aksi",
            emoji: "🚀",
            badge: "Deep Work Sprint 🔥",
            messages: [
              {
                sender: "user" as const,
                text: "Lagi gampang kedistrak sosmed pas mau ngerjain tugas penting. Butuh tantangan fokus 30 menit! 🚀",
              },
              {
                sender: "bot" as const,
                name: "YourSatSet",
                text: "Tantangan diterima! Aktifkan mode Deep Work:\n🎯 Fokus 1 Hal: Pilih 1 file tugas yang mau diselesaikan\n🔕 Jauhkan HP: Letakkan HP 2 meter dari meja kerja\n⏱️ Sprint 30 Menit: Aku temenin hitung mundur dari sini. Siap? Mulai! 🔥",
              },
              {
                sender: "user" as const,
                text: "Siap, HP udah disingkirin! Mulai sprint sekarang! 👊",
              },
            ],
          },
        };

  const current = scenarioData[activeScenario];

  return (
    <div className="w-full relative z-30 mb-6 mt-3">
      <div className="relative rounded-2xl bg-slate-950/90 border border-pink-500/30 p-4 sm:p-5 shadow-2xl backdrop-blur-sm overflow-hidden ring-1 ring-pink-500/10">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-pink-950/20 z-0 pointer-events-none"></div>
        
        {/* Header Persona UI & Skenario Switcher */}
        <div className="p-3 bg-slate-900/90 backdrop-blur-md border border-pink-500/20 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 z-10 relative mb-4">
           <div className="flex items-center gap-2.5">
             <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 via-rose-400 to-emerald-400 flex items-center justify-center text-slate-950 font-bold text-base shadow-[0_0_12px_rgba(244,114,182,0.3)] shrink-0 transform -rotate-3 border border-white/20 no-invert">
               <span>😉</span>
             </div>
             <div>
               <h4 className="text-xs sm:text-sm font-bold text-slate-100 flex items-center gap-1.5 font-display">
                 YourSatSet <span className="w-1.5 h-1.5 rounded-full bg-pink-400 animate-pulse"></span>
               </h4>
               <p className="text-[10px] text-pink-300 font-mono">{withEmoji(current.badge)}</p>
             </div>
           </div>

           {/* Skenario Switcher Buttons */}
           <div className="flex flex-wrap items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800">
             {(Object.keys(scenarioData) as Array<keyof typeof scenarioData>).map((key) => {
               const item = scenarioData[key];
               const isActive = activeScenario === key;
               return (
                 <button
                   key={key}
                   type="button"
                   onClick={() => {
                     setActiveScenario(key);
                     setActiveMessage(2);
                   }}
                   className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-mono font-bold transition-all cursor-pointer flex items-center gap-1 ${
                     isActive 
                       ? "bg-pink-500 text-slate-950 shadow-md scale-[1.02]" 
                       : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                   }`}
                 >
                   <span className="no-invert">{item.emoji}</span>
                   <span>{item.title}</span>
                 </button>
               );
             })}
           </div>
        </div>

        {/* Chat Messages */}
        <div className="flex flex-col gap-3 relative z-10 py-1">
          {current.messages.map((msg, idx) => (
            <motion.div
              key={`${activeScenario}-${idx}`}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ 
                opacity: activeMessage >= idx ? 1 : 0, 
                y: activeMessage >= idx ? 0 : 12,
                scale: activeMessage >= idx ? 1 : 0.98 
              }}
              transition={{ duration: 0.3 }}
              className={`flex w-full ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'bot' ? (
                <div className="flex gap-2.5 max-w-[94%] sm:max-w-[90%] items-start">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-tr from-pink-500 via-rose-400 to-emerald-400 text-slate-950 font-bold flex items-center justify-center shadow-md text-xs sm:text-sm shrink-0 mt-0.5 transform -rotate-3 border border-white/20 no-invert">
                    <span>😉</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="p-3 sm:p-4 rounded-2xl rounded-tl-none bg-slate-900/95 border border-pink-500/30 text-slate-100 font-normal text-xs sm:text-sm shadow-lg leading-relaxed whitespace-pre-line">
                      {withEmoji(msg.text)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3 sm:p-3.5 rounded-2xl rounded-tr-none bg-gradient-to-r from-emerald-600/30 to-teal-600/30 border border-emerald-500/40 text-emerald-100 font-medium text-xs sm:text-sm shadow-md max-w-[85%] leading-relaxed">
                  {withEmoji(msg.text)}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

const HERO_PERSONAS = [
  {
    id: 'default',
    name: 'HeartSync™',
    shortRole: 'Curhat Pasangan',
    icon: '💖',
    color: 'pink',
    boxBgDark: 'bg-slate-900/95 border-pink-500/40 shadow-pink-950/40',
    boxBgLight: 'bg-gradient-to-b from-pink-50/95 via-rose-50/90 to-pink-50/95 border-pink-300 shadow-pink-200/60',
    headerBgDark: 'bg-pink-500/15 border-pink-500/30 text-pink-300',
    headerBgLight: 'bg-pink-100 border-pink-300 text-pink-700',
    dotClass: 'bg-pink-400',
    ringColor: 'ring-pink-400',
    inputBgDark: 'bg-slate-950/90 border-slate-800 text-slate-100',
    inputBgLight: 'bg-white/95 border-pink-200 text-slate-900',
    placeholderDark: 'placeholder-pink-400/80',
    placeholderLight: 'placeholder-pink-600/80',
    inputFocus: 'focus:border-pink-400 focus:ring-pink-500/30',
    buttonGrad: 'bg-gradient-to-tr from-pink-500 to-rose-400 hover:from-pink-400 hover:to-rose-300 shadow-pink-500/20 text-white',
    activePill: 'bg-pink-950 text-pink-300 font-bold',
    chipHoverDark: 'hover:text-pink-300 hover:border-pink-500/40',
    chipHoverLight: 'hover:text-pink-800 hover:border-pink-300',
    chipBgDark: 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700',
    chipBgLight: 'bg-pink-100/70 hover:bg-pink-200/80 text-pink-800 border-pink-200 hover:border-pink-300',
    placeholder: 'Curhat masalah pasangan, cinta, patah hati, atau komunikasi yang buntu...'
  },
  {
    id: 'grounded',
    name: 'MindfulCalm™',
    shortRole: 'Pereda Stres & Burnout',
    icon: '🌿',
    color: 'emerald',
    boxBgDark: 'bg-slate-900/95 border-emerald-500/40 shadow-emerald-950/40',
    boxBgLight: 'bg-gradient-to-b from-emerald-50/95 via-teal-50/90 to-emerald-50/95 border-emerald-300 shadow-emerald-200/60',
    headerBgDark: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300',
    headerBgLight: 'bg-emerald-100 border-emerald-300 text-emerald-800',
    dotClass: 'bg-emerald-400',
    ringColor: 'ring-emerald-400',
    inputBgDark: 'bg-slate-950/90 border-slate-800 text-slate-100',
    inputBgLight: 'bg-white/95 border-emerald-200 text-slate-900',
    placeholderDark: 'placeholder-emerald-400/80',
    placeholderLight: 'placeholder-emerald-700/80',
    inputFocus: 'focus:border-emerald-400 focus:ring-emerald-500/30',
    buttonGrad: 'bg-gradient-to-tr from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 shadow-emerald-500/20 text-slate-950',
    activePill: 'bg-emerald-950 text-emerald-300 font-bold',
    chipHoverDark: 'hover:text-emerald-300 hover:border-emerald-500/40',
    chipHoverLight: 'hover:text-emerald-800 hover:border-emerald-300',
    chipBgDark: 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700',
    chipBgLight: 'bg-emerald-100/70 hover:bg-emerald-200/80 text-emerald-800 border-emerald-200 hover:border-emerald-300',
    placeholder: 'Lagi lelah hidup, overthinking, atau burnout kerja? Tumpahkan di sini...'
  },
  {
    id: 'hope',
    name: 'SocialHarmony™',
    shortRole: 'Keluarga & Teman',
    icon: '☀️',
    color: 'amber',
    boxBgDark: 'bg-slate-900/95 border-amber-500/40 shadow-amber-950/40',
    boxBgLight: 'bg-gradient-to-b from-amber-50/95 via-yellow-50/90 to-amber-50/95 border-amber-300 shadow-amber-200/60',
    headerBgDark: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
    headerBgLight: 'bg-amber-100 border-amber-300 text-amber-800',
    dotClass: 'bg-amber-400',
    ringColor: 'ring-amber-400',
    inputBgDark: 'bg-slate-950/90 border-slate-800 text-slate-100',
    inputBgLight: 'bg-white/95 border-amber-200 text-slate-900',
    placeholderDark: 'placeholder-amber-400/80',
    placeholderLight: 'placeholder-amber-700/80',
    inputFocus: 'focus:border-amber-400 focus:ring-amber-500/30',
    buttonGrad: 'bg-gradient-to-tr from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 shadow-amber-500/20 text-slate-950',
    activePill: 'bg-amber-950 text-amber-300 font-bold',
    chipHoverDark: 'hover:text-amber-300 hover:border-amber-500/40',
    chipHoverLight: 'hover:text-amber-800 hover:border-amber-300',
    chipBgDark: 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700',
    chipBgLight: 'bg-amber-100/70 hover:bg-amber-200/80 text-amber-800 border-amber-200 hover:border-amber-300',
    placeholder: 'Ceritakan masalah keluarga, mertua, rekan kerja, atau teman toksik...'
  },
  {
    id: 'logic',
    name: 'CozyWorkspace™',
    shortRole: 'Bisnis & Strategi',
    icon: '🧠',
    color: 'sky',
    boxBgDark: 'bg-slate-900/95 border-sky-500/40 shadow-sky-950/40',
    boxBgLight: 'bg-gradient-to-b from-sky-50/95 via-blue-50/90 to-sky-50/95 border-sky-300 shadow-sky-200/60',
    headerBgDark: 'bg-sky-500/15 border-sky-500/30 text-sky-300',
    headerBgLight: 'bg-sky-100 border-sky-300 text-sky-800',
    dotClass: 'bg-sky-400',
    ringColor: 'ring-sky-400',
    inputBgDark: 'bg-slate-950/90 border-slate-800 text-slate-100',
    inputBgLight: 'bg-white/95 border-sky-200 text-slate-900',
    placeholderDark: 'placeholder-sky-400/80',
    placeholderLight: 'placeholder-sky-700/80',
    inputFocus: 'focus:border-sky-400 focus:ring-sky-500/30',
    buttonGrad: 'bg-gradient-to-tr from-sky-500 to-cyan-400 hover:from-sky-400 hover:to-cyan-300 shadow-sky-500/20 text-slate-950',
    activePill: 'bg-sky-950 text-sky-300 font-bold',
    chipHoverDark: 'hover:text-sky-300 hover:border-sky-500/40',
    chipHoverLight: 'hover:text-sky-800 hover:border-sky-300',
    chipBgDark: 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700',
    chipBgLight: 'bg-sky-100/70 hover:bg-sky-200/80 text-sky-800 border-sky-200 hover:border-sky-300',
    placeholder: 'Konsultasikan strategi bisnis UMKM, omset sepi, copy iklan, atau harga produk...'
  },
  {
    id: 'tough_love',
    name: 'SHAPPP!™',
    shortRole: 'Teman Blak-blakan',
    icon: '🔥',
    color: 'red',
    boxBgDark: 'bg-slate-900/95 border-red-500/40 shadow-red-950/40',
    boxBgLight: 'bg-gradient-to-b from-red-50/95 via-red-50/90 to-red-50/95 border-red-300 shadow-red-200/60',
    headerBgDark: 'bg-red-500/15 border-red-500/30 text-red-300',
    headerBgLight: 'bg-red-100 border-red-300 text-red-800',
    dotClass: 'bg-red-500',
    ringColor: 'ring-red-500',
    inputBgDark: 'bg-slate-950/90 border-slate-800 text-slate-100',
    inputBgLight: 'bg-white/95 border-red-200 text-slate-900',
    placeholderDark: 'placeholder-red-400/80',
    placeholderLight: 'placeholder-red-700/80',
    inputFocus: 'focus:border-red-400 focus:ring-red-500/30',
    buttonGrad: 'bg-gradient-to-tr from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 shadow-red-500/20 text-white',
    activePill: 'bg-red-950 text-red-300 font-bold',
    chipHoverDark: 'hover:text-red-300 hover:border-red-500/40',
    chipHoverLight: 'hover:text-red-800 hover:border-red-300',
    chipBgDark: 'bg-slate-950/60 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700',
    chipBgLight: 'bg-red-100/70 hover:bg-red-200/80 text-red-800 border-red-200 hover:border-red-300',
    placeholder: 'Lagi ngerasa stuck atau mau nyerah? Tumpahin masalah lo di sini...'
  }
];

const FREE9_USED_KEY = "satsetify_free9_used";
const FREE9_EXPIRES_AT_KEY = "satsetify_free9_expires_at";
const FREE9_TX_ID = "SSTF-FREE-9M";
const FREE9_DURATION_SECONDS = 9 * 60; // 540 detik
const TRIAL_REMAINING_PREFIX = "satsetify_trial_remaining_";

const isPausableTrialMethod = (method?: string, id?: string) =>
  method === "FREE_TRIAL_9M" ||
  id === FREE9_TX_ID ||
  method === "EMAIL_TRIAL" ||
  method === "INSTAGRAM_TRIAL" ||
  method === "TRIAL_ACCOUNT" ||
  method === "SUPPORT_TRIAL";

const getDefaultTrialDuration = (method?: string) => {
  if (method === "FREE_TRIAL_9M") return FREE9_DURATION_SECONDS;
  if (method === "TRIAL_ACCOUNT") return 3600;
  if (method === "SUPPORT_TRIAL") return 1500;
  if (method === "INSTAGRAM_TRIAL" || method === "EMAIL_TRIAL") return 900;
  return 0;
};

export default function App() {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const faqItems = getFaqItems(lang);
  const [isIntroLoading, setIsIntroLoading] = useState(true);
  const pwa = usePWAInstall();
  const [isPwaModalOpen, setIsPwaModalOpen] = useState(false);
  const hasTriggeredPwaPromptRef = useRef(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    let resolved: 'dark' | 'light' = "light";
    if (typeof window !== "undefined") {
      try {
        const savedTx = localStorage.getItem("satsetify_purchased_tx");
        if (savedTx) {
          const parsed = JSON.parse(savedTx);
          const storedFree9Rem = localStorage.getItem(TRIAL_REMAINING_PREFIX + FREE9_TX_ID);
          const isFree9Expired =
            (parsed?.paymentMethod === "FREE_TRIAL_9M" || parsed?.id === FREE9_TX_ID) &&
            (localStorage.getItem("satsetify_expired_" + FREE9_TX_ID) === "true" ||
              (storedFree9Rem !== null && Number(storedFree9Rem) <= 0));
          if (!isFree9Expired) {
            const savedPortal = localStorage.getItem("satset_portal_theme");
            resolved = savedPortal === "light" ? "light" : "dark";
          } else {
            const savedLanding = localStorage.getItem("satset_landing_theme");
            resolved = savedLanding === "dark" ? "dark" : "light";
          }
        } else {
          const savedLanding = localStorage.getItem("satset_landing_theme");
          resolved = savedLanding === "dark" ? "dark" : "light";
        }
      } catch (e) {}
      document.documentElement.classList.toggle('theme-light', resolved === 'light');
    }
    return resolved;
  });

  // Sync document class with active theme
  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('theme-light');
    } else {
      document.documentElement.classList.remove('theme-light');
    }
  }, [theme]);

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isInstagramPromoOpen, setIsInstagramPromoOpen] = useState(false);
  const [isEmailPromoOpen, setIsEmailPromoOpen] = useState(false);
  const [isEmailPromoAfterFree9, setIsEmailPromoAfterFree9] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [heroChatInput, setHeroChatInput] = useState("");
  const [selectedHeroPersonaId, setSelectedHeroPersonaId] = useState<string>('default');

  const localizedHeroPersonas = HERO_PERSONAS.map((p) => {
    if (lang !== "en") return p;
    const mapEn: Record<string, { shortRole: string; placeholder: string }> = {
      default: {
        shortRole: "Partner & Love Chat",
        placeholder: "Share relationship struggles, heartbreak, or communication blocks...",
      },
      grounded: {
        shortRole: "Stress & Burnout Relief",
        placeholder: "Feeling exhausted, overthinking, or burned out? Pour it out here...",
      },
      hope: {
        shortRole: "Family & Friends",
        placeholder: "Share family tension, in-law dynamics, coworkers, or toxic friendships...",
      },
      logic: {
        shortRole: "Business & Strategy",
        placeholder: "Discuss SME growth strategy, slow sales, ad copy, or product pricing...",
      },
      tough_love: {
        shortRole: "Brutally Honest Buddy",
        placeholder: "Feeling stuck or ready to quit? Drop your problem right here...",
      },
    };
    return { ...p, ...(mapEn[p.id] || {}) };
  });

  const activeHeroPersona = localizedHeroPersonas.find(p => p.id === selectedHeroPersonaId) || localizedHeroPersonas[0];

  const getHeroPersonaGlassBg = (personaId: string, isDark: boolean) => {
    if (isDark) {
      switch (personaId) {
        case 'logic': return 'bg-sky-950/45 hover:bg-sky-950/60 border-sky-500/40 shadow-sky-950/20';
        case 'hope': return 'bg-amber-950/45 hover:bg-amber-950/60 border-amber-500/40 shadow-amber-950/20';
        case 'grounded': return 'bg-emerald-950/45 hover:bg-emerald-950/60 border-emerald-500/40 shadow-emerald-950/20';
        case 'tough_love': return 'bg-red-950/45 hover:bg-red-950/60 border-red-500/40 shadow-red-950/20';
        default: return 'bg-pink-950/45 hover:bg-pink-950/60 border-pink-500/40 shadow-pink-950/20';
      }
    } else {
      switch (personaId) {
        case 'logic': return 'bg-sky-100/80 hover:bg-sky-100/95 border-sky-300/60 shadow-xl no-invert text-slate-900';
        case 'hope': return 'bg-amber-100/80 hover:bg-amber-100/95 border-amber-300/60 shadow-xl no-invert text-slate-900';
        case 'grounded': return 'bg-emerald-100/80 hover:bg-emerald-100/95 border-emerald-300/60 shadow-xl no-invert text-slate-900';
        case 'tough_love': return 'bg-red-100/80 hover:bg-red-100/95 border-red-300/60 shadow-xl no-invert text-slate-900';
        default: return 'bg-pink-100/80 hover:bg-pink-100/95 border-pink-300/60 shadow-xl no-invert text-slate-900';
      }
    }
  };

  const applyPortalDefaultTheme = () => {
    let portalTheme: 'dark' | 'light' = 'dark';
    try {
      if (localStorage.getItem("satset_portal_theme") === "light") {
        portalTheme = "light";
      }
    } catch (e) {}
    setTheme(portalTheme);
  };

  const applyLandingDefaultTheme = () => {
    let landingTheme: 'dark' | 'light' = 'light';
    try {
      if (localStorage.getItem("satset_landing_theme") === "dark") {
        landingTheme = "dark";
      }
    } catch (e) {}
    setTheme(landingTheme);
  };

  const handleOpenFreeTrial9Min = () => {
    try {
      const storedRemainingRaw = localStorage.getItem(TRIAL_REMAINING_PREFIX + FREE9_TX_ID);
      const isMarkedExpired = localStorage.getItem("satsetify_expired_" + FREE9_TX_ID) === "true";
      const isAlreadyUsed = localStorage.getItem(FREE9_USED_KEY) === "true";

      if (isMarkedExpired || (storedRemainingRaw !== null && Number(storedRemainingRaw) <= 0)) {
        localStorage.setItem(FREE9_USED_KEY, "true");
        localStorage.setItem(TRIAL_REMAINING_PREFIX + FREE9_TX_ID, "0");
        localStorage.setItem("satsetify_expired_" + FREE9_TX_ID, "true");
        setIsEmailPromoAfterFree9(true);
        setIsEmailPromoOpen(true);
        return;
      }

      if (storedRemainingRaw !== null) {
        const remainingSec = Math.max(1, Math.floor(Number(storedRemainingRaw)));
        const resumedTx: TransactionInfo = {
          id: FREE9_TX_ID,
          name: "Sobat SatSet",
          email: "guest9m@satsetify.id",
          paymentMethod: "FREE_TRIAL_9M",
          amount: 0,
          status: "PAID",
          durationSeconds: remainingSec,
          isSingleUse: true,
          createdAt: new Date().toISOString(),
        };
        localStorage.removeItem("satsetify_expired_" + FREE9_TX_ID);
        localStorage.setItem("satsetify_purchased_tx", JSON.stringify(resumedTx));
        setIsEmailPromoAfterFree9(false);
        applyPortalDefaultTheme();
        setTransaction(resumedTx);
        setIsIntroLoading(false);
        return;
      }

      // Migrate legacy wall-clock anchor if present from previous sessions
      const existingExpiresAt = localStorage.getItem(FREE9_EXPIRES_AT_KEY);
      if (existingExpiresAt) {
        const expiresMs = new Date(existingExpiresAt).getTime();
        localStorage.removeItem(FREE9_EXPIRES_AT_KEY);
        if (!isNaN(expiresMs) && expiresMs > Date.now()) {
          const remainingSec = Math.max(1, Math.floor((expiresMs - Date.now()) / 1000));
          localStorage.setItem(TRIAL_REMAINING_PREFIX + FREE9_TX_ID, String(remainingSec));
          const resumedTx: TransactionInfo = {
            id: FREE9_TX_ID,
            name: "Sobat SatSet",
            email: "guest9m@satsetify.id",
            paymentMethod: "FREE_TRIAL_9M",
            amount: 0,
            status: "PAID",
            durationSeconds: remainingSec,
            isSingleUse: true,
            createdAt: new Date().toISOString(),
          };
          localStorage.setItem("satsetify_purchased_tx", JSON.stringify(resumedTx));
          setIsEmailPromoAfterFree9(false);
          applyPortalDefaultTheme();
          setTransaction(resumedTx);
          setIsIntroLoading(false);
          return;
        } else {
          localStorage.setItem(FREE9_USED_KEY, "true");
          localStorage.setItem(TRIAL_REMAINING_PREFIX + FREE9_TX_ID, "0");
          localStorage.setItem("satsetify_expired_" + FREE9_TX_ID, "true");
          setIsEmailPromoAfterFree9(true);
          setIsEmailPromoOpen(true);
          return;
        }
      }

      if (isAlreadyUsed) {
        setIsEmailPromoAfterFree9(true);
        setIsEmailPromoOpen(true);
        return;
      }

      const now = new Date();
      localStorage.setItem(FREE9_USED_KEY, "true");
      localStorage.setItem(TRIAL_REMAINING_PREFIX + FREE9_TX_ID, String(FREE9_DURATION_SECONDS));
      localStorage.removeItem("satsetify_expired_" + FREE9_TX_ID);

      const free9Tx: TransactionInfo = {
        id: FREE9_TX_ID,
        name: "Sobat SatSet",
        email: "guest9m@satsetify.id",
        paymentMethod: "FREE_TRIAL_9M",
        amount: 0,
        status: "PAID",
        durationSeconds: FREE9_DURATION_SECONDS,
        isSingleUse: true,
        createdAt: now.toISOString(),
      };

      localStorage.setItem("satsetify_purchased_tx", JSON.stringify(free9Tx));
      setIsEmailPromoAfterFree9(false);
      applyPortalDefaultTheme();
      setTransaction(free9Tx);
      setIsIntroLoading(false);
    } catch (e) {
      setIsEmailPromoAfterFree9(false);
      setIsEmailPromoOpen(true);
    }
  };

  const handleHeroChatSubmit = (e?: React.FormEvent, presetText?: string) => {
    if (e) e.preventDefault();
    const textToSave = presetText || heroChatInput;
    if (textToSave && textToSave.trim()) {
      try {
        localStorage.setItem("satset_pending_hero_prompt", textToSave.trim());
        localStorage.setItem("satset_pending_hero_persona", selectedHeroPersonaId);
      } catch (err) {}
    }
    handleOpenFreeTrial9Min();
  };
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isNotAvailableOpen, setIsNotAvailableOpen] = useState(false);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState(false);
  const [isGatewayModalOpen, setIsGatewayModalOpen] = useState(false);
  const [transaction, setTransaction] = useState<TransactionInfo | null>(null);
  const [currentAccountName, setCurrentAccountName] = useState<string>(() => {
    return localStorage.getItem("satset_custom_user_name") || "Sobat";
  });

  useEffect(() => {
    if (
      isIntroLoading ||
      transaction ||
      !pwa.isInstallable ||
      pwa.isInstalled ||
      pwa.isPermanentlyDismissed ||
      hasTriggeredPwaPromptRef.current ||
      isEmailPromoOpen ||
      isEmailPromoAfterFree9 ||
      isLoginOpen ||
      isCheckoutOpen ||
      isInstagramPromoOpen ||
      isSupportModalOpen
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      if (hasTriggeredPwaPromptRef.current) return;
      hasTriggeredPwaPromptRef.current = true;
      setIsPwaModalOpen(true);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [
    isIntroLoading,
    transaction,
    pwa.isInstallable,
    pwa.isInstalled,
    pwa.isPermanentlyDismissed,
    isEmailPromoOpen,
    isEmailPromoAfterFree9,
    isLoginOpen,
    isCheckoutOpen,
    isInstagramPromoOpen,
    isSupportModalOpen,
  ]);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    try {
      if (transaction) {
        localStorage.setItem("satset_portal_theme", newTheme);
      } else {
        localStorage.setItem("satset_landing_theme", newTheme);
      }
    } catch (e) {}
    if (newTheme === 'light') {
      document.documentElement.classList.add('theme-light');
    } else {
      document.documentElement.classList.remove('theme-light');
    }
  };

  const exitFree9TrialToEmailModal = () => {
    try {
      localStorage.setItem(FREE9_USED_KEY, "true");
      localStorage.setItem(TRIAL_REMAINING_PREFIX + FREE9_TX_ID, "0");
      localStorage.setItem("satsetify_expired_" + FREE9_TX_ID, "true");
      localStorage.removeItem("satsetify_purchased_tx");
    } catch (e) {}
    setTransaction(null);
    setCountdown(null);
    setIsIntroLoading(false);
    applyLandingDefaultTheme();
    setIsEmailPromoAfterFree9(true);
    setIsEmailPromoOpen(true);
  };

  useEffect(() => {
    const saved = localStorage.getItem("satset_custom_user_name");
    if (saved) {
      setCurrentAccountName(saved);
    } else if (transaction?.name) {
      setCurrentAccountName(transaction.name);
    }
  }, [transaction]);

  const isAdmin = isAdminTransaction(transaction);

  // Real-Time Active User Presence Heartbeat
  useEffect(() => {
    let sessionId = "";
    try {
      sessionId = sessionStorage.getItem("sstf_presence_session_id") || "";
      if (!sessionId) {
        sessionId = "sstf_sess_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now().toString(36);
        sessionStorage.setItem("sstf_presence_session_id", sessionId);
      }
    } catch (e) {
      sessionId = "sstf_sess_" + Date.now();
    }

    const sendHeartbeat = () => {
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      let accountType = "GUEST";
      let userName = "Pengunjung Tamu";
      let userEmail = "-";
      let currentLocation = "Halaman Utama (Landing Page)";

      if (transaction) {
        userName = transaction.name || "User";
        userEmail = transaction.email || "-";
        currentLocation = "Portal SatSetify (Unlocked)";

        if (isAdminTransaction(transaction)) {
          accountType = "ADMIN";
          userEmail = "admin@satsetify.id";
        } else if (transaction.id?.startsWith("SSTF-VIP-")) {
          accountType = "VIP";
        } else if (transaction.id?.startsWith("SSTF-PRO-")) {
          accountType = "PRO";
        } else if (
          transaction.paymentMethod === "TRIAL_ACCOUNT" ||
          transaction.paymentMethod === "FREE_TRIAL" ||
          transaction.paymentMethod === "FREE_TRIAL_9M" ||
          transaction.paymentMethod === "EMAIL_TRIAL"
        ) {
          accountType = "TRIAL";
        } else {
          accountType = "PRO";
        }
      }

      const device = window.innerWidth < 768 ? "Mobile Device" : "Desktop Browser";

      fetch("/api/satsetify/presence/heartbeat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          userName,
          userEmail,
          accountType,
          currentLocation,
          device
        })
      }).catch(() => {});
    };

    sendHeartbeat();
    let interval: NodeJS.Timeout | null = null;
    const startInterval = () => {
      if (interval) clearInterval(interval);
      interval = setInterval(() => {
        if (typeof document !== "undefined" && document.visibilityState === "visible") {
          sendHeartbeat();
        }
      }, 25000);
    };

    startInterval();

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        sendHeartbeat();
        startInterval();
      } else if (interval) {
        clearInterval(interval);
        interval = null;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      if (interval) clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [transaction]);

  const [expandedFaq, setExpandedFaq] = useState<Record<number, boolean>>({});
  const [countdown, setCountdown] = useState<number | null>(null);
  const countdownRef = useRef<number | null>(null);

  useEffect(() => {
    countdownRef.current = countdown;
  }, [countdown]);

  const syncTrialRemaining = (tx: TransactionInfo, remainingSec: number, useBeacon = false) => {
    const clamped = Math.max(0, Math.floor(remainingSec));
    try {
      localStorage.setItem(TRIAL_REMAINING_PREFIX + tx.id, String(clamped));
      if (clamped <= 0) {
        localStorage.setItem("satsetify_expired_" + tx.id, "true");
      }
      const rawSaved = localStorage.getItem("satsetify_purchased_tx");
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        if (parsed && parsed.id === tx.id) {
          localStorage.setItem(
            "satsetify_purchased_tx",
            JSON.stringify({ ...parsed, durationSeconds: clamped, expiresAt: undefined })
          );
        }
      }
    } catch (e) {}

    if (tx.paymentMethod === "FREE_TRIAL_9M" || tx.id === FREE9_TX_ID) return;

    const payload = {
      code: tx.id,
      email: tx.email,
      remainingSeconds: clamped,
    };

    if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      try {
        navigator.sendBeacon(
          "/api/trial/sync",
          new Blob([JSON.stringify(payload)], { type: "application/json" })
        );
        return;
      } catch (e) {}
    }

    fetch("/api/trial/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => {});
  };
  const [showLandingBannerModal, setShowLandingBannerModal] = useState(false);
  const [selectedLandingQuote, setSelectedLandingQuote] = useState("");
  const [copiedQuoteIndex, setCopiedQuoteIndex] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isHeroScrolledPast, setIsHeroScrolledPast] = useState(false);
  const [isNearFooter, setIsNearFooter] = useState(false);
  const [isFloatingPersonaOpen, setIsFloatingPersonaOpen] = useState(false);
  const floatingPersonaPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      
      setIsScrolled(scrollY > 50);
      setIsHeroScrolledPast(scrollY > 340);
      setIsNearFooter(scrollY + windowHeight >= documentHeight - 160);
    };
    
    window.addEventListener("scroll", handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        floatingPersonaPickerRef.current && 
        !floatingPersonaPickerRef.current.contains(event.target as Node)
      ) {
        setIsFloatingPersonaOpen(false);
      }
    };
    if (isFloatingPersonaOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isFloatingPersonaOpen]);

  const landingQuotes = [
    {
      icon: "🌸",
      themeColor: "text-pink-300",
      text: "Komunikasi yang paling hangat lahir dari pikiran yang adem dan hati yang lapang, bukan dari keinginan memenangkan perdebatan.",
      tag: "YourSatSet • Relationship & Peace"
    },
    {
      icon: "💡",
      themeColor: "text-amber-300",
      text: "Produktivitas sejati bukan tentang mengerjakan banyak hal sekaligus, melainkan seberapa jernih kamu memilih hal yang paling berdampak.",
      tag: "YourSatSet • Clarity & Productivity"
    },
    {
      icon: "✨",
      themeColor: "text-emerald-300",
      text: "Pikiran yang tenang adalah ruang terbaik untuk melahirkan solusi besar. Istirahat sejenak bukanlah kekalahan, melainkan persiapan melangkah.",
      tag: "YourSatSet • Mindset & Calm"
    }
  ];

  const handleCopyQuoteText = (text: string, index: number) => {
    navigator.clipboard.writeText(`"${text}" — ur mind-tra set`);
    setCopiedQuoteIndex(index);
    setTimeout(() => setCopiedQuoteIndex(null), 2000);
  };

  const handleOpenBannerModal = (text: string) => {
    setSelectedLandingQuote(text);
    setShowLandingBannerModal(true);
  };

  // Local storage persistence for seamless sandbox demonstration
  useEffect(() => {
    // Check if user accesses /sstf-trial or ?trial=true or ?promo=trial
    const currentPath = window.location.pathname.toLowerCase();
    const urlParams = new URLSearchParams(window.location.search);
    const isTrialPath = currentPath.includes("sstf-trial") || urlParams.get("trial") === "sstf" || urlParams.get("route") === "sstf-trial";

    if (isTrialPath) {
      // If user ALREADY has a saved transaction, reuse it and clean the URL
      const savedTx = localStorage.getItem("satsetify_purchased_tx");
      if (savedTx) {
        try {
          const parsed = JSON.parse(savedTx);
          if (parsed && parsed.id) {
            setTransaction(parsed);
            window.history.replaceState({}, document.title, "/");
            return;
          }
        } catch (err) {}
      }

      // Auto generate TRIAL ACCOUNT SSTF code (60 minutes, single use)
      fetch("/api/promo/trial-generate?name=Trial%20Account%20User&email=trial@satsetify.ai.studio")
        .then((res) => {
          if (!res.ok || !res.headers.get("content-type")?.includes("application/json")) return null;
          return res.json();
        })
        .then((data) => {
          if (data && data.success && data.code) {
            // Clean URL so subsequent page reloads never regenerate a new code!
            window.history.replaceState({}, document.title, "/");
            // Auto login with generated code
            fetch("/api/checkout/login", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ code: data.code })
            })
              .then((r) => {
                if (!r.ok || !r.headers.get("content-type")?.includes("application/json")) return null;
                return r.json();
              })
              .then((loginData) => {
                if (loginData && loginData.success && loginData.transaction) {
                  const tx = { ...loginData.transaction, expiresAt: undefined };
                  const rem = tx.durationSeconds ?? 3600;
                  localStorage.setItem(TRIAL_REMAINING_PREFIX + tx.id, String(rem));
                  localStorage.removeItem("satsetify_expired_" + tx.id);
                  localStorage.setItem("satsetify_purchased_tx", JSON.stringify(tx));
                  applyPortalDefaultTheme();
                  setTransaction(tx);
                  setIsIntroLoading(false);
                }
              })
              .catch(() => {});
          }
        })
        .catch(() => {});
      return;
    }

    const urlCode = urlParams.get("code");
    const urlEmail = urlParams.get("email");

    if (urlCode || urlEmail) {
      window.history.replaceState({}, document.title, "/");
      fetch("/api/checkout/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: urlCode || undefined, email: urlEmail || undefined })
      })
        .then((r) => {
          if (!r.ok || !r.headers.get("content-type")?.includes("application/json")) return null;
          return r.json();
        })
        .then((loginData) => {
          if (loginData && loginData.success && loginData.transaction) {
            handlePaymentSuccess(loginData.transaction);
          }
        })
        .catch(() => {});
      return;
    }

    const savedTx = localStorage.getItem("satsetify_purchased_tx");
    if (savedTx) {
      try {
        const parsedTx: TransactionInfo = JSON.parse(savedTx);
        if (isPausableTrialMethod(parsedTx.paymentMethod, parsedTx.id)) {
          const isFree9 = parsedTx.paymentMethod === "FREE_TRIAL_9M" || parsedTx.id === FREE9_TX_ID;
          const storedRemRaw = localStorage.getItem(TRIAL_REMAINING_PREFIX + parsedTx.id);
          const isMarkedExpired = localStorage.getItem("satsetify_expired_" + parsedTx.id) === "true";

          let resolvedRemaining: number;
          if (isMarkedExpired) {
            resolvedRemaining = 0;
          } else if (storedRemRaw !== null && !Number.isNaN(Number(storedRemRaw))) {
            resolvedRemaining = Math.max(0, Math.floor(Number(storedRemRaw)));
          } else if (typeof parsedTx.durationSeconds === "number") {
            resolvedRemaining = Math.max(0, Math.floor(parsedTx.durationSeconds));
          } else {
            resolvedRemaining = getDefaultTrialDuration(parsedTx.paymentMethod);
          }

          if (resolvedRemaining <= 0 && isFree9) {
            exitFree9TrialToEmailModal();
            return;
          }

          const restoredTx: TransactionInfo = {
            ...parsedTx,
            id: isFree9 ? FREE9_TX_ID : parsedTx.id,
            paymentMethod: isFree9 ? "FREE_TRIAL_9M" : parsedTx.paymentMethod,
            durationSeconds: resolvedRemaining,
            expiresAt: undefined,
          };
          localStorage.setItem(TRIAL_REMAINING_PREFIX + restoredTx.id, String(resolvedRemaining));
          localStorage.setItem("satsetify_purchased_tx", JSON.stringify(restoredTx));
          applyPortalDefaultTheme();
          setTransaction(restoredTx);
          setIsIntroLoading(false);
          return;
        }

        applyPortalDefaultTheme();
        setTransaction(parsedTx);
        setIsIntroLoading(false);
      } catch (err) {
        localStorage.removeItem("satsetify_purchased_tx");
      }
    }
  }, []);

  useEffect(() => {
    if (transaction) {
      // 1. Permanent Access Tiers (Admin, VIP, PRO)
      if (
        isAdminTransaction(transaction) ||
        transaction.paymentMethod === "INTERNAL_ADMIN" ||
        transaction.id.startsWith("SSTF-VIP-") ||
        transaction.id.startsWith("SSTF-PRO-")
      ) {
        setCountdown(null); // Unlimited permanent access
        return;
      }

      // 2. Pausable Trial Tiers (active time only; pauses on reload, browser close, or returning to home)
      if (isPausableTrialMethod(transaction.paymentMethod, transaction.id)) {
        const isFree9 = transaction.paymentMethod === "FREE_TRIAL_9M" || transaction.id === FREE9_TX_ID;
        const isMarkedExpired = localStorage.getItem("satsetify_expired_" + transaction.id) === "true";
        const storedRemRaw = localStorage.getItem(TRIAL_REMAINING_PREFIX + transaction.id);

        if (isMarkedExpired || transaction.durationSeconds === 0) {
          localStorage.setItem(TRIAL_REMAINING_PREFIX + transaction.id, "0");
          localStorage.setItem("satsetify_expired_" + transaction.id, "true");
          if (isFree9) {
            exitFree9TrialToEmailModal();
            return;
          }
          setCountdown(0);
          return;
        }

        const defaultSec = getDefaultTrialDuration(transaction.paymentMethod);
        const txSec = typeof transaction.durationSeconds === "number" ? Math.floor(transaction.durationSeconds) : defaultSec;
        let resolvedRemaining = txSec;

        if (storedRemRaw !== null && !Number.isNaN(Number(storedRemRaw))) {
          const localSec = Math.max(0, Math.floor(Number(storedRemRaw)));
          resolvedRemaining = typeof transaction.durationSeconds === "number" ? Math.min(txSec, localSec) : localSec;
        }

        if (resolvedRemaining <= 0) {
          localStorage.setItem(TRIAL_REMAINING_PREFIX + transaction.id, "0");
          localStorage.setItem("satsetify_expired_" + transaction.id, "true");
          if (isFree9) {
            exitFree9TrialToEmailModal();
            return;
          }
          setCountdown(0);
          return;
        }

        localStorage.setItem(TRIAL_REMAINING_PREFIX + transaction.id, String(resolvedRemaining));
        setCountdown(resolvedRemaining);
        return;
      }

      // 3. Other Timed Tiers
      if (transaction.durationSeconds === 0 || (transaction.expiresAt && new Date(transaction.expiresAt).getTime() <= Date.now())) {
        localStorage.setItem("satsetify_expired_" + transaction.id, "true");
        setCountdown(0);
        return;
      }

      if (transaction.durationSeconds && transaction.durationSeconds > 0) {
        const totalSeconds = transaction.durationSeconds;
        const isAlreadyExpired = localStorage.getItem("satsetify_expired_" + transaction.id) === "true";
        if (isAlreadyExpired) {
          setCountdown(0);
          return;
        }
        const storageKey = "satsetify_expires_at_" + transaction.id;
        let authoritativeExpiresAt = transaction.expiresAt || localStorage.getItem(storageKey);
        if (!authoritativeExpiresAt) {
          authoritativeExpiresAt = new Date(Date.now() + totalSeconds * 1000).toISOString();
          localStorage.setItem(storageKey, authoritativeExpiresAt);
          const updatedTx = { ...transaction, expiresAt: authoritativeExpiresAt };
          localStorage.setItem("satsetify_purchased_tx", JSON.stringify(updatedTx));
        } else {
          localStorage.setItem(storageKey, authoritativeExpiresAt);
        }
        const remaining = Math.max(0, Math.floor((new Date(authoritativeExpiresAt).getTime() - Date.now()) / 1000));
        if (remaining <= 0) {
          localStorage.setItem("satsetify_expired_" + transaction.id, "true");
          setCountdown(0);
        } else {
          setCountdown(remaining);
        }
      } else {
        setCountdown(null);
      }
    } else {
      setCountdown(null);
    }
  }, [transaction]);

  const isCountdownActive = countdown !== null && countdown > 0;

  useEffect(() => {
    if (!transaction || countdown === null) return;

    if (countdown <= 0) {
      if (transaction.paymentMethod === "FREE_TRIAL_9M" || transaction.id === FREE9_TX_ID) {
        exitFree9TrialToEmailModal();
        return;
      }
      syncTrialRemaining(transaction, 0, false);
      return;
    }

    if (!isCountdownActive) return;

    const isPausable = isPausableTrialMethod(transaction.paymentMethod, transaction.id);
    let tickCount = 0;

    const timer = setInterval(() => {
      if (isPausable) {
        const next = Math.max(0, (countdownRef.current ?? 0) - 1);
        countdownRef.current = next;
        setCountdown(next);
        tickCount += 1;

        try {
          localStorage.setItem(TRIAL_REMAINING_PREFIX + transaction.id, String(next));
          const rawSaved = localStorage.getItem("satsetify_purchased_tx");
          if (rawSaved) {
            const parsed = JSON.parse(rawSaved);
            if (parsed && parsed.id === transaction.id) {
              localStorage.setItem(
                "satsetify_purchased_tx",
                JSON.stringify({ ...parsed, durationSeconds: next, expiresAt: undefined })
              );
            }
          }
        } catch (e) {}

        if (next <= 0) {
          clearInterval(timer);
          if (transaction.paymentMethod === "FREE_TRIAL_9M" || transaction.id === FREE9_TX_ID) {
            exitFree9TrialToEmailModal();
            return;
          }
          syncTrialRemaining(transaction, 0, false);
          return;
        }

        if (tickCount % 5 === 0) {
          syncTrialRemaining(transaction, next, false);
        }
      } else {
        const storageKey = "satsetify_expires_at_" + transaction.id;
        const storedExpiresAt = localStorage.getItem(storageKey) || transaction.expiresAt;
        if (storedExpiresAt) {
          const remaining = Math.max(0, Math.floor((new Date(storedExpiresAt).getTime() - Date.now()) / 1000));
          if (remaining <= 0) {
            clearInterval(timer);
            setCountdown(0);
            localStorage.setItem("satsetify_expired_" + transaction.id, "true");
          } else {
            setCountdown(remaining);
          }
        }
      }
    }, 1000);

    const handlePauseFlush = () => {
      if (isPausable && countdownRef.current !== null) {
        syncTrialRemaining(transaction, countdownRef.current, true);
      }
    };

    window.addEventListener("pagehide", handlePauseFlush);
    window.addEventListener("beforeunload", handlePauseFlush);

    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", handlePauseFlush);
      window.removeEventListener("beforeunload", handlePauseFlush);
    };
  }, [transaction, isCountdownActive]);

  const handlePaymentSuccess = (info: TransactionInfo) => {
    const finalInfo = { ...info };

    if (isPausableTrialMethod(finalInfo.paymentMethod, finalInfo.id)) {
      const isMarkedExpired = localStorage.getItem("satsetify_expired_" + finalInfo.id) === "true";
      const localRemRaw = localStorage.getItem(TRIAL_REMAINING_PREFIX + finalInfo.id);
      const defaultSec = getDefaultTrialDuration(finalInfo.paymentMethod);

      let resolvedRem: number;
      if (isMarkedExpired || finalInfo.durationSeconds === 0) {
        resolvedRem = 0;
        localStorage.setItem("satsetify_expired_" + finalInfo.id, "true");
      } else if (localRemRaw !== null && !Number.isNaN(Number(localRemRaw))) {
        const localSec = Math.max(0, Math.floor(Number(localRemRaw)));
        resolvedRem = typeof finalInfo.durationSeconds === "number"
          ? Math.min(Math.floor(finalInfo.durationSeconds), localSec)
          : localSec;
      } else {
        resolvedRem = typeof finalInfo.durationSeconds === "number"
          ? Math.max(0, Math.floor(finalInfo.durationSeconds))
          : defaultSec;
      }

      finalInfo.durationSeconds = resolvedRem;
      finalInfo.expiresAt = undefined;
      localStorage.setItem(TRIAL_REMAINING_PREFIX + finalInfo.id, String(resolvedRem));
      if (resolvedRem > 0) {
        localStorage.removeItem("satsetify_expired_" + finalInfo.id);
      }
    } else {
      if (!finalInfo.expiresAt) {
        localStorage.removeItem("satsetify_expires_at_" + finalInfo.id);
      } else {
        localStorage.setItem("satsetify_expires_at_" + finalInfo.id, finalInfo.expiresAt);
      }
      localStorage.removeItem("satsetify_expired_" + finalInfo.id);
    }

    localStorage.setItem("satsetify_purchased_tx", JSON.stringify(finalInfo));
    saveTransactionToDatabase(finalInfo, user?.uid);
    setIsEmailPromoAfterFree9(false);
    applyPortalDefaultTheme();
    setTransaction(finalInfo);
    setIsIntroLoading(false);
    setIsCheckoutOpen(false);
  };

  const handleLogout = () => {
    if (transaction && isPausableTrialMethod(transaction.paymentMethod, transaction.id)) {
      const currentRemaining = countdownRef.current ?? transaction.durationSeconds ?? 0;
      syncTrialRemaining(transaction, currentRemaining, false);
    } else if (transaction?.id) {
      localStorage.removeItem("satsetify_expires_at_" + transaction.id);
      localStorage.removeItem("satsetify_expired_" + transaction.id);
    }
    localStorage.removeItem("satsetify_purchased_tx");
    setTransaction(null);
    setCountdown(null);
    applyLandingDefaultTheme();
  };

  const toggleFaq = (index: number) => {
    setExpandedFaq(prev => {
      const current = prev[index] ?? (index === 0);
      return {
        ...prev,
        [index]: !current
      };
    });
  };

  // If already purchased, render the Unlocked Digital Access Portal!
  if (transaction) {
    return (
      <div className="min-h-screen bg-[#070913] text-slate-100 modern-grid glow-mesh relative w-full pt-16 overflow-x-clip">
        <AdSenseManager />
        {/* Animated Grid SVG Overlay */}
        <AnimatedGridBackground />
        
        {/* Unlocked Client Top Header - Fixed on Scroll */}
        <header className="fixed top-0 left-0 right-0 z-50 w-full bg-slate-950/40 backdrop-blur-lg border-b border-slate-800/50 shadow-2xl transition-all">
          <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <HeaderAnimatedLogo isScrolled={isScrolled} theme={theme} />
              <span className="text-emerald-400 text-[10px] sm:text-xs font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                PRO
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              {/* Language Switcher (ID | EN) */}
              <LanguageSwitcher
                theme={theme}
                compact
                idButtonPaddingClass="pt-[6px] pb-[4px]"
                enButtonPaddingClass="pt-[6px] pb-1"
              />

              {/* Light / Dark Mode Toggle Button */}
              <button
                onClick={toggleTheme}
                className="p-1.5 sm:p-2 rounded-full bg-slate-850 text-slate-300 hover:text-emerald-400 hover:bg-slate-800 border border-slate-700/70 transition-all cursor-pointer flex items-center justify-center min-h-[36px] min-w-[36px]"
                title={t("Ganti Tema Terang/Gelap", "Toggle Light/Dark Theme")}
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {transaction.id.startsWith("SSTF-VIP-") ? (
                <span className="text-[10px] sm:text-xs font-mono text-pink-300 font-bold bg-pink-500/10 px-2 sm:px-2.5 py-1 rounded-xl border border-pink-500/30 flex items-center gap-1 sm:gap-1.5 shadow-sm">
                  <Shield className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-pink-400 shrink-0" />
                  <span className="hidden sm:inline">VIP PERMANENT ACCESS</span>
                  <span className="sm:hidden">VIP</span>
                </span>
              ) : transaction.id.startsWith("SSTF-PRO-") ? (
                <span className="text-[10px] sm:text-xs font-mono text-emerald-300 font-bold bg-emerald-500/10 px-2 sm:px-2.5 py-1 rounded-xl border border-emerald-500/30 flex items-center gap-1 sm:gap-1.5 shadow-sm">
                  <Shield className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-emerald-400 shrink-0" />
                  <span className="hidden sm:inline">PRO MEMBER ACCESS</span>
                  <span className="sm:hidden">PRO</span>
                </span>
              ) : isAdminTransaction(transaction) || transaction.paymentMethod === "INTERNAL_ADMIN" ? (
                <span className="text-[10px] sm:text-xs font-mono text-amber-300 font-bold bg-amber-500/10 px-2 sm:px-2.5 py-1 rounded-xl border border-amber-500/30 flex items-center gap-1 sm:gap-1.5 shadow-sm">
                  <Shield className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-amber-400 shrink-0" />
                  <span className="hidden sm:inline">ADMIN</span>
                  <span className="sm:hidden">ADMIN</span>
                </span>
              ) : countdown !== null ? (
                <button
                  type="button"
                  onClick={() => setIsSupportModalOpen(true)}
                  className={`text-[10px] sm:text-xs font-mono font-bold tabular-nums px-2 sm:px-2.5 py-1 rounded-xl border flex items-center gap-1 whitespace-nowrap ${
                    countdown <= 0 ? "animate-none" : "animate-pulse"
                  } cursor-pointer transition-all ${
                    countdown <= 0
                      ? "text-red-400 bg-red-500/10 hover:bg-red-500/20 border-red-500/30"
                      : transaction.paymentMethod === "INSTAGRAM_TRIAL"
                        ? "text-pink-300 bg-pink-500/10 hover:bg-pink-500/20 border-pink-500/30"
                        : "text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/20"
                  }`}
                  title={
                    countdown <= 0
                      ? t("Waktu Sesi Telah Habis", "Session Time Has Ended")
                      : t("Klik untuk Support SatSetify & Perpanjang Waktu", "Click to Support SatSetify & Extend Access")
                  }
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    countdown <= 0 ? "bg-red-500" : transaction.paymentMethod === "INSTAGRAM_TRIAL" ? "bg-pink-400" : "bg-amber-400"
                  }`}></span>
                  <span className="hidden sm:inline">
                    {countdown <= 0
                      ? t("Sesi Berakhir: ", "Session Ended: ")
                      : transaction.paymentMethod === "FREE_TRIAL_9M"
                        ? t("Uji Coba: ", "Trial: ")
                        : transaction.paymentMethod === "INSTAGRAM_TRIAL"
                          ? t("Promo IG: ", "IG Promo: ")
                          : t("Uji Coba: ", "Trial: ")}
                  </span>
                  {countdown <= 0 ? t("00:00 (HABIS)", "00:00 (ENDED)") : `${Math.floor(countdown / 60)}:${(countdown % 60).toString().padStart(2, '0')}`}
                </button>
              ) : null}

              <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-300 font-mono bg-slate-900/80 px-3 py-1 rounded-xl border border-slate-800">
                <span className="text-slate-500">{t("Akun:", "Account:")}</span>
                <span className="text-slate-100 font-bold max-w-[140px] truncate">{currentAccountName}</span>
              </div>

              <button 
                onClick={handleLogout}
                className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-850 hover:bg-red-500/15 hover:text-red-300 hover:border-red-500/30 border border-slate-750 text-xs text-slate-300 font-semibold transition-all cursor-pointer min-h-[36px] flex items-center gap-1"
                title={t("Keluar / Reset Akses", "Sign Out / Reset Access")}
              >
                <span>{t("Reset", "Reset")}</span>
              </button>
            </div>
          </div>
        </header>

        <UnlockedPortal 
          transaction={transaction} 
          onBackToLanding={handleLogout} 
          countdown={countdown}
          onOpenSupportModal={() => setIsSupportModalOpen(true)}
          onOpenInstagramPromo={() => setIsInstagramPromoOpen(true)}
          theme={theme}
          toggleTheme={toggleTheme}
          isAdmin={isAdmin}
          onUpdateUserName={(name) => setCurrentAccountName(name)}
        />
        
        <footer className="border-t border-slate-900 bg-slate-950 py-4 sm:py-5 text-center text-slate-500 px-4 sm:px-6">
          <div className="max-w-7xl mx-auto space-y-1.5">
            <div className="flex items-center justify-center">
              <img 
                src={satsetifySLogo} 
                alt="SatSetify Logo" 
                className="w-5 h-5 sm:w-6 sm:h-6 object-contain" 
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="text-[10px] text-slate-500">{withEmoji("w/ ♡.")} © 2026 SatSetify. your essentials.</p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5">
              <a
                href="https://lynk.id/satsetify"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[9.5px] sm:text-[10px] text-pink-400/80 hover:text-pink-300 hover:underline font-medium transition-colors inline-flex items-center gap-1"
              >
                <span>Support SatSetify</span>
                <span className="text-[8px]">↗</span>
              </a>
              <span className="text-slate-700 text-xs">•</span>
              <button
                type="button"
                onClick={() => setIsDisclaimerOpen(true)}
                className="text-[8.5px] sm:text-[9px] text-slate-500 hover:text-amber-400 hover:underline font-normal tracking-tight transition-colors cursor-pointer"
              >
                <span>{t("Disclaimer & Batas Penggunaan", "Disclaimer & Usage Terms")}</span>
              </button>
              <span className="text-slate-700 text-xs">•</span>
              <button
                type="button"
                onClick={() => setIsGatewayModalOpen(true)}
                className="text-[8.5px] sm:text-[9px] text-teal-400 hover:text-teal-300 hover:underline font-medium tracking-tight transition-colors cursor-pointer inline-flex items-center gap-1"
              >
                <Network className="w-3 h-3 text-teal-400" />
                <span>SatSet Smart Gateway</span>
              </button>
            </div>
          </div>
        </footer>

        {/* SMART GATEWAY MODAL (ACTIVE PORTAL ONLY) */}
        <GatewayModal
          isOpen={isGatewayModalOpen}
          onClose={() => setIsGatewayModalOpen(false)}
          theme={theme}
          userEmail={transaction?.email}
        />
      </div>
    );
  }

  // 0. Initial Loading Intro Popup Sequence (When opening microsite)
  if (isIntroLoading && !transaction) {
    return (
      <div className="min-h-screen bg-[#070913] text-slate-100 modern-grid relative w-full flex flex-col justify-between overflow-x-clip">
        <AdSenseManager />
        {/* Animated Grid Background */}
        <AnimatedGridBackground />

        {/* Center Intro Popup with alternating sequential points, lighting glow & distinct line icons */}
        <main className="flex-1 flex items-center justify-center relative z-20">
          <IntroLoadingPopup 
            onComplete={() => setIsIntroLoading(false)} 
            theme={theme}
            toggleTheme={toggleTheme}
          />
        </main>

        {/* Footer on loading screen */}
        <footer className="border-t border-slate-900 bg-slate-950/90 backdrop-blur-md py-3 sm:py-4 text-center text-slate-500 px-4 sm:px-6 relative z-30">
          <div className="max-w-7xl mx-auto space-y-1.5">
            <div className="flex items-center justify-center">
              <img 
                src={satsetifySLogo} 
                alt="SatSetify Logo" 
                className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="text-[10px] text-slate-500">{withEmoji("w/ ♡.")} © 2026 SatSetify. your essentials.</p>
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => setIsDisclaimerOpen(true)}
                className="text-[8.5px] sm:text-[9px] text-slate-500 hover:text-amber-400 hover:underline font-normal tracking-tight transition-colors cursor-pointer"
              >
                <span>{t("Disclaimer & Batas Penggunaan", "Disclaimer & Usage Terms")}</span>
              </button>
            </div>
          </div>
        </footer>

        {/* DISCLAIMER MODAL */}
        <DisclaimerModal 
          isOpen={isDisclaimerOpen} 
          onClose={() => setIsDisclaimerOpen(false)} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 modern-grid relative selection:bg-emerald-500/30 selection:text-emerald-300 w-full pt-16 overflow-x-clip">
      <AdSenseManager />
      {/* Animated Grid SVG Overlay */}
      <AnimatedGridBackground />
      
      {/* 1. TOP GLOBAL HEADER BAR WITH SMALL SATSETIFY LOGO ON TOP LEFT - Fixed on Scroll */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full bg-slate-950/40 backdrop-blur-lg border-b border-slate-800/50 shadow-2xl transition-all">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Logo SatSetify Kecil di Kiri Atas Top Header */}
          <div className="flex items-center gap-2 shrink-0">
            <HeaderAnimatedLogo isScrolled={isScrolled} theme={theme} />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 text-xs sm:text-sm font-medium shrink-0">
            <LanguageSwitcher
              theme={theme}
              compact
              idButtonPaddingClass="pt-[6px] pb-[4px]"
              enButtonPaddingClass="pt-[6px] pb-1"
            />
            <button
              onClick={toggleTheme}
              className="p-1.5 sm:p-2 rounded-full bg-slate-850 text-slate-300 hover:text-emerald-400 hover:bg-slate-800 border border-slate-700/70 transition-all cursor-pointer flex items-center justify-center min-h-[36px] min-w-[36px]"
              title={t("Ganti Tema Terang/Gelap", "Toggle Light/Dark Theme")}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsLoginOpen(true)}
              className="text-[11px] sm:text-xs font-semibold px-3 sm:px-4 py-1.5 rounded-full bg-slate-850 text-slate-300 hover:text-emerald-400 hover:bg-slate-800 border border-slate-700/70 transition-all cursor-pointer flex items-center gap-1 font-mono shadow-sm min-h-[36px]"
            >
              <KeyRound className="w-3 sm:w-3.5 h-3 sm:h-3.5 text-emerald-400" />
              <span>LOGIN</span>
            </button>
            <button 
              onClick={handleOpenFreeTrial9Min}
              className="text-xs sm:text-sm font-semibold px-3 sm:px-4 py-1.5 rounded-full bg-emerald-500 text-slate-950 hover:bg-emerald-400 active:scale-95 transition-all cursor-pointer font-display flex items-center gap-1 shrink-0 whitespace-nowrap min-h-[36px]"
            >
              <span>{t("Cobain Yuk", "Try It Free")}</span>
              <span>&rarr;</span>
            </button>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative pt-1 pb-5 sm:pt-2 sm:pb-8 px-3 sm:px-6">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[500px] h-[280px] sm:h-[500px] bg-emerald-500/10 rounded-full blur-[80px] sm:blur-[100px] -z-10 pointer-events-none"></div>

        <div className="max-w-4xl mx-auto text-center space-y-2 sm:space-y-3 relative z-10">
          
          <div className="flex justify-center py-6 sm:py-8">
            <img 
              src={theme === 'light' ? satsetifyLogoLight : satsetifyLogoType3} 
              alt="SatSetify" 
              className={`h-11 sm:h-16 md:h-20 w-auto object-contain transition-all duration-300 ${theme === 'light' ? 'no-invert opacity-90' : ''}`} 
            />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-slate-900/80 backdrop-blur-md border border-slate-800 text-emerald-400 text-[10px] sm:text-xs font-bold tracking-wider uppercase font-mono shadow-md max-w-full text-center">
            <span>
              {t(
                "ANDALAN SAT-SET KAMU — KASIH KONTEKS > ENTER > BERESIN BARENG!",
                "YOUR SAT-SET COMPANION — ADD CONTEXT > ENTER > GET IT DONE TOGETHER!"
              )}
            </span>
          </div>

          <h1 className="font-display font-black text-2xl sm:text-4xl md:text-5xl lg:text-6xl text-slate-100 tracking-tight leading-[1.12] max-w-4xl mx-auto drop-shadow-sm px-1">
            {t(
              "Pake AI Tapi Bikin Bingung, Rada Gila, atau Malah Nyita Waktumu?",
              "Using AI Yet Feeling Confused, Overwhelmed, or Losing More Time?"
            )}
          </h1>

          <div style={{ maxWidth: '780px' }} className="text-xs sm:text-base md:text-lg text-slate-400 mx-auto leading-snug px-2 sm:px-0 space-y-1.5">
            <p>
              {t(
                "Sit dulu sebentar. Bikin hati lebih jernih dan pikiran tenang—lewat optimasi AI, urusan tugas sekolah, kerjaan ngantor, ngonten UMKM, jadi affiliator, sampai masalah pribadi, yuk beresin bareng biar balik sat-set lagi.",
                "Sit.Sat.Set for a moment. Clear your heart and calm your mind—from school tasks, office work, UMKM content, affiliate marketing, to personal matters, let's sort everything out together and get back to being sat-set."
              )}
            </p>
            <div className="pt-0.5 flex items-center justify-center h-[28px] sm:h-[36px] overflow-hidden">
              <TypewriterHeroText 
                phrases={
                  lang === "en"
                    ? ["NO MONTHLY SUBSCRIPTION", "ZERO HASSLE", "INSTANTLY SAT-SET!"]
                    : ["TANPA LANGGANAN BULANAN", "GAK RIBET", "LANGSUNG SAT-SET!"]
                } 
              />
            </div>
          </div>

          {/* INTERACTIVE HERO CHATBOT TYPING BAR */}
          <div className="pt-1.5 sm:pt-3 w-full max-w-2xl mx-auto">
            <div className={`p-2.5 sm:p-3.5 rounded-2xl ${
              theme === 'light' ? activeHeroPersona.boxBgLight : activeHeroPersona.boxBgDark
            } backdrop-blur-xl border space-y-2.5 transition-all text-left shadow-2xl no-invert`}>
              {/* Header Info Bar & Visible Persona Layout */}
              <div className="space-y-2 px-0.5">
                <div className="flex items-center justify-between gap-2">
                  <div className={`px-2.5 py-1 rounded-full ${
                    theme === 'light' ? activeHeroPersona.headerBgLight : activeHeroPersona.headerBgDark
                  } border text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-sm`}>
                    <span className="text-sm leading-none">{activeHeroPersona.icon}</span>
                    <span className="font-display font-black tracking-tight">yoursatset</span>
                    <span className={`w-1.5 h-1.5 rounded-full ${activeHeroPersona.dotClass}`}></span>
                  </div>
                  <span className={`text-[10px] sm:text-xs font-mono font-bold px-2 sm:px-2.5 py-0.5 rounded-full border ${
                    theme === 'light' ? activeHeroPersona.headerBgLight : activeHeroPersona.headerBgDark
                  }`}>
                    {activeHeroPersona.shortRole}
                  </span>
                </div>

                <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-5 gap-1 sm:gap-1.5 w-full pt-0.5">
                  {localizedHeroPersonas.map((p, idx) => {
                    const isSelected = selectedHeroPersonaId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedHeroPersonaId(p.id)}
                        className={`px-2 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1 text-center ${
                          idx === 4 ? 'col-span-2 xs:col-span-1 sm:col-span-1' : ''
                        } ${
                          isSelected
                            ? `${p.activePill} shadow-sm ring-2 ${p.ringColor}`
                            : theme === 'light'
                            ? 'bg-white/85 hover:bg-white text-slate-700 hover:text-slate-900 border border-slate-200/90 shadow-xs'
                            : 'bg-slate-950/60 hover:bg-slate-900 text-slate-300 hover:text-slate-100 border border-slate-800'
                        }`}
                        title={`${p.name} (${p.shortRole})`}
                      >
                        <span className="text-sm leading-none shrink-0">{p.icon}</span>
                        <span className="truncate">{p.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <form onSubmit={handleHeroChatSubmit} className="flex gap-2 items-end">
                <textarea
                  rows={1}
                  value={heroChatInput}
                  onChange={(e) => setHeroChatInput(e.target.value)}
                  placeholder={activeHeroPersona.placeholder}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleHeroChatSubmit();
                    }
                  }}
                  className={`flex-1 px-3.5 py-2.5 ${
                    theme === 'light'
                      ? `${activeHeroPersona.inputBgLight} ${activeHeroPersona.placeholderLight}`
                      : `${activeHeroPersona.inputBgDark} ${activeHeroPersona.placeholderDark}`
                  } border rounded-xl focus:outline-none ${activeHeroPersona.inputFocus} focus:ring-1 text-xs sm:text-sm font-sans transition-all shadow-inner resize-none min-h-[44px] max-sm:min-h-[60px] max-h-[120px] overflow-hidden focus:overflow-y-auto leading-relaxed`}
                />
                <button
                  type="submit"
                  className={`w-11 h-11 ${activeHeroPersona.buttonGrad} rounded-xl transition-all flex items-center justify-center cursor-pointer shadow-md active:scale-95 shrink-0 self-end`}
                  title={t("Kirim (Enter)", "Send (Enter)")}
                  aria-label={t("Kirim", "Send")}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              <div className="flex items-center gap-1.5 pt-0.5 overflow-x-auto no-scrollbar pb-0.5">
                <span className={`text-[10px] shrink-0 font-mono ${theme === 'light' ? 'text-slate-600 font-semibold' : 'text-slate-500'}`}>reference:</span>
                {(lang === "en"
                  ? [
                      "Craft a viral prompt formula",
                      "Structure my work & study plan",
                      "Having trouble with my partner?",
                      "Summarize study & thesis notes",
                    ]
                  : [
                      "Bikinin formula prompt viral",
                      "Bantu belajar/kerja dengan terstruktur",
                      "Lagi ada masalah dengan doi?",
                      "Rangkum materi & tugas kuliah",
                    ]
                ).map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setHeroChatInput(chip);
                      handleHeroChatSubmit(undefined, chip);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] whitespace-nowrap transition-all cursor-pointer font-medium border ${
                      theme === 'light' ? activeHeroPersona.chipBgLight : activeHeroPersona.chipBgDark
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-[11px] sm:text-xs font-mono text-slate-400 mt-3 px-2 text-center">
              <span className="flex items-center gap-1.5 text-slate-500">
                <Lock className="w-3.5 h-3.5" /> {t("Jaminan Akses!", "Instant Access!")}
              </span>
              <span className="hidden sm:inline text-slate-700">•</span>
              <button
                type="button"
                onClick={() => setIsLoginOpen(true)}
                className="text-emerald-400 font-bold hover:underline cursor-pointer flex items-center gap-1.5"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{t("Sudah punya Kode SSTF? Login di sini →", "Already have an SSTF Code? Sign in here →")}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THE SOLUTION SECTION */}
      <section className="py-8 sm:py-12 px-4 sm:px-6 relative bg-slate-950/50 border-t border-slate-900">
        <div className="max-w-4xl mx-auto text-center space-y-4 sm:space-y-6">
          <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-widest shadow-sm">
            <span>{t("SPESIAL DARI SATSETIFY", "SPECIAL FROM SATSETIFY")}</span>
          </div>

          <h2 className="font-display font-black text-3xl sm:text-5xl md:text-6xl text-slate-100 tracking-tighter leading-[1.1]">
            Your Essentials Platforms, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-200">
              {t("Semua Beres Sat-Set!", "Everything Done Sat-Set!")}
            </span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3.5 max-w-3xl mx-auto pt-2 text-left">
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-center gap-3 text-slate-200 text-xs sm:text-sm font-medium shadow-sm hover:border-emerald-500/30 transition-all">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>{t("Bebas Akses, Tanpa Berlangganan", "Open Access, Zero Subscription")}</span>
            </div>
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-center gap-3 text-slate-200 text-xs sm:text-sm font-medium shadow-sm hover:border-emerald-500/30 transition-all">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>{t("Data Aman, Efektif, Fokus, dan Terarah", "Private Data, Focused & Goal-Driven")}</span>
            </div>
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/70 border border-slate-800/90 flex items-center gap-3 text-slate-200 text-xs sm:text-sm font-medium shadow-sm hover:border-emerald-500/30 transition-all">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span>{t("Mendukung HP, Tablet, & Laptop/PC", "Works on Mobile, Tablet & Desktop")}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PERLENGKAPAN TEMPUR SECTION */}
      <section className="py-8 sm:py-12 bg-slate-950/20 border-t border-slate-900 px-4 sm:px-6 relative">
        <div className="absolute inset-0 modern-dots opacity-40 -z-10"></div>
        <div className="max-w-6xl mx-auto text-center space-y-6 sm:space-y-8">
          <div className="space-y-2 sm:space-y-4 max-w-2xl mx-auto">
            <span className="inline-flex items-center justify-center px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs sm:text-sm font-mono font-bold text-emerald-400 uppercase tracking-widest shadow-sm">
              {t("PERLENGKAPAN PRAKTIS SIAP PAKAI", "READY-TO-USE ESSENTIAL TOOLKIT")}
            </span>
            <h2 className="font-display font-black text-2xl sm:text-4xl md:text-5xl text-slate-100 tracking-tighter leading-tight">
              {t("Apa Aja yang Bakal", "What Will You")} <br /> {t("Kamu Dapetin?", "Unlock Inside?")}
            </h2>
            <p className="text-sm sm:text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto px-2">
              {lang === "en" ? (
                <>
                  <strong>SatSetify</strong> optimizes your workflow and mindset — always ready whenever you need to get things done without stress.
                </>
              ) : (
                <>
                  <strong>SatSetify</strong> optimasi cara kerja dan pola-pikir yang siap nemenin kapan aja, biar semua urusanmu selesai tanpa ribet.
                </>
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 text-left">
            {/* Feature 1 - YourSatSet */}
            <div className="p-5 sm:p-8 rounded-2xl bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-pink-950/20 backdrop-blur-sm border border-pink-500/30 flex flex-col justify-between gap-5 sm:gap-6 relative overflow-hidden md:col-span-2 lg:col-span-3">
              <div className="absolute top-0 right-0 px-3 sm:px-4 py-1 sm:py-1.5 rounded-bl-xl sm:rounded-bl-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold font-mono text-[10px] sm:text-xs uppercase tracking-wider shadow-md flex items-center gap-1.5 z-20">
                <span>YourSatSet</span>
              </div>
              <div className="space-y-5">
                <div className="space-y-4 pt-3 sm:pt-0">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-5">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-400 text-slate-950 flex items-center justify-center font-bold text-xl sm:text-2xl shrink-0 shadow-lg -rotate-3 border border-white/20 no-invert">
                      <span>😉</span>
                    </div>
                    <div className="space-y-1.5 w-full">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pink-500/10 text-pink-400 border border-pink-500/20 text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider">
                        {t("TEMAN NGOBROL & CURHAT", "TALK & HEART-TO-HEART COMPANION")}
                      </span>
                      <h3 className="font-display font-black text-xl sm:text-3xl text-slate-100 leading-tight">
                        {withEmoji(t("Teman curhat andalanmu 💕", "Your go-to confidant 💕"))}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-3xl">
                        {t(
                          "YourSatSet hadir buat nemenin kamu cerita sampai lega, lalu kita bareng-bareng urai solusinya langkah demi langkah bersama.",
                          "YourSatSet is here to listen until your mind feels lighter, then break down clear, actionable next steps together."
                        )}
                      </p>
                    </div>
                  </div>

                  {/* 3 Value Points */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1 text-left">
                    <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between shadow">
                      <div className="space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-pink-500/10 text-pink-400 border border-pink-500/20 flex items-center justify-center shrink-0">
                          <Heart className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-display font-bold text-xs sm:text-sm text-slate-100">
                            {t("Selalu Ada Kapan Saja", "Always Here Anytime")}
                          </h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                            {t(
                              "Takut dihakimi, canggung, atau mau mulai dari mana? Siap nemenin cerita & curhatmu kapan aja.",
                              "Worried about judgment, awkwardness, or where to start? Ready to listen whenever you need."
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between shadow">
                      <div className="space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center shrink-0">
                          <MessageSquareText className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-display font-bold text-xs sm:text-sm text-slate-100">
                            {t("Mencoba Memahamimu", "Genuinely Understands You")}
                          </h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                            {t(
                              "Pahami kondisi & perasaanmu dulu secara utuh, nggak langsung menggurui atau asal tebak.",
                              "Grasps your feelings and context first — never lecturing or jumping to assumptions."
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between shadow">
                      <div className="space-y-2">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
                          <Zap className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-display font-bold text-xs sm:text-sm text-slate-100">
                            {t("Solusi SatSet Terstruktur", "Structured Sat-Set Solutions")}
                          </h4>
                          <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                            {t(
                              "Pas kamu udah siap, YourSatSet bantu urai jalannya dan kita selesaikan bersama.",
                              "Once you're ready, YourSatSet helps map out the path and tackle it together."
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <AllPersonasShowcase />
                </div>

                <YourSatSetPersonaMockup />

                {/* Stack of Cute Sticker Banner Examples */}
                <div className="flex flex-col gap-5 sm:gap-8 w-full my-4 sm:my-8 items-center px-1 sm:px-2">
                  <div className="relative w-full sm:w-[85%] self-start transform -rotate-1 sm:-rotate-3">
                    <div className="absolute -top-2.5 sm:-top-3 left-1/4 w-14 sm:w-20 h-4 sm:h-6 bg-rose-300/80 shadow-sm z-20 rotate-6 rounded-sm no-invert"></div>
                    <div className="relative min-h-[110px] sm:min-h-[130px] rounded-2xl overflow-hidden shadow-[4px_8px_20px_rgba(0,0,0,0.15)] bg-amber-100 p-3.5 sm:p-5 flex flex-col justify-between border-2 border-amber-200 no-invert">
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(217,119,6,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(217,119,6,0.1)_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
                      <div className="flex items-center justify-between relative z-10 shrink-0">
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-mono font-bold bg-amber-500/20 text-amber-900 border border-amber-300/50">
                          <span>ur mind-tra set</span>
                        </div>
                      </div>
                      <div className="my-auto relative z-10 py-1 sm:py-2">
                        <span className="text-lg sm:text-xl font-serif font-black block opacity-30 text-amber-900 absolute -top-1 -left-1">“</span>
                        <p className="font-display font-bold text-xs sm:text-sm text-amber-950 leading-snug pl-3">
                          {t(
                            "Rehat sejenak bukan berarti menyerah. Kadang ide terbaik datang saat pikiranmu sedang jalan-jalan.",
                            "Taking a brief pause doesn't mean giving up. Sometimes the clearest ideas arrive when your mind gets room to breathe."
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="relative w-full sm:w-[85%] self-end transform rotate-1 sm:rotate-3 -mt-3 sm:-mt-8">
                    <div className="absolute -top-2.5 sm:-top-3 right-1/3 w-12 sm:w-20 h-4 sm:h-6 bg-emerald-300/80 shadow-sm z-20 -rotate-3 rounded-sm no-invert"></div>
                    <div className="relative min-h-[110px] sm:min-h-[130px] rounded-2xl overflow-hidden shadow-[4px_8px_20px_rgba(0,0,0,0.15)] bg-sky-100 p-3.5 sm:p-5 flex flex-col justify-between border-2 border-sky-200 no-invert">
                      <div className="absolute inset-0 bg-[linear-gradient(rgba(2,132,199,0.1)_1px,transparent_1px)] [background-size:100%_20px] pointer-events-none"></div>
                      <div className="flex items-center justify-between relative z-10 shrink-0">
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-mono font-bold bg-sky-500/20 text-sky-900 border border-sky-300/50">
                          <span>ur mind-tra set</span>
                        </div>
                      </div>
                      <div className="my-auto relative z-10 py-1 sm:py-2">
                        <span className="text-lg sm:text-xl font-serif font-black block opacity-30 text-sky-900 absolute -top-1 -left-1">“</span>
                        <p className="font-display font-bold text-xs sm:text-sm text-sky-950 leading-snug pl-3">
                          {t(
                            "Terima kasih sudah bertahan sejauh ini. Hari ini berat, tapi kamu lebih kuat dari yang kamu sadari.",
                            "Thank yourself for holding on this far. Today felt heavy, yet you are stronger than you realize."
                          )}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="relative w-full sm:w-[95%] transform rotate-0 -mt-3 sm:-mt-8 z-30">
                    <div className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2 w-20 sm:w-32 h-5 sm:h-8 bg-amber-200/80 shadow-sm z-20 rotate-1 rounded-sm border-b border-r border-amber-300/50 no-invert"></div>
                    
                    <div className="relative min-h-[140px] sm:min-h-[180px] w-full rounded-2xl overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.2)] bg-pink-100 p-4 sm:p-6 flex flex-col justify-between border-2 border-pink-300 border-dashed no-invert">
                      <Heart className="absolute top-3 right-6 sm:top-4 sm:right-8 w-3.5 sm:w-5 h-3.5 sm:h-5 text-pink-500/50 fill-pink-400/30 pointer-events-none animate-pulse" />
                      <Heart className="absolute bottom-6 left-4 sm:bottom-8 sm:left-6 w-3 sm:w-4 h-3 sm:h-4 text-rose-500/50 fill-rose-400/30 pointer-events-none" />

                      <div className="flex items-center justify-between relative z-10 shrink-0">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[8px] sm:text-[10px] font-mono font-bold bg-pink-500/20 text-pink-800 border border-pink-400/50">
                          <span>{t("ur mind-tra set • HARI INI", "ur mind-tra set • TODAY")}</span>
                        </div>
                      </div>

                      <div className="my-auto relative z-10 py-2 sm:py-3">
                        <span className="text-2xl sm:text-4xl font-serif font-black block opacity-20 text-pink-900 absolute -top-1 sm:-top-2 -left-1 sm:-left-2">“</span>
                        <p className="font-display font-extrabold text-xs sm:text-base md:text-lg text-pink-950 leading-snug tracking-tight pl-3 sm:pl-4 transition-colors">
                          {t(
                            "Komunikasi yang paling hangat lahir dari pikiran yang adem dan hati yang lapang, bukan dari keinginan memenangkan perdebatan.",
                            "Warm communication is born from a calm mind and an open heart — never from trying to win an argument."
                          )}
                        </p>
                      </div>

                      <div className="pt-2 sm:pt-3 border-t border-pink-200 flex items-center justify-between relative z-10 text-[9px] sm:text-xs shrink-0 mt-1 sm:mt-2">
                        <span className="font-bold text-pink-700">YourSatSet • Relationship 💕</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <p className="text-center text-[11px] sm:text-xs text-slate-400 font-sans mt-2 flex items-center justify-center gap-1.5 opacity-80 relative z-40">
                  <Sparkles className="w-3.5 h-3.5 text-pink-400/80 shrink-0" />
                  <span>
                    {t(
                      "Kamu akan dapat banner ur mind-tra set yang dapat kamu bagikan di mana dan kapan saja.",
                      "You'll also receive shareable ur mind-tra set reflection banners anytime, anywhere."
                    )}
                  </span>
                </p>
              </div>
            </div>

            {/* Feature 2: Formula Prompt Set */}
            <div className="p-5 sm:p-8 rounded-2xl bg-slate-900/60 backdrop-blur-sm border border-slate-800 flex flex-col justify-between gap-4 sm:gap-6 shadow-lg relative overflow-hidden md:col-span-2 lg:col-span-3">
              <div className="space-y-2 sm:space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 sm:p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 shrink-0 shadow-inner">
                    <Code2 className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-xl text-slate-100">Formula Prompt Set</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {t(
                    "Koleksi ribuan formula prompt modular dengan kendali polaritas tone & gaya untuk eksekusi visual AI, copywriting viral, dan strategi bisnis instan.",
                    "Thousands of modular prompt formulas with precision tone & style polarity sliders for instant AI visuals, viral copywriting, and business strategy."
                  )}
                </p>
              </div>

              <FormulaPromptMockup />
            </div>

            {/* Feature 3: Creator Lab Set */}
            <div className="p-5 sm:p-8 rounded-2xl bg-slate-900/60 backdrop-blur-sm border border-slate-800 flex flex-col justify-between gap-4 sm:gap-6 shadow-lg relative md:col-span-2 lg:col-span-3">
              <div className="space-y-2 sm:space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 sm:p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0 shadow-inner">
                    <Pencil className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-xl text-slate-100">Creator Lab Set</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {t(
                    "Kreasi visual bisa untuk iklan komersial, story-board, short-video, dan voice yang kelas untukmu dengan kendali presisi parameter skala estetika untuk mengekspresikan produk, talent, dan identitas brand impianmu secara memukau.",
                    "Craft high-grade commercial ad visuals, storyboards, short videos, and voiceovers with precision aesthetic scale sliders to showcase your products, talent, and dream brand identity."
                  )}
                </p>
              </div>

              <CreatorLabMockup />
            </div>

            {/* Feature 4: Task Set Hub */}
            <div className="p-5 sm:p-8 rounded-2xl bg-slate-900/60 backdrop-blur-sm border border-slate-800 flex flex-col justify-between gap-4 sm:gap-6 shadow-lg">
              <div className="space-y-2 sm:space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 sm:p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0 shadow-inner">
                    <LayoutDashboard className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-100">Task Set Hub</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {t(
                    "Pusat penata deadline sat-set terintegrasi langsung ke Google Sheets, Google Calendar, Browser Reminder, Notion, dan Formula Prompt AI!",
                    "Your sat-set deadline control hub integrated seamlessly with Google Sheets, Google Calendar, Browser Reminder, Notion, and AI Formula Prompts!"
                  )}
                </p>
              </div>
            </div>

            {/* Feature 5: Otomasi Set */}
            <div className="p-5 sm:p-8 rounded-2xl bg-slate-900/60 backdrop-blur-sm border border-slate-800 flex flex-col justify-between gap-4 sm:gap-6 shadow-lg">
              <div className="space-y-2 sm:space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 sm:p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0 shadow-inner">
                    <Zap className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-100">Otomasi Set</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {t(
                    "Workflow & blueprint otomasi bebas koding. Trik gampang menghubungkan AI ke tools harianmu tanpa perlu koding, biar kerjaan berulang selesai otomatis!",
                    "Zero-code automation workflows & blueprints. Effortlessly connect AI to your everyday tools so repetitive tasks run on autopilot!"
                  )}
                </p>
              </div>
            </div>

            {/* Feature 6: Magic Set */}
            <div className="p-5 sm:p-8 rounded-2xl bg-slate-900/60 backdrop-blur-sm border border-slate-800 flex flex-col justify-between gap-4 sm:gap-6 shadow-lg">
              <div className="space-y-2 sm:space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 sm:p-3 rounded-xl bg-slate-500/10 border border-slate-500/20 text-slate-400 shrink-0 shadow-inner">
                    <Contrast className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-100">Magic Set</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {t(
                    "Hapus background gambar secara instan langsung di browsermu secara privat, cepat, dan aman tanpa kuota ribet.",
                    "Remove image backgrounds instantly right inside your browser — private, fast, and hassle-free."
                  )}
                </p>
              </div>
            </div>

            {/* Feature 7: Akses Kapan Saja */}
            <div className="p-5 sm:p-7 rounded-2xl bg-gradient-to-r from-slate-900/80 via-pink-950/20 to-slate-900/80 backdrop-blur-sm border border-pink-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-6 shadow-lg md:col-span-2 lg:col-span-3">
              <div className="flex items-start sm:items-center gap-3.5 sm:gap-4">
                <div className="p-2.5 sm:p-3 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400 shrink-0 shadow-inner">
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-base sm:text-lg text-slate-100">
                    {t("Akses Kapan Saja & Gratis Selamanya", "Access Anytime & Free Updates Forever")}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-2xl">
                    {t(
                      "Sekali ambil, milik kamu sepuasnya! Plus, setiap ada update formula prompt, fitur creator studio, atau optimasi satsetify terbaru, kamu pasti dapat pembaruan otomatis gratis.",
                      "Unlock once and keep it! Plus, every new prompt formula release, Creator Studio upgrade, and SatSetify enhancement arrives automatically for free."
                    )}
                  </p>
                </div>
              </div>
              <div className="shrink-0">
                <span className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-pink-500/20 text-pink-300 border border-pink-500/40 whitespace-nowrap">
                  Lifetime Updates Included
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. USER FEEDBACK & TESTIMONIAL FORM SECTION */}
      <FeedbackForm />

      {/* 7. PRICING SECTION */}
      <section id="pricing" className="py-8 sm:py-12 border-y border-slate-900 px-4 sm:px-6 relative">
        <div className="absolute inset-0 modern-grid opacity-30 -z-10"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950/80 -z-10"></div>
        
        <div className="max-w-4xl mx-auto text-center space-y-6 sm:space-y-8 relative z-10">
          
          <div className="space-y-2 sm:space-y-4">
            <span className="inline-flex items-center justify-center px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs sm:text-sm font-mono font-bold text-emerald-400 uppercase tracking-widest shadow-sm">
              {t("HARGA SPESIAL SOBAT SATSETIFY", "SPECIAL SOBAT SATSETIFY OFFER")}
            </span>
            <h2 className="font-display font-black text-3xl sm:text-5xl md:text-6xl text-slate-100 tracking-tighter leading-tight">
              {t("Investasi Sekali,", "One-Time Access,")} <br/>
              {t("Nikmati Sepuasnya!", "Enjoy Without Limits!")}
            </h2>
            <p className="text-sm sm:text-lg text-slate-400 max-w-xl mx-auto leading-relaxed px-2">
              {t("Penawaran harga paling ramah khusus hari ini.", "Our friendliest special pricing offer today.")}
            </p>
          </div>

          <div className="max-w-md mx-auto rounded-2xl bg-slate-900/90 backdrop-blur-md border-2 border-emerald-500/40 p-5 sm:p-10 pt-8 sm:pt-10 space-y-5 sm:space-y-6 shadow-[0_0_60px_-15px_rgba(16,185,129,0.25)] relative hover:-translate-y-1 transition-transform duration-300">
            <div className="absolute -top-3.5 sm:-top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-400 text-slate-950 text-[10px] sm:text-sm font-black font-mono px-4 sm:px-5 py-1.5 sm:py-2 rounded-full shadow-xl shadow-emerald-500/30 tracking-wider uppercase border-2 border-emerald-300 whitespace-nowrap flex items-center gap-1.5 sm:gap-2 z-20">
              <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-slate-950 animate-pulse shrink-0"></span>
              <span>{t("PROMO SPESIAL", "SPECIAL PROMO")}</span>
            </div>

            <div className="space-y-2.5 sm:space-y-3 text-center pt-2">
              <span className="text-[11px] sm:text-sm text-slate-400 font-mono font-bold block tracking-widest uppercase">
                {t("BIAYA AKSES PENUH", "FULL ACCESS PASS")}
              </span>
              
              <div className="bg-slate-950/90 p-3.5 sm:p-5 rounded-xl sm:rounded-2xl border border-emerald-500/30 flex flex-col items-center justify-center gap-1.5 sm:gap-2 shadow-inner">
                <div className="flex items-center justify-center gap-2 font-mono">
                  <span className="text-[10px] sm:text-xs font-bold bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30 whitespace-nowrap">
                    {t("DISKON 65%", "65% OFF")}
                  </span>
                  <span className="text-xs sm:text-base text-emerald-400 font-semibold whitespace-nowrap">
                    Rp 199.000
                  </span>
                </div>

                <div className="flex items-baseline justify-center gap-1 sm:gap-1.5 pt-0.5">
                  <span className="text-sm sm:text-lg font-mono font-bold text-emerald-400">Rp</span>
                  <span className="font-display font-black text-3xl sm:text-5xl line-through text-emerald-400 tracking-tight whitespace-nowrap drop-shadow-md">
                    570.000
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <button
                onClick={() => setIsNotAvailableOpen(true)}
                className="w-full py-4 sm:py-5 rounded-full text-sm sm:text-base font-bold text-slate-950 bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_30px_-10px_rgba(16,185,129,0.5)] active:scale-95 transition-all cursor-pointer font-display tracking-wide border border-emerald-400 min-h-[48px]"
              >
                {t("Ambil Sekarang!", "Get Access Now!")}
              </button>

              <button
                type="button"
                onClick={handleOpenFreeTrial9Min}
                className="w-full py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-black text-emerald-400 hover:text-emerald-300 bg-slate-950/80 hover:bg-slate-950 border border-emerald-500/40 hover:border-emerald-400 shadow-md active:scale-95 transition-all cursor-pointer font-mono tracking-wider uppercase flex items-center justify-center gap-2 min-h-[44px]"
              >
                <span>{t("FREE UJI COBA SEKARANG", "START FREE TRIAL NOW")}</span>
              </button>
            </div>
          </div>

          {/* Aktivitas Real-Time SatSetify */}
          <LiveStats />

          {/* Diagonal Slanted Gateway & Engine Typography Showcase */}
          <TypographyLogoMarquee theme={theme} />
        </div>
      </section>

      {/* 8. FAQ SECTION */}
      <section className="py-8 sm:py-14 px-4 sm:px-6 relative">
        <div className="max-w-3xl mx-auto space-y-6 sm:space-y-8 relative z-10">
          <div className="text-center space-y-2 sm:space-y-3.5 max-w-2xl mx-auto">
            <span className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs sm:text-sm font-mono font-bold text-emerald-400 uppercase tracking-widest shadow-sm">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>{t("PERTANYAAN POPULER", "FREQUENT QUESTIONS")}</span>
            </span>
            <h2 className="font-display font-black text-2xl sm:text-4xl md:text-5xl text-slate-100 tracking-tight leading-tight">
              {t("Ada Pertanyaan?", "Got Questions?")} <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-200 to-white">{t("SatSetify Siap Jawab!", "SatSetify Has Answers!")}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xl mx-auto px-2">
              {t(
                "Jawaban ringkas & transparan untuk segala pertanyaan yang sering kamu tanyakan seputar akses dan penggunaan platform.",
                "Short & transparent answers to everything people commonly ask about platform access and usage."
              )}
            </p>
          </div>

          <div className="space-y-3 sm:space-y-3.5 text-left">
            {faqItems.map((faq, idx) => {
              const isExpanded = expandedFaq[idx] ?? (idx === 0);
              return (
                <div 
                  key={idx}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden shadow-md ${
                    isExpanded 
                      ? "border-emerald-500/40 bg-slate-900/90 shadow-emerald-500/5" 
                      : "border-slate-800/90 bg-slate-900/50 hover:border-slate-700/80 hover:bg-slate-900/70"
                  }`}
                >
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="w-full p-4 sm:p-5 flex items-start justify-between gap-3 sm:gap-4 text-left focus:outline-none cursor-pointer group"
                  >
                    <div className="flex items-start gap-3 sm:gap-3.5 flex-1">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-mono font-black text-xs sm:text-sm flex items-center justify-center shrink-0 mt-0.5 shadow-sm group-hover:scale-105 transition-transform">
                        Q
                      </div>
                      
                      <div className="space-y-0.5 pt-0.5">
                        <span className="font-display font-bold text-sm sm:text-base text-slate-100 group-hover:text-emerald-300 transition-colors leading-snug block">
                          {faq.question}
                        </span>
                        <span className="text-[10px] sm:text-[11px] font-mono text-slate-500 block">
                          {isExpanded ? t("Tutup jawaban", "Collapse answer") : t("Buka jawaban lengkap", "Read full answer")}
                        </span>
                      </div>
                    </div>

                    <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                      isExpanded 
                        ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-400" 
                        : "bg-slate-850 border-slate-750 text-slate-400 group-hover:text-slate-200"
                    }`}>
                      <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-180 text-emerald-400' : ''}`} />
                    </div>
                  </button>
                  
                  {isExpanded && (
                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-1 border-t border-slate-800/60 animate-fade-in">
                      <div className="bg-slate-950/70 rounded-xl p-3.5 sm:p-4 border border-slate-800/80 flex items-start gap-3 sm:gap-3.5">
                        <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-teal-500/15 border border-teal-500/30 text-teal-300 font-mono font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                          A
                        </div>

                        <div className="space-y-2 flex-1 text-xs sm:text-sm leading-relaxed text-slate-300">
                          <p className="font-sans text-slate-300">
                            {faq.answer}
                          </p>

                          <div className="pt-2 border-t border-slate-850/80 flex items-center justify-between text-[10px] sm:text-[11px] font-mono text-slate-400">
                            <span className="text-emerald-400 font-medium flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              <span>{t("Solusi SatSetify", "SatSetify Solution")}</span>
                            </span>
                            <span className="text-slate-500">{t("Sat-Set & Praktis", "Sat-Set & Practical")}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. CLOSING CTA SECTION WITH CUSTOM SATSETIFY BACKGROUND */}
      <section className="pt-10 pb-40 sm:pt-12 sm:pb-48 md:pt-16 md:pb-[240px] border-t border-slate-800 px-4 sm:px-6 relative overflow-hidden flex flex-col items-center justify-center">
        <img
          src={theme === 'dark' ? satsetifyBackground02 : satsetifyBackground01}
          alt="Satsetify Background"
          className="absolute inset-0 w-full h-full object-cover object-[50%_88%]"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-0 left-0 right-0 h-64 sm:h-80 bg-gradient-to-b from-[#070913] via-[#070913]/90 via-[#070913]/40 to-transparent pointer-events-none z-10"></div>

        <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10 my-auto">
          <h2 className="font-display font-black text-3xl sm:text-5xl md:text-6xl text-slate-100 tracking-tight leading-tight drop-shadow-lg">
            {t("Siap Buat", "Ready to Go")} <span className="inline-block text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-rose-400 pr-3 pb-1">{t("Sat-Set Bareng?", "Sat-Set Together?")}</span>
          </h2>
          <p className="text-sm sm:text-xl text-slate-300 max-w-xl mx-auto leading-relaxed px-2 font-medium drop-shadow-md">
            {t(
              "Jangan biarin stuck disitu-situ aja. Saatnya lanjut gasss bareng SatSetify!",
              "Don't stay stuck in one spot. Time to keep moving forward with SatSetify!"
            )}
          </p>

          <button
            onClick={() => setIsNotAvailableOpen(true)}
            className="w-full sm:w-auto px-8 sm:px-10 py-4 sm:py-5 rounded-full text-sm sm:text-base font-bold text-slate-950 bg-emerald-500 hover:bg-emerald-400 shadow-[0_0_40px_-10px_rgba(16,185,129,0.7)] active:scale-95 transition-all cursor-pointer font-display tracking-wide uppercase border border-emerald-400 min-h-[48px]"
          >
            {t("Akses SatSetify Sekarang →", "Access SatSetify Now →")}
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 sm:py-5 text-center text-slate-500 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-1.5">
          <div className="flex items-center justify-center">
            <img 
              src={satsetifySLogo} 
              alt="SatSetify Logo" 
              className="w-5 h-5 sm:w-6 sm:h-6 object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <p className="text-[10px] text-slate-500">{withEmoji("w/ ♡.")} © 2026 SatSetify. your essentials.</p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-0.5">
            <a
              href="https://lynk.id/satsetify"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[8px] sm:text-[10px] text-pink-400/80 hover:text-pink-300 hover:underline font-medium transition-colors inline-flex items-center gap-1"
            >
              <span>Support SatSetify</span>
              <span className="text-[8px]">↗</span>
            </a>
            <span className="text-slate-700 text-xs">•</span>
            <button
              type="button"
              onClick={() => setIsDisclaimerOpen(true)}
              className="text-[8.5px] sm:text-[9px] text-slate-500 hover:text-amber-400 hover:underline font-normal tracking-tight transition-colors cursor-pointer"
            >
              <span>{t("Disclaimer & Batas Penggunaan", "Disclaimer & Usage Terms")}</span>
            </button>
            {pwa.isInstallable && !pwa.isInstalled && (
              <>
                <span className="text-slate-700 text-xs">•</span>
                <button
                  type="button"
                  onClick={() => pwa.install()}
                  className="text-[8.5px] sm:text-[10px] text-emerald-400/85 hover:text-emerald-300 hover:underline font-medium tracking-tight transition-colors cursor-pointer"
                >
                  <span>{t("Install App", "Install App")}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      {/* FLOATING GLASS CHATBOT BAR AT SCREEN BOTTOM WHEN SCROLLED */}
      {!transaction && (
        <div 
          className={`fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-xl z-40 transition-all duration-300 transform ${
            isHeroScrolledPast && !isNearFooter ? "translate-y-0 opacity-100 pointer-events-auto" : "translate-y-16 opacity-0 pointer-events-none"
          }`}
        >
          <div className={`p-1.5 sm:p-2 rounded-2xl ${getHeroPersonaGlassBg(selectedHeroPersonaId, theme === 'dark')} backdrop-blur-md text-left relative`}>

            <form onSubmit={handleHeroChatSubmit} className="flex gap-2 items-center">
              <div 
                ref={floatingPersonaPickerRef}
                className="relative flex items-center shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setIsFloatingPersonaOpen(!isFloatingPersonaOpen)}
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl ${
                    theme === 'light' ? activeHeroPersona.headerBgLight : activeHeroPersona.headerBgDark
                  } border flex items-center justify-center text-sm shrink-0 shadow-xs transition-all hover:scale-105 active:scale-95 cursor-pointer`} 
                  title={t(`Ganti Persona (${activeHeroPersona.name})`, `Switch Persona (${activeHeroPersona.name})`)}
                  aria-label={t(`Ganti Persona (${activeHeroPersona.name})`, `Switch Persona (${activeHeroPersona.name})`)}
                >
                  <span className="leading-none text-base">{activeHeroPersona.icon}</span>
                </button>

                <div 
                  className={`absolute left-[calc(100%+8px)] top-1/2 -translate-y-1/2 flex items-center gap-1.5 p-1 rounded-xl transition-all duration-300 origin-left z-50 bg-transparent border border-white/20 shadow-2xl backdrop-blur-xl ${
                    isFloatingPersonaOpen 
                      ? 'opacity-100 scale-x-100 translate-x-0 pointer-events-auto' 
                      : 'opacity-0 scale-x-0 -translate-x-3 pointer-events-none'
                  }`}
                >
                  {localizedHeroPersonas.map((p) => {
                    const isSelected = p.id === selectedHeroPersonaId;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedHeroPersonaId(p.id);
                          setIsFloatingPersonaOpen(false);
                        }}
                        className={`w-8 h-8 rounded-lg text-sm flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                          isSelected
                            ? `${p.activePill} scale-110 shadow-sm ring-1 ring-white/30`
                            : theme === 'light'
                            ? 'bg-white/40 hover:bg-white/80 text-slate-700 hover:scale-105'
                            : 'bg-slate-900/50 hover:bg-slate-800/80 text-slate-300 hover:scale-105'
                        }`}
                        title={p.name}
                        aria-label={p.name}
                      >
                        <span className="leading-none">{p.icon}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              
              <input
                type="text"
                value={heroChatInput}
                onChange={(e) => setHeroChatInput(e.target.value)}
                placeholder={activeHeroPersona.placeholder}
                className={`flex-1 px-3.5 py-2 sm:py-2.5 ${
                  theme === 'light' 
                    ? `bg-white/40 focus:bg-white/80 border-white/60 text-slate-900 ${activeHeroPersona.placeholderLight}` 
                    : `bg-slate-950/40 focus:bg-slate-950/80 border-white/10 text-slate-100 ${activeHeroPersona.placeholderDark}`
                } border rounded-xl focus:outline-none ${activeHeroPersona.inputFocus} focus:ring-1 text-xs sm:text-sm font-sans transition-all shadow-inner backdrop-blur-sm`}
              />
              <button
                type="submit"
                className={`w-9 h-9 sm:w-10 sm:h-10 ${activeHeroPersona.buttonGrad} rounded-xl transition-all flex items-center justify-center cursor-pointer shadow-md active:scale-95 shrink-0`}
                title={t("Kirim (Enter)", "Send (Enter)")}
                aria-label={t("Kirim", "Send")}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* DISCLAIMER MODAL */}
      <DisclaimerModal 
        isOpen={isDisclaimerOpen} 
        onClose={() => setIsDisclaimerOpen(false)} 
      />

      {/* NOT AVAILABLE MODAL */}
      {isNotAvailableOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 text-center animate-slide-up relative">
            <button 
              onClick={() => setIsNotAvailableOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-300 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="w-16 h-16 bg-amber-500/10 text-amber-400 rounded-full flex items-center justify-center mx-auto mb-2 border border-amber-500/20">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold font-display text-slate-100">
              {t("Informasi Dari SatSetify", "Notice From SatSetify")}
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              {t(
                "Halo Kak! Karena SatSetify masih dalam tahap uji coba Fitur Sat-Set ini belum dapat diakses penuh, tapi tenang Kamu bisa langsung ke portal Uji Coba sekarang ya!",
                "Hi there! Since SatSetify is still in its trial release, full checkout is not yet open — but no worries, you can jump straight into the Free Trial portal right now!"
              )}
            </p>
            <button
              onClick={() => {
                setIsNotAvailableOpen(false);
                handleOpenFreeTrial9Min();
              }}
              className="w-full py-4 rounded-xl text-base font-black text-slate-950 bg-emerald-500 hover:bg-emerald-400 shadow-xl shadow-emerald-500/40 active:scale-95 hover:scale-[1.01] transition-all cursor-pointer font-display tracking-widest uppercase border-2 border-emerald-400 mt-2"
            >
              {t("COBA GRATIS SEKARANG", "TRY FOR FREE NOW")}
            </button>
            <p className="text-[10px] text-slate-500/70 font-medium pt-1">
              <a href="https://saweria.co/satsetify" target="_blank" rel="noreferrer" className="hover:text-amber-400 hover:underline">
                Support SatSetify
              </a>
            </p>
          </div>
        </div>
      )}

      <InstagramPromoModal
        isOpen={isInstagramPromoOpen}
        onClose={() => {
           setIsInstagramPromoOpen(false);
           if (countdown && countdown <= 0) handleLogout();
        }}
        onSuccess={(info) => {
          setIsInstagramPromoOpen(false);
          handlePaymentSuccess(info);
        }}
      />

      <EmailPromoModal
        isOpen={isEmailPromoOpen}
        onClose={() => {
          setIsEmailPromoOpen(false);
          setIsEmailPromoAfterFree9(false);
        }}
        isAfterFree9Expired={isEmailPromoAfterFree9}
        onOpenLogin={() => {
          setIsEmailPromoOpen(false);
          setIsEmailPromoAfterFree9(false);
          setIsLoginOpen(true);
        }}
        onOpenInstagramPromo={() => {
          setIsEmailPromoOpen(false);
          setIsEmailPromoAfterFree9(false);
          setIsInstagramPromoOpen(true);
        }}
      />

      {/* CHECKOUT / UJI COBA MODAL (INSTAGRAM 3-MIN FLOW) */}
      <CheckoutModal 
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSuccess={handlePaymentSuccess}
        onOpenLogin={() => {
          setIsCheckoutOpen(false);
          setIsLoginOpen(true);
        }}
      />

      {/* TRIAL ACCOUNT PURCHASE / SESSION EXPIRED MODAL (Rp 25.000 via Lynk.id) */}
      <TrialAccountPurchaseModal
        isOpen={isSupportModalOpen}
        onClose={() => {
          setIsSupportModalOpen(false);
          handleLogout();
        }}
        onSuccess={(info) => {
          setIsSupportModalOpen(false);
          handlePaymentSuccess(info);
        }}
        onOpenLogin={() => {
          setIsSupportModalOpen(false);
          setIsLoginOpen(true);
        }}
      />

      {/* LOGIN MODAL */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={handlePaymentSuccess}
        onOpenFreeTrial={() => {
          setIsLoginOpen(false);
          setIsEmailPromoAfterFree9(false);
          setIsEmailPromoOpen(true);
        }}
      />

      {/* QUOTE BANNER MODAL FOR LANDING */}
      {showLandingBannerModal && (
        <QuoteBannerModal
          initialQuote={selectedLandingQuote}
          userName="Sobat SatSet"
          isOpen={showLandingBannerModal}
          onClose={() => setShowLandingBannerModal(false)}
        />
      )}

      {/* PWA AUTO-INSTALL CENTER POPUP MODAL */}
      <PWAInstallModal
        isOpen={isPwaModalOpen}
        isInstallable={pwa.isInstallable}
        onInstall={pwa.install}
        onDismiss={(dontShowAgain) => {
          if (dontShowAgain) {
            pwa.markPermanentlyDismissed();
          }
          setIsPwaModalOpen(false);
        }}
      />
    </div>
  );
}
