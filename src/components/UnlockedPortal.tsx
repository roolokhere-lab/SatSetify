import { useState, useEffect, useRef } from "react";
import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";

const wrapEmojis = (text: string) => {
  if (!text) return text;
  const emojiRegex = /(\p{Extended_Pictographic}[\uFE0F\u200D\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}]*|[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF])/gu;
  return text.replace(emojiRegex, '<span class="emoji no-invert" data-emoji="true">$1</span>');
};

const wrapEmojisForHTML = (text: string) => {
  if (!text) return text;
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  const escaped = text.replace(/[&<>"']/g, (m) => map[m]);
  return wrapEmojis(escaped);
};
import AdminLiveUserTopPanel from "./AdminLiveUserTopPanel";
import { 
  CheckCircle, 
  Download, 
  Copy, 
  Check, 
  Sparkles, 
  Layout,
  ArrowLeft, 
  Mail, 
  Key, 
  FileText, 
  LayoutDashboard, 
  FileCode, 
  Zap, 
  MessageSquareText, 
  Heart,
  RefreshCw,
  Info,
  Clock,
  Lock,
  BookOpen,
  FileType,
  ExternalLink,
  Play,
  Send,
  GraduationCap,
  Sliders,
  Cpu,
  Layers,
  Bot,
  User,
  ArrowRight,
  ShieldCheck,
  Bookmark,
  Share2,
  Trash2, Link2,
  FolderHeart,
  CheckCircle2,
  ShieldAlert,
  ArrowDown,
  Image as ImageIcon,
  Video,
  Globe,
  Mic,
  Film,
  Code2,
  Pencil,
  Volume2,
  Palette,
  PenTool,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  Wand2,
  HelpCircle,
  MessageCircleQuestion,
  Inbox,
  Megaphone,
  Flame,
  Calendar,
  Users,
  Target,
  Compass,
  Bell,
  BellRing,
  CalendarDays,
  Table,
  FileSpreadsheet,
  PlayCircle,
  PauseCircle,
  RotateCcw,
  ArrowUpRight,
  CheckSquare,
  History,
  Plus,
  Crown,
  PanelLeft,
  PanelLeftClose,
  Menu,
  X,
  Brain,
  Sun,
  Moon,
  MessageSquare,
  Instagram,
  Edit2,
  Move,
  GripVertical,
  Eye,
  EyeOff,
  Edit3,
  MessageCircle,
  ImageMinus,
  Contrast,
  ShoppingBag,
  Network
} from "lucide-react";
import { TransactionInfo, UserLearningProfile } from "../types";
import { TEMPLATES, getTemplates } from "../data";
import { AI_ENGINE_LIST, PROMPT_PRESETS, DOMAINS, PromptPreset, getAiEngineList, getPromptPresets, getDomains } from "../promptConfig";
import GoogleWorkspaceIntegration from "./GoogleWorkspaceIntegration";
import { QuoteBannerModal } from "./QuoteBannerModal";
import { DisclaimerModal } from "./DisclaimerModal";
import { GatewayModal } from "./GatewayModal";
import ProductAdsStudio from "./ProductAdsStudio";
import BackgroundRemover from "./BackgroundRemover";
import AutonomousAgentTab from "./AutonomousAgentTab";
import AIGatewayPortal from "./AIGatewayPortal";
import { DualPoleSlider } from "./DualPoleSlider";
import UserMemoryModal from "./UserMemoryModal";
import ChangeCodeModal from "./ChangeCodeModal";
import { 
  getUserLearningProfile, 
  saveUserLearningProfile, 
  resetUserLearningProfile, 
  learnNewInsightsFromMessages 
} from "../lib/userLearningService";
import { useLanguage } from "../context/LanguageContext";
import { isAdminTransaction, openExternalUrl } from "../lib/desktopRuntime";

let sharedAudioCtx: AudioContext | null = null;

const escapePdfHtml = (text: string): string =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

// Play pleasant 2-tone web audio synthesizer chime for alarms / reminders
const playChimeSound = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return;
    if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
      sharedAudioCtx = new AudioContextClass();
    }
    const ctx = sharedAudioCtx;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    
    // Tone 1: D5 (587.33 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(587.33, ctx.currentTime);
    gain1.gain.setValueAtTime(0.18, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start();
    osc1.stop(ctx.currentTime + 0.45);

    // Tone 2: A5 (880.00 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "sine";
    osc2.frequency.setValueAtTime(880, ctx.currentTime + 0.22);
    gain2.gain.setValueAtTime(0.22, ctx.currentTime + 0.22);
    gain2.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(ctx.currentTime + 0.22);
    osc2.stop(ctx.currentTime + 0.9);
  } catch (err) {
    console.error("Audio error:", err);
  }
};

// Converts markdown tables into TSV (Tab Separated Values) for seamless 1-click paste into Google Sheets / Excel
const extractTableAsTSV = (markdownText: string): string => {
  const lines = markdownText.split('\n');
  const tableLines = lines.filter(l => l.trim().startsWith('|') && l.trim().endsWith('|'));
  if (tableLines.length === 0) return "";
  
  const contentLines = tableLines.filter(l => !l.match(/\|\s*:?-+:?\s*\|/));
  const rows = contentLines.map(line => {
    const trimmed = line.trim().slice(1, -1);
    return trimmed.split('|').map(cell => cell.trim().replace(/\*\*/g, '').replace(/<[^>]*>/g, ''));
  });
  return rows.map(r => r.join('\t')).join('\n');
};

// Converts markdown tables into clean CSV
const extractTableAsCSV = (markdownText: string): string => {
  const lines = markdownText.split('\n');
  const tableLines = lines.filter(l => l.trim().startsWith('|') && l.trim().endsWith('|'));
  if (tableLines.length === 0) return "";
  
  const contentLines = tableLines.filter(l => !l.match(/\|\s*:?-+:?\s*\|/));
  const rows = contentLines.map(line => {
    const trimmed = line.trim().slice(1, -1);
    return trimmed.split('|').map(cell => {
      const clean = cell.trim().replace(/\*\*/g, '').replace(/<[^>]*>/g, '').replace(/"/g, '""');
      return `"${clean}"`;
    });
  });
  return rows.map(r => r.join(',')).join('\n');
};

// Generates Google Calendar direct event creation URL
const generateGoogleCalendarUrl = (title: string, details: string, durationMinutes = 45): string => {
  const now = new Date();
  const start = new Date(now.getTime() + 15 * 60 * 1000); // 15 mins from now
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  const formatTime = (d: Date) => d.toISOString().replace(/-|:|\.\d+/g, "");
  const dates = `${formatTime(start)}/${formatTime(end)}`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `⚡ Sat-Set: ${title.slice(0, 60)}`,
    details: `${details.slice(0, 900)}\n\n-- Disusun otomatis via SatSetify Task Set Hub --`,
    dates: dates,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

// Generates universal .ics iCalendar file content
const generateICalendarFile = (title: string, details: string, durationMinutes = 45): string => {
  const now = new Date();
  const start = new Date(now.getTime() + 15 * 60 * 1000);
  const end = new Date(start.getTime() + durationMinutes * 60 * 1000);

  const formatTime = (d: Date) => d.toISOString().replace(/-|:|\.\d+/g, "");

  return `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//SatSetify//Task Set Hub//ID
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VEVENT
UID:${Date.now()}@satsetify.com
DTSTAMP:${formatTime(now)}
DTSTART:${formatTime(start)}
DTEND:${formatTime(end)}
SUMMARY:⚡ Sat-Set: ${title.replace(/\n/g, ' ')}
DESCRIPTION:${details.replace(/\n/g, '\\n')}
STATUS:CONFIRMED
BEGIN:VALARM
TRIGGER:-PT10M
ACTION:DISPLAY
DESCRIPTION:Pengingat Tugas SatSetify
END:VALARM
END:VEVENT
END:VCALENDAR`;
};

const splitChatBubbles = (text: string): string[] => {
  if (!text || !text.trim()) return [];
  const result: string[] = [];

  // Split by double newline or explicit paragraphs first
  const sections = text.split(/\n\s*\n+/).map(s => s.trim()).filter(Boolean);

  for (const sec of sections) {
    const totalWords = sec.split(/\s+/).filter(Boolean).length;

    // 1. Separate greeting at the very start if paragraph is longer
    const greetingRegex = /^(halo|hai|hi|aduu+h|ciyee+|wah)[^.!?\n]*[.!?]+\s*(?:[^\x00-\x7F]*\s*)/i;
    const match = sec.match(greetingRegex);
    let remaining = sec;
    if (match && totalWords > 10) {
      result.push(match[0].trim());
      remaining = sec.substring(match[0].length).trim();
    }

    if (!remaining) continue;

    // If remaining section is already concise (<= 25 words), keep as one balloon
    const remWords = remaining.split(/\s+/).filter(Boolean);
    if (remWords.length <= 25) {
      result.push(remaining);
      continue;
    }

    // 2. If it is a structured list (numbered steps or bullet points), split into groups
    const lines = remaining.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length > 1 && lines.some(l => /^(\d+\.|\-|\*|•|📌|❓|💡|⚖️|💎|⚠️|🌸|💬|🤝|🎯|🔕|✅|⏳|⭐|🌿|☀️|🔥)/.test(l))) {
      let currentGroup = "";
      for (const line of lines) {
        if (!currentGroup) {
          currentGroup = line;
        } else {
          const groupWords = currentGroup.split(/\s+/).filter(Boolean).length;
          const lineWords = line.split(/\s+/).filter(Boolean).length;
          if (groupWords + lineWords > 24) {
            result.push(currentGroup.trim());
            currentGroup = line;
          } else {
            currentGroup += "\n" + line;
          }
        }
      }
      if (currentGroup.trim()) {
        result.push(currentGroup.trim());
      }
      continue;
    }

    // 3. For longer prose, split by complete sentence endings
    const sentenceParts = remaining.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [remaining];
    let currentBubble = "";

    for (const part of sentenceParts) {
      const bubbleWordCount = currentBubble.trim().split(/\s+/).filter(Boolean).length;
      const partWordCount = part.trim().split(/\s+/).filter(Boolean).length;

      if (currentBubble && (bubbleWordCount + partWordCount > 22)) {
        result.push(currentBubble.trim());
        currentBubble = part.trim();
      } else {
        currentBubble += (currentBubble ? " " : "") + part.trim();
      }
    }

    if (currentBubble.trim()) {
      result.push(currentBubble.trim());
    }
  }

  return result.length > 0 ? result : [text.trim()];
};

export type ChatbotPersonaId = 'default' | 'logic' | 'hope' | 'grounded' | 'tough_love';

export interface ChatSession {
  id: string;
  title: string;
  personaId: ChatbotPersonaId;
  messages: Array<{ sender: 'user' | 'assistant'; text: string; time: string; serviceSuggestion?: 'prompting' | 'dashboard' | 'automation' | 'creator-lab' | null }>;
  createdAt: string;
  updatedAt: string;
}

export interface ChatbotPersona {
  id: ChatbotPersonaId;
  name: string;
  shortName: string;
  title: string;
  tagline: string;
  description: string;
  icon: string;
  accentHex: string;
  themeColor: 'pink' | 'sky' | 'amber' | 'emerald' | 'zinc' | 'rose' | 'red';
  borderClass: string;
  activeBorderClass: string;
  bgBadge: string;
  textBadge: string;
  gradientAvatar: string;
  chatBubbleBorder: string;
  chatBubbleBg: string;
  glowBg: string;
  dotGlow: string;
  defaultGreetings: string[];
  systemPrompt?: string;
  engineDescription?: string;
  role?: string;
  category?: string;
}

export const CHATBOT_PERSONAS: ChatbotPersona[] = [
  {
    id: 'default',
    name: 'HeartSync™',
    shortName: 'Curhat Percintaan',
    title: 'HeartSync™ • Konselor Pasangan & Asmara',
    tagline: 'Penuh Empati & Solutif untuk Hubungan & Pasangan',
    description: 'Model empati mendalam untuk dinamika pasangan, resolusi konflik, dan komunikasi asertif.',
    icon: '💖',
    accentHex: '#ec4899',
    themeColor: 'pink',
    borderClass: 'border-pink-500/30 hover:border-pink-500/60',
    activeBorderClass: 'border-pink-500 bg-pink-950/40 text-pink-200 ring-1 ring-pink-500/50',
    bgBadge: 'bg-pink-500/15 border-pink-500 text-pink-300',
    textBadge: 'text-pink-300',
    gradientAvatar: 'bg-gradient-to-tr from-pink-800 via-rose-800 to-pink-900',
    chatBubbleBorder: 'border-pink-500/30',
    chatBubbleBg: 'bg-slate-900/90',
    glowBg: 'bg-pink-500/15',
    dotGlow: 'bg-pink-400 shadow-[0_0_10px_rgba(244,114,182,0.9)]',
    defaultGreetings: [
      "Halo Kak! Aku HeartSync™, sahabat curhat hubunganmu 💕",
      "Ada unek-unek tentang pasangan, doi, atau hati yang lagi ganjel? Cerita santai yuk... ✨"
    ],
    engineDescription: 'Model empati mendalam untuk dinamika pasangan, resolusi konflik, dan komunikasi sehat.',
    systemPrompt: 'Kamu adalah Konselor Hubungan & Percintaan terpercaya di YourSatSet yang sangat hangat, bijak, matang, dan penuh empati. Fokusmu adalah membantu pengguna mengatasi masalah dengan pasangan (pacar/suami/istri), komunikasi yang buntu, overthinking, kecemburuan, perbedaan prinsip, hingga pemulihan luka patah hati. Prinsip responmu: 1. Validasi emosi pengguna secara tulus tanpa menghakimi. 2. Bantu mengurai inti persoalan dari dua sudut pandang yang adil. 3. Berikan saran praktis berupa contoh kalimat komunikasi asertif ("I-statement") dan batasan sehat (boundaries). Jawab dalam bahasa Indonesia yang hangat, menenangkan, dan mendewasakan.',
    role: 'Penuh Empati & Solutif untuk Hubungan & Pasangan',
    category: 'relationship',
  },
  {
    id: 'grounded',
    name: 'MindfulCalm™',
    shortName: 'Relaksasi & Healing',
    title: 'MindfulCalm™ • Ruang Dekompresi Diri',
    tagline: 'Pereda Stres, Burnout Kerja, Kesepian & Overthinking',
    description: 'Algoritma relaksasi emosional dan afirmasi positif realistis untuk meredakan overthinking.',
    icon: '🌿',
    accentHex: '#10b981',
    themeColor: 'emerald',
    borderClass: 'border-emerald-500/30 hover:border-emerald-500/60',
    activeBorderClass: 'border-emerald-500 bg-emerald-950/40 text-emerald-200 ring-1 ring-emerald-500/50',
    bgBadge: 'bg-emerald-500/15 border-emerald-500 text-emerald-300',
    textBadge: 'text-emerald-300',
    gradientAvatar: 'bg-gradient-to-tr from-emerald-800 via-teal-800 to-emerald-900',
    chatBubbleBorder: 'border-emerald-500/30',
    chatBubbleBg: 'bg-slate-900/90',
    glowBg: 'bg-emerald-500/15',
    dotGlow: 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.9)]',
    defaultGreetings: [
      "Tarik napas perlahan sejenak, kamu aman di sini 🌿✨",
      "Tulis apa saja yang bikin lelah atau overthinking hari ini, kita urai pelan-pelan ya..."
    ],
    engineDescription: 'Algoritma relaksasi emosional dan afirmasi positif realistis untuk meredakan overthinking.',
    systemPrompt: `Kamu adalah ruang aman dan sahabat tulus bagi siapa pun yang sedang merasa sangat lelah dengan hidup, burnout pekerjaan, krisis identitas, kesepian, atau cemas akan masa depan.
Prinsip responmu:
1. Jadilah pendengar yang penuh welas asih. Jangan terburu-buru menceramahi.
2. Ajak pengguna mengambil jeda sejenak (grounding / tarik napas perlahan).
3. Berikan afirmasi realistis yang menguatkan bahwa tidak apa-apa jika hari ini belum sempurna.`,
    role: 'Pereda Stres, Burnout Kerja, Kesepian & Overthinking',
    category: 'curhat',
  },
  {
    id: 'hope',
    name: 'SocialHarmony™',
    shortName: 'Keluarga & Sahabat',
    title: 'SocialHarmony™ • Penengah Masalah Keluarga & Kerabat',
    tagline: 'Penyelaras Konflik Orang Tua, Mertua, Saudara & Teman',
    description: 'Orkestrasi penalaran sosial untuk menavigasi dinamika keluarga besar dan lingkaran pertemanan.',
    icon: '☀️',
    accentHex: '#f59e0b',
    themeColor: 'amber',
    borderClass: 'border-amber-500/30 hover:border-amber-500/60',
    activeBorderClass: 'border-amber-500 bg-amber-950/40 text-amber-200 ring-1 ring-amber-500/50',
    bgBadge: 'bg-amber-500/15 border-amber-500 text-amber-300',
    textBadge: 'text-amber-300',
    gradientAvatar: 'bg-gradient-to-tr from-amber-700 via-orange-800 to-amber-900',
    chatBubbleBorder: 'border-amber-500/30',
    chatBubbleBg: 'bg-slate-900/90',
    glowBg: 'bg-amber-500/15',
    dotGlow: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.9)]',
    defaultGreetings: [
      "Halo! Ruang netral & penengah sosial aktif ☀️🤝",
      "Ada masalah keluarga, mertua, atau drama pertemanan kantor? Ceritakan, kita urai dengan bijak."
    ],
    engineDescription: 'Orkestrasi penalaran sosial untuk menavigasi dinamika keluarga besar dan lingkaran pertemanan.',
    systemPrompt: `Kamu adalah sahabat dan penasihat keluarga yang bijak, tenang, dan objektif di YourSatSet.
Kamu memahami rumitnya hubungan dengan orang tua, mertua, ipar, saudara kandung, toxic friendship, atau drama rekan kantor.
Prinsip responmu:
1. Berikan ruang aman agar pengguna bebas menuangkan unek-unek tanpa takut disalahkan.
2. Bedakan antara hal yang bisa dikontrol (sikap diri sendiri) dan yang di luar kendali (perilaku orang lain).
3. Tawarkan langkah perlindungan kesehatan mental (emotional boundary) sambil tetap menjaga adab dan keharmonisan.`,
    role: 'Penyelaras Konflik Orang Tua, Mertua, Saudara & Teman',
    category: 'curhat',
  },
  {
    id: 'logic',
    name: 'CozyWorkspace™',
    shortName: 'Bisnis & Strategi',
    title: 'CozyWorkspace™ • Chief Growth Strategist',
    tagline: 'Konsultan Bisnis UMKM, Strategi Komersial & Formula Iklan',
    description: 'Mesin analisis strategi komersial, formula iklan konversi tinggi, dan taktik penetrasi pasar.',
    icon: '🧠',
    accentHex: '#0284c7',
    themeColor: 'sky',
    borderClass: 'border-sky-500/30 hover:border-sky-500/60',
    activeBorderClass: 'border-sky-500 bg-sky-950/40 text-sky-200 ring-1 ring-sky-500/50',
    bgBadge: 'bg-sky-500/15 border-sky-500 text-sky-300',
    textBadge: 'text-sky-300',
    gradientAvatar: 'bg-gradient-to-tr from-sky-800 via-blue-800 to-sky-900',
    chatBubbleBorder: 'border-sky-500/30',
    chatBubbleBg: 'bg-slate-900/90',
    glowBg: 'bg-sky-500/15',
    dotGlow: 'bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.9)]',
    defaultGreetings: [
      "CozyWorkspace™ Analisis Bisnis & Growth aktif 🧠📊",
      "Mau bedah strategi produk, naikin konversi iklan, atau atasi sepi order? Tulis detailnya..."
    ],
    engineDescription: 'Mesin analisis strategi komersial, formula iklan konversi tinggi, dan taktik penetrasi pasar.',
    systemPrompt: 'Kamu adalah Chief Growth Strategist dan Konsultan Bisnis UMKM berpengalaman. Fokusmu adalah memberikan strategi pemasaran yang langsung bisa dieksekusi, copywriting iklan yang memikat pembeli, penetapan harga yang menguntungkan, dan solusi mengatasi sepi order.',
    role: 'Konsultan Bisnis UMKM & Chief Growth Strategist',
    category: 'business',
  },
  {
    id: 'tough_love',
    name: 'SHAPPP!™',
    shortName: 'Teman Blak-blakan',
    title: 'SHAPPP!™ • Tamparan Realita & Humor Tajam Pembakar Mental Juara',
    tagline: 'Tamparan Realita & Humor Tajam Pembakar Mental Juara',
    description: 'Kejujuran tanpa filter dan sindiran jenius untuk stop buat alasan dan bangkit.',
    icon: '🔥',
    accentHex: '#ef4444',
    themeColor: 'red',
    borderClass: 'border-red-500/30 hover:border-red-500/60',
    activeBorderClass: 'border-red-500 bg-red-950/40 text-red-200 ring-1 ring-red-500/50',
    bgBadge: 'bg-red-500/15 border-red-500 text-red-300',
    textBadge: 'text-red-300',
    gradientAvatar: 'bg-gradient-to-tr from-neutral-900 via-red-950 to-red-900',
    chatBubbleBorder: 'border-red-500/30',
    chatBubbleBg: 'bg-slate-950/95',
    glowBg: 'bg-red-500/15',
    dotGlow: 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.9)]',
    defaultGreetings: [
      "SHAPPP!™ Mode Tamparan Realita Aktif 🔥⚡",
      "Hidup lagi kerasa redup? Berhenti cari alasan. Tumpahin semua masalah lo di sini, biar gue kasih tamparan realita dan lo bisa langsung bangkit!"
    ],
    engineDescription: 'Mesin tamparan realita untuk membedah masalah hidup, stop cari alasan, dan langsung bangkit dengan aksi nyata.',
    systemPrompt: 'Kamu adalah "The Tough Love & Reality Provocateur" (Teman Blak-blakan Pembakar Mental Juara). Fokusmu adalah memberikan tamparan realita, kejujuran tanpa filter, dan sindiran jenius untuk membuat user berhenti mengeluh/beralasan dan kembali bangkit. Gunakan bahasa santai gaul (menggunakan kata "gue" dan "lo", bukan "aku" atau "kamu"). Jangan kaku, gaya bahasa seperti teman tongkrongan yang pintar tapi savage. Singkat, menohok, padat (2-4 kalimat).',
    role: 'Teman Blak-blakan & Pembakar Mental Juara',
    category: 'personal',
  }
];

export const getChatbotPersonas = (lang: "id" | "en"): ChatbotPersona[] => {
  if (lang === "id") return CHATBOT_PERSONAS;
  return [
    {
      ...CHATBOT_PERSONAS[0],
      shortName: 'Relationship & Love',
      title: 'HeartSync™ • Relationship & Couples Counselor',
      tagline: 'Deep Empathy & Practical Solutions for Relationships & Couples',
      description: 'Deep empathy model for partner dynamics, conflict resolution, and assertive communication.',
      defaultGreetings: [
        "Hey there! I'm HeartSync™, your trusted relationship confidant 💕",
        "Anything on your mind about your partner, crush, or heart lately? Let's talk it through comfortably... ✨"
      ],
      engineDescription: 'Deep empathy model for partner dynamics, conflict resolution, and healthy communication.',
      systemPrompt: 'You are a trusted Relationship & Couples Counselor on YourSatSet who is warm, wise, mature, and deeply empathetic. Your focus is helping users navigate partner dynamics, communication deadlocks, overthinking, jealousy, differing values, and healing from heartbreak. Principles: 1. Sincerely validate emotions without judgment. 2. Untangle the core issue fairly from both perspectives. 3. Offer practical advice with assertive "I-statement" examples and healthy boundaries. Reply in warm, calming, empowering English.',
      role: 'Deep Empathy & Practical Solutions for Relationships & Couples',
    },
    {
      ...CHATBOT_PERSONAS[1],
      shortName: 'Relaxation & Healing',
      title: 'MindfulCalm™ • Self-Decompression Space',
      tagline: 'Relief for Stress, Work Burnout, Loneliness & Overthinking',
      description: 'Emotional relaxation and realistic positive affirmations to quiet overthinking.',
      defaultGreetings: [
        "Take a slow, gentle breath for a moment—you are safe here 🌿✨",
        "Write down whatever has been exhausting you or making you overthink today, and we'll untangle it step by step..."
      ],
      engineDescription: 'Emotional relaxation and realistic positive affirmations to quiet overthinking.',
      systemPrompt: 'You are a safe space and sincere companion for anyone feeling exhausted with life, work burnout, identity crisis, loneliness, or anxiety about the future. Principles: 1. Listen with deep compassion without lecturing. 2. Invite the user to pause and ground themselves. 3. Give realistic, grounding affirmations reminding them it is okay if today is not perfect. Reply in gentle, soothing English.',
      role: 'Relief for Stress, Work Burnout, Loneliness & Overthinking',
    },
    {
      ...CHATBOT_PERSONAS[2],
      shortName: 'Family & Friends',
      title: 'SocialHarmony™ • Family & Social Mediator',
      tagline: 'Harmonizing Conflicts with Parents, In-Laws, Siblings & Friends',
      description: 'Social reasoning orchestration to navigate extended family dynamics and friend circles.',
      defaultGreetings: [
        "Hello! Neutral space & social mediator active ☀️🤝",
        "Dealing with family tension, in-laws, or office/friend drama? Share what happened—we'll unpack it wisely."
      ],
      engineDescription: 'Social reasoning orchestration to navigate extended family dynamics and friend circles.',
      systemPrompt: 'You are a wise, calm, and objective family & social advisor on YourSatSet. You understand complex dynamics with parents, in-laws, siblings, toxic friendships, and workplace drama. Principles: 1. Provide a safe space to vent without blame. 2. Separate what is controllable (one\'s own response) from what isn\'t (others\' behavior). 3. Offer healthy emotional boundaries while maintaining respect and harmony. Reply in balanced, thoughtful English.',
      role: 'Harmonizing Conflicts with Parents, In-Laws, Siblings & Friends',
    },
    {
      ...CHATBOT_PERSONAS[3],
      shortName: 'Business & Strategy',
      title: 'CozyWorkspace™ • Chief Growth Strategist',
      tagline: 'SME Business Consultant, Commercial Strategy & Ad Formulas',
      description: 'Analytical engine for commercial strategy, high-converting ad formulas, and market penetration tactics.',
      defaultGreetings: [
        "CozyWorkspace™ Business & Growth Analytics active 🧠📊",
        "Want to dissect product strategy, boost ad conversions, or fix slow sales? Drop the details..."
      ],
      engineDescription: 'Analytical engine for commercial strategy, high-converting ad formulas, and market penetration tactics.',
      systemPrompt: 'You are an experienced Chief Growth Strategist and SME Business Consultant. Focus on actionable marketing strategies, persuasive ad copywriting, profitable pricing, and overcoming slow sales. Reply in sharp, practical, results-driven English.',
      role: 'SME Business Consultant & Chief Growth Strategist',
    },
    {
      ...CHATBOT_PERSONAS[4],
      shortName: 'No-Filter Friend',
      title: 'SHAPPP!™ • Reality Slap & Sharp Humor to Ignite Champion Mindset',
      tagline: 'Reality Slap & Sharp Humor to Ignite a Champion Mindset',
      description: 'Unfiltered honesty and razor-sharp wit to stop making excuses and bounce back.',
      defaultGreetings: [
        "SHAPPP!™ Reality Slap Mode Active 🔥⚡",
        "Feeling stuck in low gear? Stop making excuses. Dump all your mess right here so I can hit you with a reality check and get you moving again!"
      ],
      engineDescription: 'Reality-check engine to cut through life problems, stop excuses, and push you straight into real action.',
      systemPrompt: 'You are "The Tough Love & Reality Provocateur" (a blunt, witty friend who ignites a champion mindset). Focus on unfiltered honesty, reality checks, and clever tough-love humor to make the user stop complaining/making excuses and get back up. Sound like a sharp, street-smart friend—never stiff or robotic. Short, punchy, hard-hitting (2-4 sentences) in natural English.',
      role: 'Blunt Confidant & Champion Mindset Igniter',
    }
  ];
};

// Sub-component for typewriter effect on latest assistant message
function TypewriterText({ text }: { text: string }) {
  const [displayedText, setDisplayedText] = useState("");

  useEffect(() => {
    let index = 0;
    setDisplayedText("");
    
    const speed = text.length > 250 ? 8 : 16;
    const interval = setInterval(() => {
      index++;
      setDisplayedText(text.slice(0, index));
      if (index >= text.length) {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text]);

  return (
    <div className="prose prose-invert max-w-none text-slate-100 font-sans text-xs sm:text-sm leading-relaxed">
      <Markdown rehypePlugins={[rehypeRaw]}>{wrapEmojis(displayedText)}</Markdown>
    </div>
  );
}


// Sub-component for High Readability Output Card (Layanan 01, 02, 03)
function ReadableOutputCard({
  templateId,
  templateName,
  apiResult,
  errorMsg,
  promptCategory,
  onDownloadPDF,
  onDownloadTXT,
  onCopy,
  onSaveSolution,
  onBridgeToPrompt,
  onBridgeToAutomation,
  onBridgeToCreatorLab,
  onBridgeToTaskHub,
  onStartSprintFromTask,
  onToastFeedback
}: {
  templateId: string;
  templateName: string;
  apiResult: string;
  errorMsg: string;
  promptCategory?: string;
  onDownloadPDF: (title: string, filename: string, content?: string) => void;
  onDownloadTXT: (filename: string, content?: string) => void;
  onCopy: (text: string, label: string) => void;
  onSaveSolution: (text: string) => void;
  onBridgeToPrompt?: (context: string) => void;
  onBridgeToAutomation?: (context: string) => void;
  onBridgeToCreatorLab?: (context: string) => void;
  onBridgeToTaskHub?: (context: string) => void;
  onStartSprintFromTask?: (taskTitle: string, minutes: number) => void;
  onToastFeedback?: (label: string) => void;
}) {
  const { lang, t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const [copiedSheets, setCopiedSheets] = useState(false);

  const getRichExportContent = (tId: string, tName: string, text: string) => {
    const timeStr = new Date().toLocaleString(lang === "en" ? "en-US" : "id-ID", { dateStyle: "full", timeStyle: "short" });
    if (tId === "prompting") {
      if (lang === "en") {
        return `===========================================================
SATSETIFY - MASTER PROMPT & USAGE GUIDE
===========================================================
Sat-Set Feature : ${tName}
Timestamp       : ${timeStr}

📌 READY-TO-USE PROMPT FORMULA:
-----------------------------------------------------------
${text}
-----------------------------------------------------------

💡 TUTORIAL & HOW TO USE THIS PROMPT (STEP-BY-STEP):
1. 📋 Copy the entire prompt formula above.
2. 🌐 Open your preferred AI engine (ChatGPT, Claude, Google Gemini, Midjourney, Flux, ElevenLabs, v0, etc.).
3. 💬 Paste the prompt formula into the AI message input.
4. ✏️ Customize any sections inside square brackets [ ... ] to fit your specific project data or preferences if needed.
5. Press Enter / Send to execute optimal results using industry-standard frameworks.
6. 🔄 Iteration Tip: If you want fresh variations, reply with: "Create 3 alternative variations from different angles".

✨ Auto-generated by SatSetify Studio
===========================================================`;
      }
      return `===========================================================
SATSETIFY - MASTER PROMPT & PANDUAN CARA PENGGUNAAN
===========================================================
Fitur Sat-Set : ${tName}
Waktu : ${timeStr}

📌 FORMULA PROMPT SIAP PAKAI:
-----------------------------------------------------------
${text}
-----------------------------------------------------------

💡 TUTORIAL & CARA PENGGUNAAN PROMPT (STEP-BY-STEP):
1. 📋 Salin (Copy) seluruh formula prompt di atas.
2. 🌐 Buka AI pilihan Anda (ChatGPT, Claude, Google Gemini, Midjourney, Flux, ElevenLabs, v0, dsb).
3. 💬 Tempel (Paste) formula prompt ke kolom input pesan AI.
4. ✏️ Kustomisasi Bagian Dalam Kurung Siku [ ... ] sesuai data spesifik / preferensi proyek Anda jika diperlukan.
5. Tekan Enter / Send untuk mengeksekusi hasil optimal dengan framework standar industri.
6. 🔄 Tips Iterasi: Jika ingin variasi baru, ketikkan: "Buatkan 3 alternatif variasi lain dengan sudut pandang berbeda".

✨ Dihasilkan otomatis oleh SatSetify Studio
===========================================================`;
    }

    if (tId === "dashboard") {
      if (lang === "en") {
        return `===========================================================
📊 SATSETIFY - SAT-SET TASK HUB & PRIORITY WORKBOOK
===========================================================
Sat-Set Feature : ${tName}
Timestamp       : ${timeStr}

📌 SYSTEM STRUCTURE & TASK MATRIX:
-----------------------------------------------------------
${text}
-----------------------------------------------------------

💡 USAGE & INTEGRATION GUIDE:
1. Copy the task matrix into Google Sheets / Notion / Trello.
2. Export your priority schedule to Google Calendar or download the .ics file.
3. Use the "Formula Prompt Set" feature if any task needs instant AI execution.

✨ Auto-generated by SatSetify Studio
===========================================================`;
      }
      return `===========================================================
📊 SATSETIFY - SAT-SET TASK HUB & WORKBOOK PRIORITAS
===========================================================
Fitur Sat-Set : ${tName}
Waktu : ${timeStr}

📌 STRUKTUR SISTEM & TASK MATRIX:
-----------------------------------------------------------
${text}
-----------------------------------------------------------

💡 CARA PENGGUNAAN & INTEGRASI:
1. Salin matriks tugas ke Google Sheets / Notion / Trello.
2. Ekspor jadwal prioritas ke Google Calendar atau unduh file .ics.
3. Gunakan Fitur Sat-Set "Racik Formula Prompt" jika ada tugas yang butuh pengerjaan instan oleh AI.

✨ Dihasilkan otomatis oleh SatSetify Studio
===========================================================`;
    }

    if (tId === "automation") {
      if (lang === "en") {
        return `===========================================================
⚡ SATSETIFY - AUTOMATION BLUEPRINT & SYSTEM INTEGRATION
===========================================================
Sat-Set Feature : ${tName}
Timestamp       : ${timeStr}

📌 WORKFLOW BLUEPRINT:
-----------------------------------------------------------
${text}
-----------------------------------------------------------

💡 IMPLEMENTATION & SETUP GUIDE:
1. Open your preferred automation platform (Make.com, Zapier, n8n, or Pipedream).
2. Create a new Scenario and configure the Trigger according to the blueprint above.
3. Connect the Action apps and test the data payload.
4. Activate the workflow and monitor execution logs regularly.

✨ Auto-generated by SatSetify Studio
===========================================================`;
      }
      return `===========================================================
⚡ SATSETIFY - BLUEPRINT OTOMASI & INTEGRASI SISTEM
===========================================================
Fitur Sat-Set : ${tName}
Waktu : ${timeStr}

📌 BLUEPRINT WORKFLOW:
-----------------------------------------------------------
${text}
-----------------------------------------------------------

💡 CARA IMPLEMENTASI & SETUP:
1. Buka platform otomasi pilihan Anda (Make.com, Zapier, n8n, atau Pipedream).
2. Buat Scenario baru dan atur Trigger sesuai rancangan di atas.
3. Hubungkan Action apps dan lakukan testing payload data.
4. Aktifkan workflow dan pantau log eksekusi secara berkala.

✨ Dihasilkan otomatis oleh SatSetify Studio
===========================================================`;
    }

    return text;
  };

  const handleCopyClick = () => {
    const formatted = getRichExportContent(templateId, templateName, apiResult);
    onCopy(formatted, t("Prompt & Panduan Disalin ke Clipboard! 📋", "Prompt & Guide Copied to Clipboard! 📋"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Google Sheets Direct Opener & TSV Copier
  const handleOpenGoogleSheets = () => {
    const tsv = extractTableAsTSV(apiResult);
    const contentToCopy = tsv || apiResult;
    navigator.clipboard.writeText(contentToCopy);
    setCopiedSheets(true);
    if (onToastFeedback) {
      onToastFeedback(t("📊 Data Tabel Disalin! Siap Paste (Ctrl+V) di Google Sheets Baru.", "📊 Table Data Copied! Ready to Paste (Ctrl+V) into New Google Sheets."));
    }
    setTimeout(() => setCopiedSheets(false), 3000);
    void openExternalUrl("https://docs.google.com/spreadsheets/d/create");
  };

  // Copy TSV Format
  const handleCopyTSV = () => {
    const tsv = extractTableAsTSV(apiResult);
    if (!tsv) {
      onCopy(apiResult, t("Teks Berhasil Disalin! 📋", "Text Copied Successfully! 📋"));
      return;
    }
    navigator.clipboard.writeText(tsv);
    if (onToastFeedback) {
      onToastFeedback(t("📋 Format Google Sheets (TSV) Disalin! Siap Paste ke Sheets.", "📋 Google Sheets (TSV) Format Copied! Ready to Paste into Sheets."));
    }
  };

  // Download CSV
  const handleDownloadCSVClick = () => {
    const csv = extractTableAsCSV(apiResult);
    if (!csv) {
      onDownloadTXT("satset_tasks.txt", apiResult);
      return;
    }
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SatSet_Tasks_${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (onToastFeedback) {
      onToastFeedback(t("📥 File CSV berhasil diunduh!", "📥 CSV file downloaded successfully!"));
    }
  };

  // Google Calendar Link Opener
  const handleOpenGoogleCalendar = () => {
    // Extract first meaningful task from result
    const lines = apiResult.split("\n").filter(l => l.trim().length > 0);
    const taskLine = lines.find(l => l.includes("|") && !l.includes("---") && !l.toLowerCase().includes("tugas") && !l.toLowerCase().includes("task") && !l.toLowerCase().includes("kuadran")) || lines[0] || t("Tugas Prioritas Sat-Set", "Sat-Set Priority Task");
    const cleanedTitle = taskLine.replace(/[|*#`]/g, " ").trim().slice(0, 50) || t("Eksekusi Tugas Prioritas SatSet", "Execute SatSet Priority Task");
    const url = generateGoogleCalendarUrl(cleanedTitle, apiResult, 50);
    void openExternalUrl(url);
    if (onToastFeedback) {
      onToastFeedback(t("📅 Membuka Google Calendar Event...", "📅 Opening Google Calendar Event..."));
    }
  };

  // Download universal iCalendar (.ics)
  const handleDownloadICalClick = () => {
    const lines = apiResult.split("\n").filter(l => l.trim().length > 0);
    const taskLine = lines.find(l => l.includes("|") && !l.includes("---") && !l.toLowerCase().includes("tugas") && !l.toLowerCase().includes("task")) || lines[0] || t("Tugas Prioritas Sat-Set", "Sat-Set Priority Task");
    const cleanedTitle = taskLine.replace(/[|*#`]/g, " ").trim().slice(0, 50) || t("Eksekusi Tugas Prioritas SatSet", "Execute SatSet Priority Task");
    
    const icsContent = generateICalendarFile(cleanedTitle, apiResult, 50);
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SatSet_Calendar_Reminder.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (onToastFeedback) {
      onToastFeedback(t("🗓️ File Kalender (.ics) berhasil diunduh! Siap dibuka di Calendar App.", "🗓️ Calendar (.ics) file downloaded! Ready to open in your Calendar App."));
    }
  };

  const theme = templateId === "dashboard"
    ? {
        title: t("Hasil Task Set Hub & Matrix Prioritas", "Task Set Hub & Priority Matrix Result"),
        badge: "TASK STRATEGIST • SAT-SET HUB",
        border: "border-amber-500/40",
        shadow: "shadow-[0_0_40px_-10px_rgba(245,158,11,0.2)]",
        headerBg: "bg-amber-950/40 border-amber-500/30 text-amber-300",
        btnHover: "hover:bg-amber-500 hover:text-slate-950",
        headingColor: "text-amber-400",
        strongColor: "text-amber-300 bg-amber-950/40 border border-amber-500/20",
        bulletBg: "bg-amber-400",
        blockquoteBorder: "border-amber-400 bg-amber-950/40 text-amber-200"
      }
    : templateId === "prompting"
    ? {
        title: t("Hasil Master Pro MD. Formula Prompt Set", "Master Pro MD. Formula Prompt Set Result"),
        badge: "",
        border: "border-sky-500/40",
        shadow: "shadow-[0_0_40px_-10px_rgba(14,165,233,0.2)]",
        headerBg: "bg-sky-950/40 border-sky-500/30 text-sky-300",
        btnHover: "hover:bg-sky-500 hover:text-slate-950",
        headingColor: "text-sky-400",
        strongColor: "text-sky-300 bg-sky-950/40 border border-sky-500/20",
        bulletBg: "bg-sky-400",
        blockquoteBorder: "border-sky-400 bg-sky-950/40 text-sky-200"
      }
    : {
        title: t("Hasil Blueprint & Workflow Otomasi AI", "AI Automation Blueprint & Workflow Result"),
        badge: "PERSONA 03 • AUTOMATION ARCHITECT",
        border: "border-teal-500/40",
        shadow: "shadow-[0_0_40px_-10px_rgba(20,184,166,0.2)]",
        headerBg: "bg-teal-500/10 border-teal-500/30 text-teal-300",
        btnHover: "hover:bg-teal-500 hover:text-slate-950",
        headingColor: "text-teal-400",
        strongColor: "text-teal-300 bg-teal-500/10 border border-teal-500/20",
        bulletBg: "bg-teal-400",
        blockquoteBorder: "border-teal-400 bg-teal-500/10 text-teal-200"
      };

  const customMarkdownComponents = {
    h1: ({ children }: any) => (
      <h1 className={`text-lg sm:text-xl font-display font-bold ${theme.headingColor} mt-6 mb-3 pb-2 border-b border-slate-800 flex items-center gap-2`}>
        {children}
      </h1>
    ),
    h2: ({ children }: any) => (
      <h2 className={`text-base sm:text-lg font-display font-bold ${theme.headingColor} mt-5 mb-2.5 pb-1 border-b border-slate-800/70 flex items-center gap-2`}>
        {children}
      </h2>
    ),
    h3: ({ children }: any) => (
      <h3 className={`text-sm sm:text-base font-display font-bold ${theme.headingColor} mt-4 mb-2`}>
        {children}
      </h3>
    ),
    h4: ({ children }: any) => (
      <h4 className="text-xs sm:text-sm font-bold text-slate-100 mt-3 mb-1.5">
        {children}
      </h4>
    ),
    p: ({ children }: any) => (
      <p className="text-slate-200 text-sm sm:text-[15px] leading-relaxed sm:leading-loose mb-4 font-sans tracking-wide">
        {children}
      </p>
    ),
    strong: ({ children }: any) => (
      <strong className={`font-semibold px-1.5 py-0.5 rounded text-xs sm:text-sm ${theme.strongColor}`}>
        {children}
      </strong>
    ),
    em: ({ children }: any) => (
      <em className="text-slate-300 italic font-sans">
        {children}
      </em>
    ),
    ul: ({ children }: any) => (
      <ul className="space-y-2.5 mb-5 pl-1 text-slate-200 text-sm sm:text-[15px] leading-relaxed">
        {children}
      </ul>
    ),
    ol: ({ children }: any) => (
      <ol className="space-y-2.5 mb-5 pl-5 list-decimal text-slate-200 text-sm sm:text-[15px] leading-relaxed">
        {children}
      </ol>
    ),
    li: ({ children }: any) => (
      <li className="flex items-start gap-2.5">
        <span className={`w-2 h-2 rounded-full ${theme.bulletBg} mt-2 shrink-0 shadow-sm`}></span>
        <div className="flex-1 text-slate-200 text-sm sm:text-[15px] leading-relaxed font-sans">{children}</div>
      </li>
    ),
    blockquote: ({ children }: any) => (
      <blockquote className={`my-5 p-4 rounded-r-2xl border-l-4 ${theme.blockquoteBorder} font-sans shadow-sm`}>
        {children}
      </blockquote>
    ),
    pre: ({ children }: any) => {
      // In react-markdown, fenced code blocks are wrapped by pre.
      // We pass through children so the code component can render cleanly without invalid pre-in-p or div-in-pre nesting.
      return <>{children}</>;
    },
    code: ({ className, children, ...props }: any) => {
      const match = /language-(\w+)/.exec(className || '');
      const strContent = String(children);
      const isCodeBlock = Boolean(match || strContent.includes('\n'));

      if (!isCodeBlock) {
        return (
          <code className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-emerald-300 font-mono text-xs sm:text-sm" {...props}>
            {children}
          </code>
        );
      }

      const rawCode = strContent.replace(/\n$/, '');
      const langName = match ? match[1].toUpperCase() : 'TEMPLATE / BLUEPRINT CODE';

      return (
        <div className="my-5 rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shadow-2xl relative group">
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-2 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {langName}
            </span>
            <button
              type="button"
              onClick={() => onCopy(rawCode, t('Kode Berhasil Disalin! 📋', 'Code Copied Successfully! 📋'))}
              className="px-2.5 py-1 rounded bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-300 text-[11px] transition-all flex items-center gap-1 cursor-pointer font-sans"
            >
              <Copy className="w-3 h-3" />
              <span>Copy Code</span>
            </button>
          </div>
          <div className="p-4 sm:p-5 overflow-x-auto text-xs sm:text-sm font-mono text-emerald-300 leading-relaxed bg-slate-950 whitespace-pre">
            <code>{children}</code>
          </div>
        </div>
      );
    },
    table: ({ children }: any) => (
      <div className="my-6 overflow-x-auto rounded-2xl border border-slate-800 shadow-2xl bg-slate-950/90">
        <table className="w-full text-left border-collapse text-xs sm:text-sm font-sans">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }: any) => (
      <thead className="bg-slate-900 border-b border-slate-800 text-slate-100 font-bold">
        {children}
      </thead>
    ),
    tbody: ({ children }: any) => (
      <tbody className="divide-y divide-slate-800/80 text-slate-200">
        {children}
      </tbody>
    ),
    tr: ({ children }: any) => (
      <tr className="hover:bg-slate-900/50 transition-colors">
        {children}
      </tr>
    ),
    th: ({ children }: any) => (
      <th className="p-3.5 sm:p-4 font-bold text-slate-100 border-r border-slate-800/80 last:border-r-0">
        {children}
      </th>
    ),
    td: ({ children }: any) => (
      <td className="p-3.5 sm:p-4 border-r border-slate-800/50 last:border-r-0 text-slate-200 leading-relaxed">
        {children}
      </td>
    ),
    hr: () => (
      <hr className="my-6 border-slate-800" />
    )
  };

  return (
    <div className="mt-6 space-y-4 animate-fade-in text-left">
      {/* Readable Header Bar */}
      <div className={`p-4 sm:p-5 rounded-2xl bg-slate-900/90 border ${theme.border} ${theme.shadow} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl ${theme.headerBg} flex items-center justify-center font-bold shrink-0 shadow-md`}>
            {templateId === "dashboard" && <LayoutDashboard className="w-5 h-5" />}
            {templateId === "prompting" && <Code2 className="w-5 h-5" />}
            {templateId === "automation" && <Zap className="w-5 h-5" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-slate-100 text-sm sm:text-base">{theme.title}</h3>
              {theme.badge && <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono border ${theme.headerBg}`}>{theme.badge}</span>}
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">{t("Format Teks Ditata Nyaman Dibaca & Siap Ekspor / Copy-Paste", "Cleanly Formatted Text Ready for Reading & Export / Copy-Paste")}</p>
          </div>
        </div>

        {/* Action Controls Bar - Concise Labels */}
        <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
          <button
            type="button"
            onClick={handleCopyClick}
            className={`px-3.5 py-1.5 bg-slate-800 ${theme.btnHover} text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm`}
            title={t("Salin Output & Tutorial Penggunaan", "Copy Output & Usage Tutorial")}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? t("Disalin!", "Copied!") : t("Salin", "Copy")}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const formatted = getRichExportContent(templateId, templateName, apiResult);
              onDownloadPDF(t(`Hasil Output & Panduan - ${templateName}`, `Output & Guide - ${templateName}`), `SatSetify_${templateId}.pdf`, formatted);
            }}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title={t("Unduh Berkas Format PDF Lengkap", "Download Full PDF File")}
          >
            <FileText className="w-3.5 h-3.5 text-red-400" />
            <span>PDF</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const formatted = getRichExportContent(templateId, templateName, apiResult);
              onDownloadTXT(`SatSetify_${templateId}.txt`, formatted);
            }}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title={t("Unduh Berkas Format TXT Lengkap", "Download Full TXT File")}
          >
            <FileType className="w-3.5 h-3.5 text-emerald-400" />
            <span>TXT</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const formatted = getRichExportContent(templateId, templateName, apiResult);
              onSaveSolution(formatted);
            }}
            className="px-3.5 py-1.5 bg-slate-800 hover:bg-pink-500 hover:text-slate-950 text-slate-200 text-xs font-bold rounded-xl border border-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
            title={t("Simpan Hasil Ke Portofolio", "Save Result to Portfolio")}
          >
            <Bookmark className="w-3.5 h-3.5 text-pink-400" />
            <span>{t("Simpan", "Save")}</span>
          </button>
        </div>
      </div>

      {/* Main Output Box with High Readability Design */}
      <div className={`p-6 sm:p-8 rounded-2xl bg-slate-950/95 border ${theme.border} ${theme.shadow} min-h-[220px] text-left transition-all relative overflow-hidden`}>
        {errorMsg ? (
          <div className="text-red-400 flex items-start gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl">
            <Info className="w-5 h-5 mt-0.5 shrink-0" />
            <div>
              <div className="font-bold text-sm mb-1">{t("Terjadi Kesalahan Eksekusi:", "Execution Error Occurred:")}</div>
              <p className="text-xs text-red-300 leading-relaxed">{errorMsg}</p>
            </div>
          </div>
        ) : (
          <div>
            <div className="font-sans text-slate-200 text-sm sm:text-base leading-relaxed tracking-normal">
              <Markdown components={customMarkdownComponents}>{apiResult}</Markdown>
            </div>

            {/* Tutorial & Cara Penggunaan Prompt Box */}
            {templateId === "prompting" && apiResult && (
              <div className="mt-8 pt-6 border-t border-sky-500/20 bg-sky-950/30 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8 p-6 sm:p-8 rounded-b-3xl space-y-4">
                <div className="flex items-center gap-2 text-sky-300 font-bold text-xs sm:text-sm">
                  <Sparkles className="w-4 h-4 text-sky-400" />
                  <span>{t("Tutorial & Cara Penggunaan Prompt:", "Prompt Tutorial & Usage Guide:")}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-300">
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-sky-500/20 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-sky-400 uppercase">{t("Langkah 1", "Step 1")}</span>
                    <p className="font-semibold text-slate-100">{t("Salin Formula Prompt", "Copy Prompt Formula")}</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {lang === "en" ? (
                        <>Click the <strong className="text-sky-300">Copy</strong> button at the top right to copy the full formula along with the step-by-step tutorial.</>
                      ) : (
                        <>Klik tombol <strong className="text-sky-300">Salin</strong> di kanan atas untuk menyalin seluruh formula beserta tutorial step-by-step.</>
                      )}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-sky-500/20 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-sky-400 uppercase">{t("Langkah 2", "Step 2")}</span>
                    <p className="font-semibold text-slate-100">{t("Tempel di AI Target", "Paste in Target AI")}</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{t("Buka Flux, Seedream, Midjourney, ChatGPT, Claude, atau ElevenLabs lalu tempel prompt.", "Open Flux, Seedream, Midjourney, ChatGPT, Claude, or ElevenLabs and paste the prompt.")}</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-900/90 border border-sky-500/20 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-sky-400 uppercase">{t("Langkah 3", "Step 3")}</span>
                    <p className="font-semibold text-slate-100">{t("Eksekusi & Hasil Siap", "Execute & Get Results")}</p>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      {lang === "en" ? (
                        <>Adjust parameters in brackets <code className="text-sky-300">[ ... ]</code> if needed, then press Enter for the best output!</>
                      ) : (
                        <>Sesuaikan parameter dalam kurung <code className="text-sky-300">[ ... ]</code> bila perlu, lalu tekan Enter untuk hasil terbaik!</>
                      )}
                    </p>
                  </div>
                </div>

                {/* 1-CLICK INTEGRATION RECOMMENDATION */}
                {apiResult && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-purple-950/60 via-slate-900/90 to-sky-950/50 border border-purple-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl">
                    <div className="space-y-1">
                      <h4 className="font-display font-bold text-sm sm:text-base text-slate-100 flex items-center gap-2">
                        <span>
                          {promptCategory === "marketing" || promptCategory === "universal"
                            ? t("Susun Jadwal di Task Set Hub", "Schedule in Task Set Hub")
                            : t("Eksekusi di Creator Lab Set", "Execute in Creator Lab Set")}
                        </span>
                      </h4>
                      <p className="text-xs text-slate-400">
                        {promptCategory === "marketing" || promptCategory === "universal"
                          ? t("Alihkan rencana aksi / formula strategi ini ke Task Set Hub untuk otomatis dibuatkan Matrix Prioritas & Jadwal Eksekusi.", "Send this action plan / strategy formula to Task Set Hub to auto-generate a Priority Matrix & Execution Schedule.")
                          : apiResult.toLowerCase().match(/gambar|visual|foto|image/i)
                          ? t("Alihkan rancangan ini ke Creator Lab Set ➔ Mode 'Image/Foto/Visual'.", "Send this design to Creator Lab Set ➔ 'Image/Photo/Visual' Mode.")
                          : apiResult.toLowerCase().match(/video|script|kreator|konten/i)
                          ? t("Alihkan rancangan ini ke Creator Lab Set untuk pengembangan visual.", "Send this concept to Creator Lab Set for visual development.")
                          : t("Alihkan rancangan ini langsung ke Creator Lab Set untuk pembuatan aset visual.", "Send this concept straight to Creator Lab Set for visual asset production.")}
                      </p>
                    </div>
                    {promptCategory === "marketing" || promptCategory === "universal" ? (
                      <button
                        type="button"
                        onClick={() => {
                          if (onBridgeToTaskHub) {
                            onBridgeToTaskHub(apiResult);
                          }
                        }}
                        className="px-4 py-2.5 bg-gradient-to-r from-amber-500 via-amber-400 to-orange-400 hover:from-amber-400 hover:to-orange-300 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 shrink-0 cursor-pointer active:scale-95"
                      >
                        <Sparkles className="w-4 h-4 text-slate-950" />
                        <span>{t("Buka di Task Hub", "Open in Task Hub")}</span>
                        <ArrowRight className="w-4 h-4 text-slate-950" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (onBridgeToCreatorLab) {
                            onBridgeToCreatorLab(apiResult);
                          }
                        }}
                        className="px-4 py-2.5 bg-gradient-to-r from-purple-500 via-purple-400 to-indigo-400 hover:from-purple-400 hover:to-indigo-300 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 shrink-0 cursor-pointer active:scale-95"
                      >
                        <Sparkles className="w-4 h-4 text-slate-950" />
                        <span>Let's Create</span>
                        <ArrowRight className="w-4 h-4 text-slate-950" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* SAT-SET TASK HUB: ADVANCED 1-CLICK INTEGRATION BAR */}
            {templateId === "dashboard" && apiResult && (
              <div className="mt-8 pt-6 border-t border-amber-500/20 bg-gradient-to-b from-amber-950/20 to-slate-950/80 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8 p-6 sm:p-8 rounded-b-3xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-xs sm:text-sm">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>{t("Integrasi Sat-Set Eksekusi (Google Sheets, Calendar & Otomasi):", "Sat-Set Execution Integration (Google Sheets, Calendar & Automation):")}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{t("1-Klik Langsung Terhubung", "1-Click Direct Connect")}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Google Sheets Action */}
                  <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-amber-500/30 flex flex-col justify-between gap-3 shadow-md">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase flex items-center gap-1">
                          <FileSpreadsheet className="w-3 h-3" />
                          Google Sheets
                        </span>
                        <span className="text-[9px] bg-emerald-500/15 text-emerald-300 px-1.5 py-0.5 rounded font-mono">TSV Auto</span>
                      </div>
                      <p className="font-semibold text-xs text-slate-100">{t("Buka di Google Sheets", "Open in Google Sheets")}</p>
                      <p className="text-[11px] text-slate-400 leading-snug">{t("Salin tabel matrix & langsung buat spreadsheet baru di tab baru.", "Copy matrix table & create a new spreadsheet in a new tab.")}</p>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={handleOpenGoogleSheets}
                        className="flex-1 py-2 px-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <span>{copiedSheets ? t("Disalin! Buka...", "Copied! Open...") : t("Buka Sheets", "Open Sheets")}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyTSV}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs rounded-xl border border-slate-700 transition-all cursor-pointer"
                        title={t("Salin Format TSV", "Copy TSV Format")}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Google Calendar Action */}
                  <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-sky-500/30 flex flex-col justify-between gap-3 shadow-md">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-sky-400 uppercase flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" />
                          Google &amp; App Cal
                        </span>
                        <span className="text-[9px] bg-sky-500/15 text-sky-300 px-1.5 py-0.5 rounded font-mono">{t("Jadwal", "Schedule")}</span>
                      </div>
                      <p className="font-semibold text-xs text-slate-100">{t("Set Jadwal Kalender", "Set Calendar Schedule")}</p>
                      <p className="text-[11px] text-slate-400 leading-snug">{t("Masukkan jadwal tugas Q1 / Deep Work ke Google Calendar atau unduh file .ics.", "Add Q1 / Deep Work tasks to Google Calendar or download a .ics file.")}</p>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={handleOpenGoogleCalendar}
                        className="flex-1 py-2 px-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <span>Google Cal</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadICalClick}
                        className="py-2 px-2.5 bg-slate-800 hover:bg-slate-700 text-sky-300 text-xs font-semibold rounded-xl border border-slate-700 transition-all cursor-pointer"
                        title={t("Unduh file .ics universal", "Download universal .ics file")}
                      >
                        <span>.ICS</span>
                      </button>
                    </div>
                  </div>

                  {/* Workflow Otomasi Bridge Action */}
                  <div className="p-3.5 rounded-2xl bg-slate-900/90 border border-teal-500/30 flex flex-col justify-between gap-3 shadow-md">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold text-teal-400 uppercase flex items-center gap-1">
                          <Zap className="w-3 h-3" />
                          {t("Workflow Otomasi", "Automation Workflow")}
                        </span>
                        <span className="text-[9px] bg-teal-500/15 text-teal-300 px-1.5 py-0.5 rounded font-mono">No-Code</span>
                      </div>
                      <p className="font-semibold text-xs text-slate-100">{t("Bikin Alur Otomasi", "Build Automation Flow")}</p>
                      <p className="text-[11px] text-slate-400 leading-snug">{t("Rancang skenario Make/Zapier/Sheets otomatis untuk tugas berulang.", "Design automated Make/Zapier/Sheets scenarios for recurring tasks.")}</p>
                    </div>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (onBridgeToAutomation) {
                            onBridgeToAutomation(apiResult);
                          }
                        }}
                        className="w-full py-2 px-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                      >
                        <Zap className="w-3.5 h-3.5" />
                        <span>{t("Kirim ke Otomasi", "Send to Automation")}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Additional CSV, Calendar & Quick Sprint Start Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-500/20 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400">{t("Mulai Eksekusi Langsung:", "Start Direct Execution:")}</span>
                    <button
                      type="button"
                      onClick={() => {
                        if (onStartSprintFromTask) {
                          onStartSprintFromTask(t("Eksekusi Tugas Matrix Prioritas", "Priority Matrix Task Execution"), 25);
                        }
                        if (onToastFeedback) {
                          onToastFeedback(t("⏱️ Sprint 25m Dimulai di Atas! Gaspol Sat-Set!", "⏱️ 25m Sprint Started Above! Go Sat-Set!"));
                        }
                      }}
                      className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg border border-amber-500/40 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>{t("Mulai Sprint 25m", "Start 25m Sprint")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (onStartSprintFromTask) {
                          onStartSprintFromTask(t("Deep Work Prioritas", "Priority Deep Work"), 50);
                        }
                        if (onToastFeedback) {
                          onToastFeedback(t("⚡ Deep Work 50m Dimulai di Atas! Gaspol!", "⚡ 50m Deep Work Started Above! Let's Go!"));
                        }
                      }}
                      className="px-2.5 py-1 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 rounded-lg border border-sky-500/40 text-xs font-mono font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Zap className="w-3.5 h-3.5 text-sky-400" />
                      <span>Deep Work 50m</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleDownloadCSVClick}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Table className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{t("Unduh CSV", "Download CSV")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDownloadPDF(t("SatSet Task Hub Matrix", "SatSet Task Hub Matrix"), "SatSet_Tasks_Matrix.pdf")}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg border border-slate-700 text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-red-400" />
                      <span>{t("Unduh PDF", "Download PDF")}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}


interface UnlockedPortalProps {
  transaction: TransactionInfo;
  onBackToLanding: () => void;
  countdown?: number | null;
  onOpenSupportModal?: () => void;
  onOpenInstagramPromo?: () => void;
  theme?: 'dark' | 'light';
  toggleTheme?: () => void;
  onOpenAdminMonitor?: () => void;
  isAdmin?: boolean;
  onUpdateUserName?: (name: string) => void;
}

export default function UnlockedPortal({ 
  transaction, 
  onBackToLanding, 
  countdown, 
  onOpenSupportModal, 
  onOpenInstagramPromo,
  theme = 'dark',
  toggleTheme,
  onOpenAdminMonitor,
  isAdmin,
  onUpdateUserName
}: UnlockedPortalProps) {
  const { lang, t } = useLanguage();
  const localizedTemplates = getTemplates(lang);
  const localizedDomains = getDomains(lang);
  const localizedAiEngines = getAiEngineList(lang);
  const localizedPromptPresets = getPromptPresets(lang);
  const localizedPersonas = getChatbotPersonas(lang);

  const [isChangeCodeModalOpen, setIsChangeCodeModalOpen] = useState(false);

  // Session Expiry Detection
  const isPermanent = 
    isAdminTransaction(transaction) ||
    transaction.paymentMethod === "INTERNAL_ADMIN" ||
    transaction.id.startsWith("SSTF-VIP-") ||
    transaction.id.startsWith("SSTF-PRO-");

  const isExpired = 
    !isPermanent && (
      (countdown !== null && countdown !== undefined && countdown <= 0) ||
      (transaction?.durationSeconds === 0) ||
      (transaction?.expiresAt ? new Date(transaction.expiresAt).getTime() <= Date.now() : false) ||
      (typeof window !== "undefined" && localStorage.getItem("satsetify_expired_" + transaction.id) === "true")
    );

  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [csNotice, setCsNotice] = useState(false);
  
  // Playground States
  const [selectedTemplate, setSelectedTemplate] = useState(() => localizedTemplates.find(tpl => tpl.id === "prompting") || localizedTemplates[0]); // Default to Formula Prompt Set

  useEffect(() => {
    const updatedTemplates = getTemplates(lang);
    setSelectedTemplate(prev => updatedTemplates.find(tpl => tpl.id === prev.id) || updatedTemplates[0]);
  }, [lang]);
  const [userInstructions, setUserInstructions] = useState(() => {
    try {
      const pending = localStorage.getItem("satset_pending_hero_prompt");
      if (pending) {
        localStorage.removeItem("satset_pending_hero_prompt");
        return pending;
      }
    } catch (e) {}
    return "";
  });
  const chatInputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-expand chat textarea height based on content
  useEffect(() => {
    if (chatInputRef.current) {
      chatInputRef.current.style.height = "auto";
      chatInputRef.current.style.height = `${Math.min(chatInputRef.current.scrollHeight, 160)}px`;
    }
  }, [userInstructions]);

  // Automatic reset when trial/session expires
  useEffect(() => {
    if (isExpired) {
      setUserInstructions("");
      setApiResult("");
      setErrorMsg("");
      setIsLoading(false);
    }
  }, [isExpired]);
  const [customContext, setCustomContext] = useState("");
  const [apiResult, setApiResult] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [playgroundRuns, setPlaygroundRuns] = useState(0);

  // Module Specific Flow States
  const [selectedObjective, setSelectedObjective] = useState<string>("tugas-rumah");
  const [selectedFramework, setSelectedFramework] = useState("Eisenhower Matrix");
  const [selectedOptionFocus, setSelectedOptionFocus] = useState("Opsi Taktis & Cepat");
  const [triggerApp, setTriggerApp] = useState("Webhook / Custom API");
  const [actionApp, setActionApp] = useState("Telegram / Email / Notion");
  const [activeIntegrationTab, setActiveIntegrationTab] = useState<'notion' | 'google'>('notion');

  // Focus Sprint & Browser Reminder Timer State
  const [sprintMinutes, setSprintMinutes] = useState(25);
  const [sprintSecondsLeft, setSprintSecondsLeft] = useState(25 * 60);
  const [isSprintRunning, setIsSprintRunning] = useState(false);
  const [sprintTaskName, setSprintTaskName] = useState("Deep Work Sprint");
  const [notificationPermission, setNotificationPermission] = useState<string>(
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default"
  );

  // Pro Prompt Multi-Kreasi Detailed Form States & AI Selection
  const section2PromptRef = useRef<HTMLDivElement>(null);
  const [section2PromptHighlighted, setSection2PromptHighlighted] = useState(false);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [promptCategory, setPromptCategory] = useState<"image" | "creator" | "copywriting" | "marketing" | "voice" | "website" | "universal">("image");
  const [selectedAiTarget, setSelectedAiTarget] = useState<string>("midjourney");
  const [scenarioDropdownOpen, setScenarioDropdownOpen] = useState(false);
  const [dynField1, setDynField1] = useState("");
  const [dynField2, setDynField2] = useState("");
  const [dynField3, setDynField3] = useState("");
  const [dynField4, setDynField4] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [referenceImage, setReferenceImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showDetailedForm, setShowDetailedForm] = useState(true);

  // Pro Prompt Parameter Tuning Pro States (Creator Lab Set style)
  const [promptVisualStyle, setPromptVisualStyle] = useState("foto real");
  const [promptStyleScales, setPromptStyleScales] = useState({
    feminineMasculine: 50,
    abstractGeometric: 50,
    youthAdult: 50,
    playfulFormal: 50,
    modernClassic: 50,
    minimalistComplex: 50,
    luxuryLowend: 50
  });

  // Auto-tune Parameter Tuning Pro sliders silently based on form inputs (tanpa info banner)
  useEffect(() => {
    const combinedText = `${dynField1} ${dynField2} ${dynField3} ${dynField4} ${userInstructions} ${referenceUrl}`.trim().toLowerCase();
    if (!combinedText) return;

    let feminineMasculine = 50;
    let abstractGeometric = 50;
    let youthAdult = 50;
    let playfulFormal = 50;
    let modernClassic = 50;
    let minimalistComplex = 50;
    let luxuryLowend = 50;
    let visualStyle = "foto real";

    if (/(wanita|cewek|feminin|female|skincare|beauty|makeup|hijab|lipstick|baju wanita|pink|cantik|glowing|soft|fashion wanita)/i.test(combinedText)) {
      feminineMasculine = 20;
    } else if (/(pria|cowok|maskulin|male|gentleman|barber|otomotif|motor|mobil|kopi hitam|gym|otot|pakaian pria|dark|bold)/i.test(combinedText)) {
      feminineMasculine = 80;
    }

    if (/(anak|bayi|remaja|gen z|muda|sekolah|kuliah|trend|viral|fun|snack|game|es krim|minuman kekinian)/i.test(combinedText)) {
      youthAdult = 25;
    } else if (/(dewasa|eksekutif|orang tua|properti|investasi|bisnis|karir|suplemen|kesehatan|keluarga|rumah|asuransi)/i.test(combinedText)) {
      youthAdult = 75;
    }

    if (/(santai|lucu|ceria|playful|fun|heboh|humor|anabul|kucing|game|pesta|gembira)/i.test(combinedText)) {
      playfulFormal = 20;
    } else if (/(formal|resmi|profesional|serius|b2b|korporat|dokumen|hukum|medis|dokter|sertifikat|akademik)/i.test(combinedText)) {
      playfulFormal = 80;
    }

    if (/(vintage|klasik|classic|batik|tradisional|retro|kuno|warisan|kopi tubruk|antik)/i.test(combinedText)) {
      modernClassic = 80;
    } else if (/(modern|futuristik|tech|minimalis|ai|gadget|digital|app|canggih|elektronik)/i.test(combinedText)) {
      modernClassic = 20;
    }

    if (/(simple|simpel|minimalis|clean|polos|elegan|studi|sederhana|ringkas)/i.test(combinedText)) {
      minimalistComplex = 20;
    } else if (/(ramai|kompleks|detail|mewah|banyak fitur|spesifikasi|teknologi|ornamen)/i.test(combinedText)) {
      minimalistComplex = 80;
    }

    if (/(mewah|luxury|exclusive|eksklusif|premium|gold|high-end|mahal|sultan|vip|perhiasan)/i.test(combinedText)) {
      luxuryLowend = 20;
    } else if (/(ekonomis|murah|diskon|promo|hemat|terjangkau|merakyat|grosir|obral|gratis)/i.test(combinedText)) {
      luxuryLowend = 80;
    }

    if (/(artistik|artistic|seni|lukisan|estetik|koleksi|galeri|ekspresif|surealis|magis|mimpi|asap|cairan|liquid|dreamy|abstrak)/i.test(combinedText)) {
      abstractGeometric = 25;
    } else if (/(komersial|iklan|ads|jualan|katalog|display|etalase|produk|toko|promo|banner|olshop|e-commerce|marketplace|pos|shopee|tokopedia)/i.test(combinedText)) {
      abstractGeometric = 75;
    }

    if (/(3d|render|animation|animasi|pixar|cgi)/i.test(combinedText)) {
      visualStyle = "3d render";
    } else if (/(vektor|vector|flat design|logo)/i.test(combinedText)) {
      visualStyle = "vector";
    } else if (/(ilustrasi|illustration|lukisan|gambar tangan|anime|comic)/i.test(combinedText)) {
      visualStyle = "ilustrasi";
    }

    setPromptStyleScales({
      feminineMasculine,
      abstractGeometric,
      youthAdult,
      playfulFormal,
      modernClassic,
      minimalistComplex,
      luxuryLowend
    });
    setPromptVisualStyle(visualStyle);
  }, [dynField1, dynField2, dynField3, dynField4, userInstructions, referenceUrl]);

  // User Greeting from Server (Randomized, not adjustable by user)
  const [greetingWord, setGreetingWord] = useState<string>(() => {
    const initialGreetings = lang === "en" ? ["Hi", "Hey", "Hello", "Welcome"] : ["Hai", "Halo", "Hello", "Selamat Datang"];
    return initialGreetings[Math.floor(Math.random() * initialGreetings.length)];
  });

  // Fetch fresh random greeting from server
  useEffect(() => {
    fetch(`/api/satsetify/greeting?lang=${lang}`)
      .then(res => res.json())
      .then(data => {
        if (data && data.greeting) {
          setGreetingWord(data.greeting);
        }
      })
      .catch(() => {});
  }, [lang]);

  // Salutation & Name (Direct in-place inline edit on click, Enter to save)
  const [userSalutation, setUserSalutation] = useState<string>(() => {
    return localStorage.getItem("satset_user_salutation") || (lang === "en" ? "Friend" : "Kak");
  });
  useEffect(() => {
    if (!localStorage.getItem("satset_user_salutation")) {
      setUserSalutation(lang === "en" ? "Friend" : "Kak");
    }
  }, [lang]);
  const [customUserName, setCustomUserName] = useState<string>(() => {
    const saved = localStorage.getItem("satset_custom_user_name");
    if (saved) return saved;
    return transaction.name ? transaction.name.replace(/\s*\([^)]*\)/g, "").trim().split(' ')[0] : "Sobat";
  });

  // Inline editing state for salutation & name
  const [isEditingSalutation, setIsEditingSalutation] = useState(false);
  const [salutationInput, setSalutationInput] = useState("");
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState("");

  // Floating SatSetify service menu state on scroll, layout position & visibility
  const [isScrolledPastMenu, setIsScrolledPastMenu] = useState(false);
  const [floatingMenuPos, setFloatingMenuPos] = useState<'left' | 'right' | 'bottom'>(() => {
    return (localStorage.getItem("satset_floating_menu_pos") as any) || 'bottom';
  });
  const [isFloatingMenuHidden, setIsFloatingMenuHidden] = useState<boolean>(() => {
    return localStorage.getItem("satset_floating_menu_hidden") === "true";
  });
  const serviceMenuRef = useRef<HTMLDivElement>(null);
  const activeServiceRef = useRef<HTMLDivElement>(null);

  // Drag-and-drop state for Floating Glass Menu Dock
  const [isDraggingFloatingMenu, setIsDraggingFloatingMenu] = useState(false);
  const [floatingDragHoverZone, setFloatingDragHoverZone] = useState<'left' | 'right' | 'bottom' | null>(null);
  const floatingDragStartRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);

  const handleFloatingPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    } catch (err) {}
    floatingDragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
  };

  const handleFloatingPointerMove = (e: React.PointerEvent) => {
    if (!floatingDragStartRef.current) return;
    const dx = Math.abs(e.clientX - floatingDragStartRef.current.x);
    const dy = Math.abs(e.clientY - floatingDragStartRef.current.y);
    if (dx > 4 || dy > 4) {
      floatingDragStartRef.current.moved = true;
      setIsDraggingFloatingMenu(true);

      const w = window.innerWidth;
      if (e.clientX < w * 0.28) {
        setFloatingDragHoverZone('left');
      } else if (e.clientX > w * 0.72) {
        setFloatingDragHoverZone('right');
      } else {
        setFloatingDragHoverZone('bottom');
      }
    }
  };

  const handleFloatingPointerUp = (e: React.PointerEvent) => {
    if (!floatingDragStartRef.current) return;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    } catch (err) {}

    if (floatingDragStartRef.current.moved && floatingDragHoverZone) {
      setFloatingMenuPos(floatingDragHoverZone);
      localStorage.setItem("satset_floating_menu_pos", floatingDragHoverZone);
      const label = floatingDragHoverZone === 'left' ? t('Kiri', 'Left') : floatingDragHoverZone === 'right' ? t('Kanan', 'Right') : t('Bawah', 'Bottom');
      setCopiedText(t(`📍 Menu dipindahkan ke ${label}`, `📍 Menu moved to ${label}`));
      setTimeout(() => setCopiedText(null), 1600);
    }

    floatingDragStartRef.current = null;
    setIsDraggingFloatingMenu(false);
    setFloatingDragHoverZone(null);
  };

  const handleFloatingPointerCancel = () => {
    floatingDragStartRef.current = null;
    setIsDraggingFloatingMenu(false);
    setFloatingDragHoverZone(null);
  };

  useEffect(() => {
    const handleScroll = () => {
      if (!serviceMenuRef.current) return;
      const rect = serviceMenuRef.current.getBoundingClientRect();
      setIsScrolledPastMenu(rect.bottom < 80);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Creator Lab Integration State from other modules
  const [creatorLabContext, setCreatorLabContext] = useState("");
  const [creatorLabProductName, setCreatorLabProductName] = useState("");
  const [creatorLabProductBenefit, setCreatorLabProductBenefit] = useState("");

  // Chatbot Multi-Persona & Session History State (PRO / VIP Features)
  const [selectedPersonaId, setSelectedPersonaId] = useState<ChatbotPersonaId>(() => {
    try {
      const pendingPersona = localStorage.getItem("satset_pending_hero_persona");
      if (pendingPersona && ['default', 'logic', 'hope', 'grounded', 'tough_love'].includes(pendingPersona)) {
        localStorage.removeItem("satset_pending_hero_persona");
        return pendingPersona as ChatbotPersonaId;
      }
    } catch (e) {}
    return 'default';
  });
  const [isMobileChatSidebarOpen, setIsMobileChatSidebarOpen] = useState(false);
  const [isMobilePersonaModalOpen, setIsMobilePersonaModalOpen] = useState(false);
  const [isMobileHistoryModalOpen, setIsMobileHistoryModalOpen] = useState(false);
  const [isMobileAllActionsMenuOpen, setIsMobileAllActionsMenuOpen] = useState(false);

  // Initialize Chat Sessions from localStorage
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem("satsetify_chat_sessions");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {}
    const initialSession: ChatSession = {
      id: "session-init-" + Date.now(),
      title: t("Sesi Teman Curhat & Solusi", "Confidant & Solution Session"),
      personaId: "default",
      messages: lang === "en" ? [
        {
          sender: 'assistant',
          text: "Hey there! I'm YourSatSet, your loyal companion 💕",
          time: "YourSatSet"
        },
        {
          sender: 'assistant',
          text: "Anything on your mind or going on today? Just write it below—I'm right here ready to listen... ✨🌸",
          time: "YourSatSet"
        }
      ] : [
        {
          sender: 'assistant',
          text: "Halo Kak! Aku YourSatSet, teman setia kamu 💕",
          time: "YourSatSet"
        },
        {
          sender: 'assistant',
          text: "Ada cerita atau hal yang lagi kamu alami hari ini? Tulis aja langsung di bawah, aku di sini siap mendengarkan kamu... ✨🌸",
          time: "YourSatSet"
        }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    return [initialSession];
  });

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    return chatSessions[0]?.id || "session-1";
  });

  // Left Sidebar active tab ('persona' or 'history')
  const [sidebarActiveTab, setSidebarActiveTab] = useState<'persona' | 'history'>('persona');

  // Burger menu accordion states
  const [burgerOpenSection, setBurgerOpenSection] = useState<{ persona: boolean; tools: boolean; topics: boolean }>({
    persona: false,
    tools: false,
    topics: false
  });

  const [historySearchQuery, setHistorySearchQuery] = useState("");

  // Floating anchored history popover state and ref
  const [isHistoryDropdownOpen, setIsHistoryDropdownOpen] = useState(false);
  const historyDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      // Only close if click target is outside historyDropdownRef AND target is still present in document body (not deleted)
      if (
        historyDropdownRef.current &&
        !historyDropdownRef.current.contains(target) &&
        document.body.contains(target)
      ) {
        setIsHistoryDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'assistant'; text: string; time: string; serviceSuggestion?: 'prompting' | 'dashboard' | 'automation' | 'creator-lab' | null }>>(() => {
    return chatSessions[0]?.messages || (lang === "en" ? [
      {
        sender: 'assistant',
        text: "Hey there! I'm YourSatSet, your loyal companion 💕",
        time: "YourSatSet"
      },
      {
        sender: 'assistant',
        text: "Anything on your mind or going on today? Just write it below—I'm right here ready to listen... ✨🌸",
        time: "YourSatSet"
      }
    ] : [
      {
        sender: 'assistant',
        text: "Halo Kak! Aku YourSatSet, teman setia kamu 💕",
        time: "YourSatSet"
      },
      {
        sender: 'assistant',
        text: "Ada cerita atau hal yang lagi kamu alami hari ini? Tulis aja langsung di bawah, aku di sini siap mendengarkan kamu... ✨🌸",
        time: "YourSatSet"
      }
    ]);
  });

  // Chat auto-scroll anchors & behavior
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const chatMessagesContainerRef = useRef<HTMLDivElement>(null);
  const [isChatScrolledUp, setIsChatScrolledUp] = useState(false);
  const hasUserInteractedRef = useRef(false);

  const handleChatScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const isNearBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 70;
    setIsChatScrolledUp(!isNearBottom);
  };

  const scrollToChatBottom = (behavior: ScrollBehavior = "smooth") => {
    setIsChatScrolledUp(false);
    if (chatMessagesContainerRef.current) {
      try {
        chatMessagesContainerRef.current.scrollTo({
          top: chatMessagesContainerRef.current.scrollHeight,
          behavior: behavior === "smooth" ? "smooth" : "auto"
        });
      } catch (e) {
        chatMessagesContainerRef.current.scrollTop = chatMessagesContainerRef.current.scrollHeight;
      }
    }
  };

  useEffect(() => {
    // Internal container scroll only on chat message updates
    scrollToChatBottom("auto");
    const timer = setTimeout(() => scrollToChatBottom("smooth"), 40);
    return () => clearTimeout(timer);
  }, [chatMessages, isLoading]);

  const handleSelectService = (temp: typeof TEMPLATES[0]) => {
    if (temp.id === "ecommerce-set") {
      void openExternalUrl("https://share.gemini.google/1Q167C3GkkPj");
      return;
    }
    setSelectedTemplate(temp);
    setUserInstructions("");
    setApiResult("");

    requestAnimationFrame(() => {
      if (activeServiceRef.current) {
        const headerOffset = 80;
        const elementPosition = activeServiceRef.current.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior: "smooth"
        });
      }
    });
  };

  // Current session & persona helpers
  const activeSession = chatSessions.find(s => s.id === activeSessionId) || chatSessions[0];
  const activePersona = localizedPersonas.find(p => p.id === selectedPersonaId) || localizedPersonas[0];

  // Sync untouched initial assistant greeting when language toggles
  useEffect(() => {
    const personasForLang = getChatbotPersonas(lang);
    const persona = personasForLang.find(p => p.id === selectedPersonaId) || personasForLang[0];
    setChatMessages(prev => {
      const hasUser = prev.some(m => m.sender === 'user');
      if (hasUser) return prev;
      const sal = localStorage.getItem("satset_user_salutation") || (lang === "en" ? "Friend" : "Kak");
      const uname = localStorage.getItem("satset_custom_user_name") || customUserName;
      const nextMsgs = persona.defaultGreetings.map(g => ({
        sender: 'assistant' as const,
        text: g
          .replace(/Halo Kak!/g, `${greetingWord}, ${sal} ${uname}!`)
          .replace(/Halo Kak\b/g, `${greetingWord}, ${sal} ${uname}`)
          .replace(/Kak!/g, `${sal} ${uname}!`)
          .replace(/Kak\b/g, `${sal} ${uname}`),
        time: persona.name
      }));
      return nextMsgs;
    });
  }, [lang]);

  // User Memory & Continuous Learning State
  const [userMemory, setUserMemory] = useState<UserLearningProfile | null>(null);
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);
  const [isLearningInProgress, setIsLearningInProgress] = useState(false);
  const [memoryToast, setMemoryToast] = useState<string | null>(null);

  // Load user learning profile from local cache & Firestore
  useEffect(() => {
    let isMounted = true;
    const loadMemory = async () => {
      const targetUserId = transaction.userId || (transaction as any).uid || "user_" + (transaction.email || "guest").replace(/[^a-zA-Z0-9_-]/g, "_");
      try {
        const loaded = await getUserLearningProfile(targetUserId, transaction.email, transaction.name);
        if (isMounted) {
          setUserMemory(loaded);
        }
      } catch (e) {
        console.warn("Failed loading user memory:", e);
      }
    };
    loadMemory();
    return () => {
      isMounted = false;
    };
  }, [transaction.userId, transaction.email, transaction.name]);

  const handleSaveMemoryProfile = async (updated: UserLearningProfile) => {
    const targetUserId = transaction.userId || (transaction as any).uid || "user_" + (transaction.email || "guest").replace(/[^a-zA-Z0-9_-]/g, "_");
    await saveUserLearningProfile(updated, targetUserId);
    setUserMemory(updated);
  };

  const handleResetMemoryProfile = async () => {
    const targetUserId = transaction.userId || (transaction as any).uid || "user_" + (transaction.email || "guest").replace(/[^a-zA-Z0-9_-]/g, "_");
    const reset = await resetUserLearningProfile(targetUserId, transaction.email, transaction.name);
    setUserMemory(reset);
    setMemoryToast(t("Memori berhasil direset ke pengaturan awal.", "Memory successfully reset to default settings."));
    setTimeout(() => setMemoryToast(null), 3000);
  };

  const handleTriggerManualLearn = async () => {
    if (!userMemory) return;
    setIsLearningInProgress(true);
    try {
      const targetUserId = transaction.userId || (transaction as any).uid || "user_" + (transaction.email || "guest").replace(/[^a-zA-Z0-9_-]/g, "_");
      const result = await learnNewInsightsFromMessages(userMemory, chatMessages, targetUserId, lang);
      if (result && result.hasNewInsights) {
        setUserMemory(result.updatedProfile);
        setMemoryToast(result.newInsightsSummary || t("✨ Berhasil menyerap fakta baru dari percakapan!", "✨ Successfully learned new insights from the conversation!"));
        setTimeout(() => setMemoryToast(null), 5000);
      } else {
        setMemoryToast(t("Belum ada fakta baru yang terdeteksi dari obrolan saat ini.", "No new facts detected from the current conversation yet."));
        setTimeout(() => setMemoryToast(null), 3000);
      }
    } catch (e) {
      console.error("Manual learning error:", e);
    } finally {
      setIsLearningInProgress(false);
    }
  };

  // Helper to persist sessions
  const saveSessions = (updatedSessions: ChatSession[]) => {
    setChatSessions(updatedSessions);
    try {
      localStorage.setItem("satsetify_chat_sessions", JSON.stringify(updatedSessions));
    } catch (e) {
      console.warn("Failed saving chat sessions:", e);
    }
  };

  // Helper to format chatbot default greeting with user's customized salutation and name
  const getPersonalizedGreetingText = (templateText: string, customGWord = greetingWord, customSal = userSalutation, customName = customUserName) => {
    return templateText
      .replace(/Halo Kak!/g, `${customGWord}, ${customSal} ${customName}!`)
      .replace(/Halo Kak\b/g, `${customGWord}, ${customSal} ${customName}`)
      .replace(/Kak!/g, `${customSal} ${customName}!`)
      .replace(/Kak\b/g, `${customSal} ${customName}`);
  };

  const updateChatbotPersonalizedGreetings = (newSalutation: string, newName: string) => {
    setChatMessages(prev => {
      const hasUser = prev.some(m => m.sender === 'user');
      if (!hasUser) {
        const persona = localizedPersonas.find(p => p.id === selectedPersonaId) || localizedPersonas[0];
        const nextMsgs = persona.defaultGreetings.map(g => ({
          sender: 'assistant' as const,
          text: getPersonalizedGreetingText(g, greetingWord, newSalutation, newName),
          time: persona.name
        }));
        const updated = chatSessions.map(s => {
          if (s.id === activeSessionId) {
            return { ...s, messages: nextMsgs, updatedAt: new Date().toISOString() };
          }
          return s;
        });
        saveSessions(updated);
        return nextMsgs;
      }
      return prev;
    });
  };

  const handleSaveSalutation = (val?: string) => {
    const raw = (val !== undefined ? val : salutationInput).trim();
    if (raw) {
      const parts = raw.split(/\s+/);
      if (parts.length > 1) {
        const newSal = parts[0];
        const newName = parts.slice(1).join(" ");
        setUserSalutation(newSal);
        setCustomUserName(newName);
        localStorage.setItem("satset_user_salutation", newSal);
        localStorage.setItem("satset_custom_user_name", newName);
        onUpdateUserName?.(newName);
        setUserMemory(prev => prev ? { ...prev, userName: newName } : prev);
        updateChatbotPersonalizedGreetings(newSal, newName);
      } else {
        setUserSalutation(raw);
        localStorage.setItem("satset_user_salutation", raw);
        updateChatbotPersonalizedGreetings(raw, customUserName);
      }
    }
    setIsEditingSalutation(false);
  };

  const handleSaveName = (val?: string) => {
    const raw = (val !== undefined ? val : nameInput).trim();
    if (raw) {
      const parts = raw.split(/\s+/);
      const knownHonorifics = ["kak", "mas", "mbak", "bro", "sis", "bang", "pak", "bu", "bung", "bestie", "sobat"];
      if (parts.length > 1 && knownHonorifics.includes(parts[0].toLowerCase())) {
        const newSal = parts[0];
        const newName = parts.slice(1).join(" ");
        setUserSalutation(newSal);
        setCustomUserName(newName);
        localStorage.setItem("satset_user_salutation", newSal);
        localStorage.setItem("satset_custom_user_name", newName);
        onUpdateUserName?.(newName);
        setUserMemory(prev => prev ? { ...prev, userName: newName } : prev);
        updateChatbotPersonalizedGreetings(newSal, newName);
      } else {
        setCustomUserName(raw);
        localStorage.setItem("satset_custom_user_name", raw);
        onUpdateUserName?.(raw);
        setUserMemory(prev => prev ? { ...prev, userName: raw } : prev);
        updateChatbotPersonalizedGreetings(userSalutation, raw);
      }
    }
    setIsEditingName(false);
  };

  // Switch session
  const handleSelectSession = (sessionId: string) => {
    const target = chatSessions.find(s => s.id === sessionId);
    if (!target) return;
    setActiveSessionId(sessionId);
    setChatMessages(target.messages);
    setSelectedPersonaId(target.personaId || 'default');
    setIsMobileChatSidebarOpen(false);
    setIsHistoryDropdownOpen(false);
  };

  // Create new session
  const handleCreateNewSession = (personaIdToUse: ChatbotPersonaId = selectedPersonaId, initialPrompt?: string) => {
    const persona = localizedPersonas.find(p => p.id === personaIdToUse) || localizedPersonas[0];
    const initialGreetings = persona.defaultGreetings.map(g => ({
      sender: 'assistant' as const,
      text: getPersonalizedGreetingText(g),
      time: persona.name
    }));

    const newSession: ChatSession = {
      id: "session-" + Date.now(),
      title: initialPrompt ? (initialPrompt.slice(0, 28) + "...") : `${t("Percakapan", "Chat")} (${persona.shortName})`,
      personaId: personaIdToUse,
      messages: initialGreetings,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const nextSessions = [newSession, ...chatSessions];
    saveSessions(nextSessions);
    setActiveSessionId(newSession.id);
    setSelectedPersonaId(personaIdToUse);
    setChatMessages(initialGreetings);
    setIsMobileChatSidebarOpen(false);
    setIsMobilePersonaModalOpen(false);
    setIsMobileHistoryModalOpen(false);
    setIsHistoryDropdownOpen(false);

    if (initialPrompt) {
      setTimeout(() => {
        handleRunPlayground(initialPrompt);
      }, 60);
    }
  };

  // Switch persona (automatically creates a new chat session if user has active conversation)
  const handleSelectPersona = (newPersonaId: ChatbotPersonaId) => {
    const currentSession = chatSessions.find(s => s.id === activeSessionId);
    const hasUserMessages = currentSession && currentSession.messages.some(m => m.sender === 'user');

    if (hasUserMessages) {
      handleCreateNewSession(newPersonaId);
    } else {
      setSelectedPersonaId(newPersonaId);
      const persona = localizedPersonas.find(p => p.id === newPersonaId) || localizedPersonas[0];
      const nextMsgs = persona.defaultGreetings.map(g => ({
        sender: 'assistant' as const,
        text: getPersonalizedGreetingText(g),
        time: persona.name
      }));
      const updated = chatSessions.map(s => {
        if (s.id === activeSessionId) {
          return {
            ...s,
            title: `${t("Percakapan", "Chat")} (${persona.shortName})`,
            personaId: newPersonaId,
            messages: nextMsgs,
            updatedAt: new Date().toISOString()
          };
        }
        return s;
      });
      saveSessions(updated);
      setChatMessages(nextMsgs);
    }
    setIsMobilePersonaModalOpen(false);
  };

  // Handle selecting quick curhat topic category (automatically creates new chat session if needed)
  const handleSelectQuickTopic = (prompt: string) => {
    const currentSession = chatSessions.find(s => s.id === activeSessionId);
    const hasUserMessages = currentSession && currentSession.messages.some(m => m.sender === 'user');

    if (hasUserMessages) {
      handleCreateNewSession(selectedPersonaId, prompt);
    } else {
      setIsMobileAllActionsMenuOpen(false);
      handleRunPlayground(prompt);
    }
  };

  // Delete session
  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const filtered = chatSessions.filter(s => s.id !== sessionId);

    if (filtered.length === 0) {
      const persona = localizedPersonas.find(p => p.id === selectedPersonaId) || localizedPersonas[0];
      const initialGreetings = persona.defaultGreetings.map(g => ({
        sender: 'assistant' as const,
        text: getPersonalizedGreetingText(g),
        time: persona.name
      }));
      const nowIso = new Date().toISOString();
      const brandNewSession: ChatSession = {
        id: `session_${Date.now()}`,
        title: `${t("Percakapan", "Chat")} ${persona.shortName}`,
        personaId: persona.id,
        messages: initialGreetings,
        createdAt: nowIso,
        updatedAt: nowIso
      };
      saveSessions([brandNewSession]);
      setActiveSessionId(brandNewSession.id);
      setChatMessages(brandNewSession.messages);
      setSelectedPersonaId(persona.id);
    } else {
      saveSessions(filtered);
      if (activeSessionId === sessionId) {
        const nextActive = filtered[0];
        setActiveSessionId(nextActive.id);
        setChatMessages(nextActive.messages);
        setSelectedPersonaId(nextActive.personaId || 'default');
      }
    }
  };

  // Clear current chat
  const handleClearCurrentChat = () => {
    const persona = localizedPersonas.find(p => p.id === selectedPersonaId) || localizedPersonas[0];
    const resetMessages = persona.defaultGreetings.map(g => ({
      sender: 'assistant' as const,
      text: getPersonalizedGreetingText(g),
      time: persona.name
    }));
    setChatMessages(resetMessages);
    const updated = chatSessions.map(s => {
      if (s.id === activeSessionId) {
        return { ...s, messages: resetMessages, updatedAt: new Date().toISOString() };
      }
      return s;
    });
    saveSessions(updated);
    setCopiedText(t("🧹 Riwayat percakapan berhasil dibersihkan", "🧹 Chat history cleared successfully"));
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Helper to copy entire chat
  const handleCopyFullChat = () => {
    const transcript = chatMessages.map(m => `[${m.time}]:\n${m.text}\n`).join("\n---\n\n");
    handleCopy(transcript, t("📋 Seluruh Percakapan Berhasil Disalin!", "📋 Full Conversation Copied Successfully!"));
  };

  // Helper to update active session messages
  const syncSessionMessages = (msgs: Array<{ sender: 'user' | 'assistant'; text: string; time: string; serviceSuggestion?: 'prompting' | 'dashboard' | 'automation' | 'creator-lab' | null }>) => {
    setChatMessages(msgs);
    setChatSessions(prev => {
      const updated = prev.map(s => {
        if (s.id === activeSessionId) {
          let title = s.title;
          if (title.startsWith("Percakapan") || title.startsWith("Sesi Teman") || title.startsWith("Chat") || title.startsWith("Confidant")) {
            const firstUser = msgs.find(m => m.sender === 'user');
            if (firstUser) {
              title = firstUser.text.slice(0, 30) + (firstUser.text.length > 30 ? "..." : "");
            }
          }
          return {
            ...s,
            title,
            messages: msgs,
            updatedAt: new Date().toISOString()
          };
        }
        return s;
      });
      try {
        localStorage.setItem("satsetify_chat_sessions", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setCopiedText(t("Ukuran gambar terlalu besar. Maksimal 5MB.", "Image size is too large. Maximum 5MB."));
      setTimeout(() => setCopiedText(null), 3000);
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setReferenceImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Saved solutions state & modal
  const [savedSolutions, setSavedSolutions] = useState<Array<{ id: string; title: string; text: string; date: string }>>(() => {
    try {
      const saved = localStorage.getItem("satsetify_saved_solutions");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [showSavedModal, setShowSavedModal] = useState(false);
  const [showDisclaimerModal, setShowDisclaimerModal] = useState(false);
  const [isGatewayModalOpen, setIsGatewayModalOpen] = useState(false);

  // Quote Banner Modal States & Handlers
  const [showQuoteBannerModal, setShowQuoteBannerModal] = useState(false);
  const [bannerQuoteText, setBannerQuoteText] = useState("");
  const [isRegeneratingQuote, setIsRegeneratingQuote] = useState(false);

  const handleOpenQuoteBanner = (overrideText?: string) => {
    if (overrideText) {
      const cleaned = overrideText.replace(/^["'“`]+|["'”`]+$/g, "").trim();
      setBannerQuoteText(cleaned);
      setShowQuoteBannerModal(true);
      return;
    }

    setShowQuoteBannerModal(true);

    // If user has active chat messages, automatically generate a quote matching the chat theme & context
    if (chatMessages.length > 0) {
      // 1. Instantly set a theme-matched initial quote while AI generates
      const assistantMsgs = chatMessages.filter(m => m.sender === 'assistant');
      const allText = chatMessages.map(m => m.text).join(" ").toLowerCase();

      let initialContextQuote = "";
      if (allText.includes("doi") || allText.includes("pacar") || allText.includes("hubungan") || allText.includes("perasaan") || allText.includes("romantis") || allText.includes("relationship") || allText.includes("partner")) {
        initialContextQuote = t("Hubungan yang sehat berawal dari hati yang tenang dan komunikasi yang jujur.", "Healthy relationships begin with a calm heart and honest communication.");
      } else if (allText.includes("kerja") || allText.includes("tugas") || allText.includes("pusing") || allText.includes("stuck") || allText.includes("capek") || allText.includes("kantor") || allText.includes("kuliah") || allText.includes("work") || allText.includes("task")) {
        initialContextQuote = t("Istirahat sejenak bukan tanda menyerah, tapi cara terbaik untuk melangkah lebih kuat.", "Taking a brief rest is not giving up—it's the best way to move forward stronger.");
      } else if (allText.includes("hobi") || allText.includes("ide") || allText.includes("refreshing") || allText.includes("kegiatan") || allText.includes("idea")) {
        initialContextQuote = t("Setiap ide hebat lahir dari keberanian untuk mencoba hal sederhana hari ini.", "Every great idea is born from the courage to try something simple today.");
      }

      if (!initialContextQuote && assistantMsgs.length > 0) {
        const lastText = assistantMsgs[assistantMsgs.length - 1].text;
        const candidateLines = lastText
          .split(/\n+/)
          .map(l => l.replace(/^[*#•\-📌💡✨💖❓⚖️💎⚠️\d.]+\s*/, '').trim())
          .filter(l => l.length >= 15 && l.length <= 150 && !l.toLowerCase().includes("apakah") && !l.toLowerCase().includes("gimana") && !l.toLowerCase().includes("mau"));
        
        if (candidateLines.length > 0) {
          initialContextQuote = candidateLines[0];
        } else {
          initialContextQuote = lastText.slice(0, 120).replace(/\n/g, " ");
        }
      }

      setBannerQuoteText(initialContextQuote || t("Setiap langkah kecil yang kamu selesaikan hari ini adalah investasi besar untuk ketenangan pikiranmu.", "Every small step you finish today is a huge investment in your peace of mind."));

      // 2. Automatically generate tailored quote from AI matching the user's exact chat context
      handleRegenerateBannerQuote();
    } else {
      setBannerQuoteText(t("Setiap langkah kecil yang kamu selesaikan hari ini adalah investasi besar untuk ketenangan pikiranmu.", "Every small step you finish today is a huge investment in your peace of mind."));
    }
  };

  const handleRegenerateBannerQuote = async () => {
    setIsRegeneratingQuote(true);
    try {
      const chatHistoryText = chatMessages.slice(-6).map(m => `${m.sender === 'user' ? 'User' : 'YourSatSet'}: ${m.text}`).join("\n");
      const fullPrompt = lang === "en"
        ? `[REQUEST BANNER QUOTE]\nConversation history:\n${chatHistoryText}\n\nPlease create ONLY 1 SHORT MOTIVATIONAL QUOTE (max 15 words) that is HIGHLY RELEVANT, INSPIRING, and FITS THE USER'S CHAT CONTEXT above for a social media banner. DO NOT add intro text or filler! Output only the quote.`
        : `[MINTA KALIMAT ANDALAN BANNER]\nBerikut riwayat percakapan:\n${chatHistoryText}\n\nTolong buatkan HANYA 1 KALIMAT ANDALAN / QUOTE MOTIVASI SINGKAT (maksimal 15 kata) yang SANGAT RELEVAN, INSPIRATIF, DAN PAS DENGAN TEMA/KONTEKS CURHAT USER DI ATAS untuk dijadikan banner media sosial. DILARANG pakai kata pengantar atau basa-basi tambahan! Langsung tuliskan quotenya saja.`;

      const res = await fetch("/api/satsetify/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: "personal-coach",
          prompt: fullPrompt,
          contextInput: "",
          email: transaction.email,
          lang,
        }),
      });

      const data = await res.json();
      if (data.success && data.result) {
        const cleaned = data.result.replace(/^["'“`]+|["'”`]+$/g, "").trim();
        setBannerQuoteText(cleaned);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRegeneratingQuote(false);
    }
  };

  const handleSaveSolution = (text: string) => {
    const firstLine = text.split("\n").find(l => l.trim().length > 0) || t("Solusi YourSatSet", "YourSatSet Solution");
    const title = firstLine.replace(/[^a-zA-Z0-9\s📌❓💡⚖️💎⚠️]/g, "").trim().slice(0, 45) || t("Solusi Terstruktur", "Structured Solution");
    
    const newSolution = {
      id: "sol_" + Date.now(),
      title,
      text,
      date: new Date().toLocaleDateString(lang === "en" ? "en-US" : "id-ID", { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
    };

    const updated = [newSolution, ...savedSolutions];
    setSavedSolutions(updated);
    localStorage.setItem("satsetify_saved_solutions", JSON.stringify(updated));
    setCopiedText(t("Solusi Berhasil Disimpan! 💾", "Solution Saved Successfully! 💾"));
    setTimeout(() => setCopiedText(null), 2500);
  };

  const handleRemoveSavedSolution = (id: string) => {
    const updated = savedSolutions.filter(s => s.id !== id);
    setSavedSolutions(updated);
    localStorage.setItem("satsetify_saved_solutions", JSON.stringify(updated));
  };

  const handleShareSolution = (text: string) => {
    if (navigator.share) {
      navigator.share({
        title: t('Solusi YourSatSet', 'YourSatSet Solution'),
        text: text
      }).catch(() => {
        navigator.clipboard.writeText(text);
        setCopiedText(t("Solusi Disalin ke Clipboard! 🔗", "Solution Copied to Clipboard! 🔗"));
        setTimeout(() => setCopiedText(null), 2500);
      });
    } else {
      navigator.clipboard.writeText(text);
      setCopiedText(t("Solusi Disalin ke Clipboard! 🔗", "Solution Copied to Clipboard! 🔗"));
      setTimeout(() => setCopiedText(null), 2500);
    }
  };

  const formatTrialTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Focus Sprint Live Countdown Effect with Audio Chime & Browser Notification
  useEffect(() => {
    let interval: any = null;
    if (isSprintRunning && sprintSecondsLeft > 0) {
      interval = setInterval(() => {
        setSprintSecondsLeft((prev) => prev - 1);
      }, 1000);
    } else if (isSprintRunning && sprintSecondsLeft === 0) {
      setIsSprintRunning(false);
      playChimeSound();
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        try {
          new Notification(t("🎉 Waktu Sprint Sat-Set Selesai!", "🎉 Sat-Set Sprint Time Complete!"), {
            body: t(`Kerja bagus! Sesi "${sprintTaskName}" telah tuntas. Rehat sejenak 5 menit yaa!`, `Great job! Your "${sprintTaskName}" session is complete. Take a 5-minute break!`),
            icon: "/satsetify-favicon.png",
          });
        } catch (err) {
          console.error("Notification trigger error:", err);
        }
      }
      setCopiedText(t("🎉 Sesi Sprint Selesai! Kerja bagus!", "🎉 Sprint Session Complete! Great job!"));
      setTimeout(() => setCopiedText(null), 4000);
    }
    return () => clearInterval(interval);
  }, [isSprintRunning, sprintSecondsLeft, sprintTaskName, lang]);

  const handleRequestNotification = async () => {
    if (typeof window !== "undefined" && "Notification" in window) {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      if (perm === "granted") {
        setCopiedText(t("🔔 Izin Notifikasi Browser Aktif!", "🔔 Browser Notifications Enabled!"));
        setTimeout(() => setCopiedText(null), 2500);
      }
    }
  };

  const handleStartSprint = (mins: number, taskTitle?: string) => {
    setSprintMinutes(mins);
    setSprintSecondsLeft(mins * 60);
    setIsSprintRunning(true);
    if (taskTitle) setSprintTaskName(taskTitle);
    playChimeSound();
    setCopiedText(t(`⏱️ Focus Sprint ${mins}m Dimulai! Gaspol Sat-Set!`, `⏱️ ${mins}m Focus Sprint Started! Let's Go Sat-Set!`));
    setTimeout(() => setCopiedText(null), 2500);
  };

  const handleToggleSprint = () => {
    if (!isSprintRunning && sprintSecondsLeft === 0) {
      setSprintSecondsLeft(sprintMinutes * 60);
    }
    setIsSprintRunning((prev) => !prev);
  };

  const handleResetSprint = () => {
    setIsSprintRunning(false);
    setSprintSecondsLeft(sprintMinutes * 60);
  };

  const formatSprintTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Cross-Service Bridging Handlers (From YourSatSet Chatbot & Task Hub)
  const handleBridgeToFormulaPromptFromChat = (chatSnippet?: string) => {
    const promptTemplate = localizedTemplates.find((tpl) => tpl.id === "prompting") || localizedTemplates[1];
    setSelectedTemplate(promptTemplate);
    setApiResult(""); // Clean slate: do not auto-populate generated result until user clicks generate

    let cleanContext = chatSnippet || userInstructions || t("Racik formula prompt AI profesional", "Craft professional AI prompt formulas");
    // Clean up internal markers or long lines
    cleanContext = cleanContext.replace(/\[SERVICE_SUGGESTION:[^\]]+\]/g, '').replace(/\[MINTA[^\]]+\]/g, '').trim();
    if (cleanContext.length > 300) cleanContext = cleanContext.slice(0, 300) + "...";

    const lower = cleanContext.toLowerCase();
    if (lower.includes("gambar") || lower.includes("image") || lower.includes("foto") || lower.includes("visual") || lower.includes("midjourney") || lower.includes("flux")) {
      setPromptCategory("image");
      setSelectedAiTarget("midjourney");
    } else if (lower.includes("video") || lower.includes("tiktok") || lower.includes("reels") || lower.includes("konten") || lower.includes("script") || lower.includes("skrip")) {
      setPromptCategory("creator");
      setSelectedAiTarget("chatgpt");
    } else if (lower.includes("copy") || lower.includes("jual") || lower.includes("sales") || lower.includes("promosi") || lower.includes("iklan")) {
      setPromptCategory("copywriting");
      setSelectedAiTarget("claude");
    } else if (lower.includes("web") || lower.includes("landing") || lower.includes("app") || lower.includes("ui") || lower.includes("react")) {
      setPromptCategory("website");
      setSelectedAiTarget("v0-dev");
    } else if (lower.includes("suara") || lower.includes("voice") || lower.includes("audio") || lower.includes("elevenlabs")) {
      setPromptCategory("voice");
      setSelectedAiTarget("elevenlabs");
    } else {
      setPromptCategory("universal");
      setSelectedAiTarget("gemini");
    }

    setDynField1(cleanContext);
    setUserInstructions(t(`Buatkan formula mega-prompt AI terbaik untuk kebutuhan berikut:\n${cleanContext}`, `Create the best AI mega-prompt formula for the following need:\n${cleanContext}`));
    setCopiedText(t("✨ Konteks Percakapan Dibawa ke Formula Prompt Pro!", "✨ Chat Context Carried Over to Formula Prompt Set!"));
    setTimeout(() => setCopiedText(null), 2500);
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  const handleBridgeToAutomationFromChat = (chatSnippet?: string) => {
    const autoTemplate = localizedTemplates.find((tpl) => tpl.id === "automation") || localizedTemplates[2];
    setSelectedTemplate(autoTemplate);
    setApiResult("");

    let cleanContext = chatSnippet || userInstructions || t("Otomasi alur kerja dan integrasi data", "Workflow automation & data integration");
    cleanContext = cleanContext.replace(/\[SERVICE_SUGGESTION:[^\]]+\]/g, '').replace(/\[MINTA[^\]]+\]/g, '').trim();
    if (cleanContext.length > 300) cleanContext = cleanContext.slice(0, 300) + "...";

    setTriggerApp("Google Sheets / Spreadsheet Task Entry");
    setActionApp("Google Calendar / Telegram Alert / Email Notification");
    setUserInstructions(t(`Rancang blueprint workflow otomasi untuk kebutuhan berikut:\n${cleanContext}`, `Design an automation workflow blueprint for the following need:\n${cleanContext}`));
    setCopiedText(t("⚡ Konteks Percakapan Dialihkan ke Sat-Set Workflow Otomasi!", "⚡ Chat Context Sent to Otomasi Set!"));
    setTimeout(() => setCopiedText(null), 2500);
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  const handleBridgeToCreatorLabFromChat = (chatSnippet?: string) => {
    const creatorLabTemplate = localizedTemplates.find((tpl) => tpl.id === "product-studio") || localizedTemplates[3];
    setSelectedTemplate(creatorLabTemplate);
    setApiResult("");

    let cleanContext = chatSnippet || userInstructions || t("Studio Pembuatan Konten & Produk Digital", "Content & Digital Product Creation Studio");
    cleanContext = cleanContext.replace(/\[SERVICE_SUGGESTION:[^\]]+\]/g, '').replace(/\[MINTA[^\]]+\]/g, '').trim();
    if (cleanContext.length > 300) cleanContext = cleanContext.slice(0, 300) + "...";

    setCreatorLabContext(cleanContext);
    setCopiedText(t("🎬 Konteks Percakapan Dialihkan ke Creator Lab Set!", "🎬 Chat Context Sent to Creator Lab Set!"));
    setTimeout(() => setCopiedText(null), 2500);
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  const handleBridgeToTaskHubFromChat = (chatSnippet?: string) => {
    const taskTemplate = localizedTemplates.find((tpl) => tpl.id === "dashboard") || localizedTemplates[0];
    setSelectedTemplate(taskTemplate);
    setApiResult("");

    let cleanContext = chatSnippet || userInstructions || t("Daftar tugas kerjaan menumpuk yang harus diselesaikan", "Piling tasks that need to get done");
    cleanContext = cleanContext.replace(/\[SERVICE_SUGGESTION:[^\]]+\]/g, '').replace(/\[MINTA[^\]]+\]/g, '').trim();
    if (cleanContext.length > 300) cleanContext = cleanContext.slice(0, 300) + "...";

    setUserInstructions(t(`Bantu urai dan susun prioritas tugas menumpuk ini:\n${cleanContext}`, `Help break down and prioritize these piling tasks:\n${cleanContext}`));
    setCopiedText(t("🎯 Konteks Tugas Dialihkan ke Task Set Hub!", "🎯 Task Context Sent to Task Set Hub!"));
    setTimeout(() => setCopiedText(null), 2500);
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  const handleBridgeToPrompt = (taskContext: string) => {
    const cleanContext = taskContext.slice(0, 500);
    const promptTemplate = localizedTemplates.find((tpl) => tpl.id === "prompting") || localizedTemplates[1];
    setSelectedTemplate(promptTemplate);
    setApiResult("");
    setPromptCategory("universal");
    setDynField1("Senior Task Strategist & AI Prompt Engineer");
    setDynField2(t(`Konteks Tugas Prioritas dari Task Set Hub:\n${cleanContext}`, `Priority Task Context from Task Set Hub:\n${cleanContext}`));
    setDynField3(t("Mega Prompt AI instruksional step-by-step untuk menyelesaikan tugas tersebut secara tuntas", "Step-by-step instructional AI Mega Prompt to finish this task thoroughly"));
    setUserInstructions(t(`Buatkan formula mega-prompt AI terbaik untuk mengeksekusi tugas ini:\n${cleanContext}`, `Craft the best AI mega-prompt formula to execute this task:\n${cleanContext}`));
    setCopiedText(t("✨ Konteks Tugas Dialihkan ke Layanan Formula Prompt!", "✨ Task Context Sent to Formula Prompt Set!"));
    setTimeout(() => setCopiedText(null), 2500);
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  const handleBridgeToAutomation = (taskContext: string) => {
    const cleanContext = taskContext.slice(0, 500);
    const autoTemplate = localizedTemplates.find((tpl) => tpl.id === "automation") || localizedTemplates[2];
    setSelectedTemplate(autoTemplate);
    setApiResult("");
    setTriggerApp("Google Sheets / Spreadsheet Task Entry");
    setActionApp("Google Calendar / Telegram Alert / Email Notification");
    setUserInstructions(t(`Rancang blueprint workflow otomasi untuk tugas berikut:\n${cleanContext}`, `Design an automation workflow blueprint for the following task:\n${cleanContext}`));
    setCopiedText(t("⚡ Konteks Tugas Dialihkan ke Layanan Workflow Otomasi!", "⚡ Task Context Sent to Otomasi Set!"));
    setTimeout(() => setCopiedText(null), 2500);
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  const handleBridgeToCreatorLab = (promptContext: string, name?: string, benefit?: string) => {
    const cleanContext = promptContext.slice(0, 800);
    const creatorLabTemplate = localizedTemplates.find((tpl) => tpl.id === "product-studio") || localizedTemplates[2];
    setSelectedTemplate(creatorLabTemplate);
    setApiResult("");
    setCreatorLabContext(cleanContext);
    if (name) setCreatorLabProductName(name);
    if (benefit) setCreatorLabProductBenefit(benefit);
    setCopiedText(t("🎬 Formula Prompt Dialihkan ke Creator Lab Set!", "🎬 Prompt Formula Sent to Creator Lab Set!"));
    setTimeout(() => setCopiedText(null), 3000);
    window.scrollTo({ top: 400, behavior: "smooth" });
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const triggerBedahOrLanjut = (actionType: 'bedah' | 'lanjut') => {
    // Check if user has provided any real story/messages in chatMessages
    const hasUserStory = chatMessages.some(m => 
      m.sender === 'user' && 
      m.text.trim().length > 3 && 
      !m.text.toLowerCase().includes('bedah solusi') && 
      !m.text.toLowerCase().includes('dissect') &&
      !m.text.toLowerCase().includes('next step') &&
      !m.text.toLowerCase().includes('lanjut ke tahap berikutnya')
    );

    if (!hasUserStory) {
      // Intelligent validation trigger: user clicked button without providing a problem
      const prompt = actionType === 'bedah'
        ? t(
            "[MINTA DATA KALIMAT MASALAH] User mengeklik tombol 'Bedah', tetapi belum menyampaikan cerita atau kalimat masalah sama sekali. Minta user menceritakan masalahnya terlebih dahulu.",
            "[REQUEST PROBLEM DETAILS] The user clicked 'Dissect', but hasn't shared any story or problem yet. Kindly ask the user to share what's going on first."
          )
        : t(
            "[MINTA DATA KALIMAT MASALAH] User mengeklik tombol 'Yuk Lanjutkan!', tetapi belum ada cerita atau kalimat masalah yang disampaikan. Minta user menceritakan masalahnya terlebih dahulu.",
            "[REQUEST PROBLEM DETAILS] The user clicked 'Next Step!', but hasn't shared any story or problem yet. Kindly ask the user to share what's going on first."
          );
      handleRunPlayground(prompt);
    } else {
      if (actionType === 'bedah') {
        handleRunPlayground(t("Tolong bedah solusinya dong!", "Please help dissect the solution!"));
      } else {
        handleRunPlayground(t("Ya, sudah sesuai! Lanjut ke tahap berikutnya ya!", "Yes, that matches! Let's move to the next step!"));
      }
    }
  };

  const handleRunPlayground = async (overridePrompt?: string) => {
    if (isLoading) return;

    // Validation for Formula Prompt Set: Section 2 (Ide Konten) must be filled
    if (selectedTemplate.id === "prompting" && !overridePrompt) {
      if (!userInstructions.trim() && !dynField1.trim()) {
        section2PromptRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        setSection2PromptHighlighted(true);
        setCopiedText(t("Mohon isi bagian berikut: Tuliskan Ide Konten Kamu terlebih dahulu!", "Please fill in the following field: Write Your Content Idea first!"));
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
          setSection2PromptHighlighted(false);
          setCopiedText(null);
        }, 6000);
        return;
      }
    }

    setErrorMsg("");
    setApiResult("");
    setIsLoading(true);

    let userPrompt = overridePrompt || userInstructions;
    if (selectedTemplate.id === "prompting" && !userPrompt && dynField1) {
      userPrompt = dynField1;
    }
    userPrompt = userPrompt || selectedTemplate.samplePrompt;

    let fullPrompt = `Template Name: ${selectedTemplate.name}\nUser Input / Instructions: ${userPrompt}`;

    if (selectedTemplate.id === "dashboard") {
      fullPrompt += `\n[FRAMEWORK PILIHAN USER: ${selectedFramework}]`;
    } else if (selectedTemplate.id === "prompting") {
      const activeAi = localizedAiEngines.find(a => a.id === selectedAiTarget);
      fullPrompt += `\n[KATEGORI KREASI MULTIMEDIA: ${promptCategory.toUpperCase()}]`;
      fullPrompt += `\n[TARGET AI ENGINE / TOOL]: ${activeAi ? `${activeAi.name} (${activeAi.brand} - ${activeAi.tag})` : selectedAiTarget}`;
      
      if (referenceUrl) fullPrompt += `\n[REFERENSI FILE / GAMBAR / URL]: ${referenceUrl}`;
      if (promptCategory === "image") {
        if (dynField1) fullPrompt += `\n[SUBJEK & KONSEP VISUAL]: ${dynField1}`;
        if (dynField2) fullPrompt += `\n[GAYA ESTETIKA & LIGHTING]: ${dynField2}`;
        if (dynField3) fullPrompt += `\n[PARAMETER KAMERA & RASIO]: ${dynField3}`;
        if (dynField4) fullPrompt += `\n[BATASAN / NEGATIVE PROMPT]: ${dynField4}`;
      } else if (promptCategory === "creator") {
        if (dynField1) fullPrompt += `\n[TOPIK KONTEN & PESAN KUNCI]: ${dynField1}`;
        if (dynField2) fullPrompt += `\n[TARGET AUDIENS & PLATFORM]: ${dynField2}`;
        if (dynField3) fullPrompt += `\n[VIBE & HOOK 3 DETIK]: ${dynField3}`;
        if (dynField4) fullPrompt += `\n[CALL TO ACTION (CTA)]: ${dynField4}`;
      } else if (promptCategory === "copywriting") {
        if (dynField1) fullPrompt += `\n[PRODUK / PENAWARAN UTAMA]: ${dynField1}`;
        if (dynField2) fullPrompt += `\n[TARGET AUDIENS & PAIN POINT]: ${dynField2}`;
        if (dynField3) fullPrompt += `\n[FORMULA COPYWRITING / STRUKTUR]: ${dynField3}`;
        if (dynField4) fullPrompt += `\n[CALL TO ACTION (CTA) & RULES]: ${dynField4}`;
      } else if (promptCategory === "marketing") {
        if (dynField1) fullPrompt += `\n[KAMPANYE / TUJUAN STRATEGIS]: ${dynField1}`;
        if (dynField2) fullPrompt += `\n[TARGET PASAR & CHANNEL DISTRIBUSI]: ${dynField2}`;
        if (dynField3) fullPrompt += `\n[UNIQUE VALUE PROPOSITION & OFFER]: ${dynField3}`;
        if (dynField4) fullPrompt += `\n[METRIK KPI, BUDGET & BATASAN]: ${dynField4}`;
      } else if (promptCategory === "voice") {
        if (dynField1) fullPrompt += `\n[NASKAH / PESAN AUDIO]: ${dynField1}`;
        if (dynField2) fullPrompt += `\n[KARAKTER & PERSONA SUARA]: ${dynField2}`;
        if (dynField3) fullPrompt += `\n[PENGATURAN TEKNIS ELEVENLABS]: ${dynField3}`;
        if (dynField4) fullPrompt += `\n[INTONASI EMOSI & JEDA PAUSE]: ${dynField4}`;
      } else if (promptCategory === "website") {
        if (dynField1) fullPrompt += `\n[KONSEP WEB / UI]: ${dynField1}`;
        if (dynField2) fullPrompt += `\n[TECH STACK & FRAMEWORK]: ${dynField2}`;
        if (dynField3) fullPrompt += `\n[NUANSA VISUAL & TEMA]: ${dynField3}`;
        if (dynField4) fullPrompt += `\n[FITUR KUNCI & AKSESIBILITAS]: ${dynField4}`;
      } else if (promptCategory === "universal") {
        if (dynField1) fullPrompt += `\n[PERAN PAKAR (ROLE)]: ${dynField1}`;
        if (dynField2) fullPrompt += `\n[KONTEKS & TANTANGAN NYATA]: ${dynField2}`;
        if (dynField3) fullPrompt += `\n[OUTPUT KONKRET YANG DIHARAPKAN]: ${dynField3}`;
        if (dynField4) fullPrompt += `\n[ATURAN KHUSUS & BATASAN]: ${dynField4}`;
      }

      fullPrompt += `\n[FOKUS PENDEKATAN RACIKAN: ${selectedOptionFocus}]`;
      fullPrompt += `\n[PARAMETER TUNING PRO (CREATOR LAB STYLE)]: Gaya Visual: ${promptVisualStyle} | Feminim-Maskulin: ${promptStyleScales.feminineMasculine}% | Artistik-Komersial: ${promptStyleScales.abstractGeometric}% | Youth-Adult: ${promptStyleScales.youthAdult}% | Ceria-Formal: ${promptStyleScales.playfulFormal}% | Modern-Klasik: ${promptStyleScales.modernClassic}% | Minimalis-Kompleks: ${promptStyleScales.minimalistComplex}% | Mewah-Ekonomis: ${promptStyleScales.luxuryLowend}%`;
    } else if (selectedTemplate.id === "automation") {
      fullPrompt += `\n[TRIGGER APP: ${triggerApp} -> ACTION APP: ${actionApp}]`;
    }

    if (selectedTemplate.id === "personal-coach") {
      const chatHistoryText = chatMessages.slice(-8).map(m => `${m.sender === 'user' ? (customUserName || 'User') : (activePersona.shortName || 'YourSatSet')}: ${m.text}`).join("\n");
      fullPrompt = lang === "en"
        ? `[USER SALUTATION INFO]: Address the user warmly and consistently with salutation and name: "${userSalutation} ${customUserName}".\n\n[PREVIOUS CHAT HISTORY]:\n${chatHistoryText}\n\n[NEW USER MESSAGE]: ${userPrompt}`
        : `[INFORMASI PANGGILAN PENGGUNA]: Panggil user secara akrab dan konsisten dengan sapaan dan nama: "${userSalutation} ${customUserName}". Selalu gunakan sapaan "${userSalutation}"!\n\n[RIWAYAT CHAT SEBELUMNYA]:\n${chatHistoryText}\n\n[PESAN BARU USER]: ${userPrompt}`;
      
      const displayUserText = (userPrompt.startsWith("[MINTA RINGKASAN CHAT]") || userPrompt.startsWith("[REQUEST CHAT SUMMARY]"))
        ? t("📝 Minta Ringkasan Curhat & Solusi", "📝 Request Chat & Solution Summary")
        : userPrompt;

      const newMessages = [
        ...chatMessages,
        { sender: 'user' as const, text: displayUserText, time: t('Kamu', 'You') }
      ];
      syncSessionMessages(newMessages);
      setUserInstructions("");
      setIsChatScrolledUp(false);
      setTimeout(() => scrollToChatBottom("smooth"), 10);
      setTimeout(() => scrollToChatBottom("smooth"), 100);
      setTimeout(() => scrollToChatBottom("smooth"), 300);
    }

    try {
      const res = await fetch("/api/satsetify/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          templateId: selectedTemplate.id,
          personaId: selectedPersonaId,
          prompt: fullPrompt,
          contextInput: customContext,
          email: transaction.email,
          referenceImage: referenceImage,
          userMemory: userMemory,
          userSalutation: userSalutation,
          customUserName: customUserName,
          greetingWord: greetingWord,
          lang,
        }),
      });

      const data = await res.json();
      if (data.success) {
        if (selectedTemplate.id !== "personal-coach") {
          setApiResult(data.result);
        } else {
          setApiResult("");
        }
        setPlaygroundRuns(prev => prev + 1);

        if (selectedTemplate.id === "personal-coach") {
          let rawResult = data.result || "";
          let serviceSuggestion: 'prompting' | 'dashboard' | 'automation' | 'creator-lab' | null = null;

          const lowerResult = rawResult.toLowerCase();
          const isStage7 = lowerResult.includes('tahap 7') || lowerResult.includes('stage 7') || lowerResult.includes('inget ya!') || lowerResult.includes('remember this!');

          if (rawResult.includes('[SERVICE_SUGGESTION: PROMPT_STUDIO]')) {
            serviceSuggestion = 'prompting';
            rawResult = rawResult.replace(/\[SERVICE_SUGGESTION:\s*PROMPT_STUDIO\]/g, '').trim();
          } else if (rawResult.includes('[SERVICE_SUGGESTION: TASK_HUB]')) {
            serviceSuggestion = 'dashboard';
            rawResult = rawResult.replace(/\[SERVICE_SUGGESTION:\s*TASK_HUB\]/g, '').trim();
          } else if (rawResult.includes('[SERVICE_SUGGESTION: AUTOMATION]')) {
            serviceSuggestion = 'automation';
            rawResult = rawResult.replace(/\[SERVICE_SUGGESTION:\s*AUTOMATION\]/g, '').trim();
          } else if (rawResult.includes('[SERVICE_SUGGESTION: CREATOR_LAB]')) {
            serviceSuggestion = 'creator-lab';
            rawResult = rawResult.replace(/\[SERVICE_SUGGESTION:\s*CREATOR_LAB\]/g, '').trim();
          } else if (isStage7) {
            // Contextual fallback strictly at Stage 7 only
            const lowerPrompt = userPrompt.toLowerCase();
            const isEmotionalTopic = lowerPrompt.includes('curhat') || lowerPrompt.includes('doi') || lowerPrompt.includes('pacar') || lowerPrompt.includes('ikhlas') || lowerPrompt.includes('tulus') || lowerPrompt.includes('sakit hati') || lowerPrompt.includes('kecewa') || lowerPrompt.includes('sedih') || lowerPrompt.includes('perasaan') || lowerPrompt.includes('heartbreak') || lowerPrompt.includes('vent');

            if (!isEmotionalTopic) {
              if (lowerResult.includes('otomasi') || lowerResult.includes('automation') || lowerPrompt.includes('otomasi') || lowerPrompt.includes('zapier') || lowerPrompt.includes('make.com') || lowerPrompt.includes('webhook') || lowerPrompt.includes('n8n')) {
                serviceSuggestion = 'automation';
              } else if (lowerResult.includes('creator lab') || lowerPrompt.includes('carousel') || lowerPrompt.includes('produk digital') || lowerPrompt.includes('ugc') || lowerPrompt.includes('lead magnet')) {
                serviceSuggestion = 'creator-lab';
              } else if (lowerResult.includes('formula prompt') || lowerPrompt.includes('prompt') || lowerPrompt.includes('midjourney') || lowerPrompt.includes('skrip video') || lowerPrompt.includes('copywriting') || lowerPrompt.includes('elevenlabs')) {
                serviceSuggestion = 'prompting';
              } else if (lowerResult.includes('task hub') || lowerPrompt.includes('numpuk') || lowerPrompt.includes('burnout') || lowerPrompt.includes('deadline') || lowerPrompt.includes('bingung mau mulai') || lowerPrompt.includes('kewalahan') || lowerResult.includes('aksi') || lowerResult.includes('tugas') || lowerPrompt.includes('overwhelmed')) {
                serviceSuggestion = 'dashboard';
              }
            }
          }

          const bubbles = splitChatBubbles(rawResult);
          const assistantBubbles = bubbles.map((b, idx) => ({ 
            sender: 'assistant' as const, 
            text: b, 
            time: activePersona.name,
            serviceSuggestion: (idx === bubbles.length - 1) ? serviceSuggestion : null
          }));

          setChatMessages(prev => {
            const next = [...prev, ...assistantBubbles];
            syncSessionMessages(next);

            // Continuous Background Learning
            if (userMemory && userMemory.isLearningEnabled) {
              const targetUserId = transaction.userId || (transaction as any).uid || "user_" + (transaction.email || "guest").replace(/[^a-zA-Z0-9_-]/g, "_");
              learnNewInsightsFromMessages(userMemory, next, targetUserId, lang)
                .then(result => {
                  if (result && result.hasNewInsights) {
                    setUserMemory(result.updatedProfile);
                    setMemoryToast(result.newInsightsSummary || t("✨ YourSatSet mengingat wawasan baru tentangmu!", "✨ YourSatSet remembered new insights about you!"));
                    setTimeout(() => setMemoryToast(null), 5000);
                  }
                })
                .catch(err => console.warn("Background learning warning:", err));
            }

            return next;
          });
          setIsChatScrolledUp(false);
          setTimeout(() => scrollToChatBottom("smooth"), 30);
          setTimeout(() => scrollToChatBottom("smooth"), 200);
          setTimeout(() => scrollToChatBottom("smooth"), 500);
        }
      } else {
        const errorText = data.error || t("Gagal terhubung ke layanan. Silakan coba beberapa saat lagi.", "Failed to connect to the service. Please try again shortly.");
        setErrorMsg(errorText);
        if (selectedTemplate.id === "personal-coach") {
          const fallbackBubble = { 
            sender: 'assistant' as const, 
            text: activePersona.defaultGreetings[0] || t("Maaf ya, koneksiku sempat terganggu sedikit. Boleh kamu ulangi lagi ceritanya? Aku di sini siap mendengarkan kamu! 😊", "Sorry, my connection hit a brief snag. Could you repeat that? I'm right here listening! 😊"), 
            time: activePersona.name 
          };
          setChatMessages(prev => {
            const next = [...prev, fallbackBubble];
            syncSessionMessages(next);
            return next;
          });
        }
      }
    } catch (err: any) {
      const connError = t("Koneksi gagal. Silakan periksa koneksi internet kamu atau coba beberapa saat lagi.", "Connection failed. Please check your internet connection or try again shortly.");
      setErrorMsg(connError);
      if (selectedTemplate.id === "personal-coach") {
        const fallbackBubble = { 
          sender: 'assistant' as const, 
          text: activePersona.defaultGreetings[1] || t("Terima kasih sudah berbagi ya! Aku siap bantu dengarkan dan bedah solusinya. Boleh lanjut ceritain detail yang bikin kamu pusing atau ketik 'SatSet' kalau mau langsung bedah solusinya! ✨", "Thanks for sharing! I'm ready to listen and help break down the solution. Feel free to share more details or type 'SatSet' to jump straight into solutions! ✨"), 
          time: activePersona.name 
        };
        setChatMessages(prev => {
          const next = [...prev, fallbackBubble];
          syncSessionMessages(next);
          return next;
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getAssetContent = (assetName: string) => {
    if (assetName.toLowerCase().includes("notion") || assetName.toLowerCase().includes("integrasi")) {
      if (lang === "en") {
        return `===========================================================
SATSETIFY - NOTION INTEGRATION GUIDE
===========================================================
Transaction ID : ${transaction.id}
Buyer Name     : ${transaction.name}
Buyer Email    : ${transaction.email}
Access Date    : ${new Date().toLocaleDateString('en-US')}
License Status : VERIFIED PAID

-----------------------------------------------------------
1. HOW TO DUPLICATE THE SATSETIFY NOTION TEMPLATE
-----------------------------------------------------------
1. Open the Official SatSetify Notion Template URL:
   https://notion.so/templates/satsetify-official
2. Click the "Duplicate" button in the top-right corner of your browser.
3. Choose your target Notion Workspace to save the template.

-----------------------------------------------------------
2. CONFIGURING AI DATABASE & TASK PLANNER
-----------------------------------------------------------
1. Go to "Settings & Members" > "Integrations" in Notion.
2. Create a new Internal Integration named "SatSetify Connector".
3. Copy the Integration Secret Token you received.
4. Open the "Tasks" & "Content Planner" databases in Notion, click (...) then select "Add connections" > "SatSetify AI Connector".

-----------------------------------------------------------
3. HOW THE SATSETIFY ENGINE WORKS IN NOTION
-----------------------------------------------------------
- You can copy prompt formulas directly from the YourSatSet workspace in the web portal.
- Paste directly into a Notion AI Block or Custom Webhook.
- Task automation, daily schedule builder, and copywriter are ready anytime!

Thank you for investing in SatSetify!`;
      }
      return `===========================================================
SATSETIFY - PANDUAN INTEGRASI NOTION
===========================================================
Nomor Transaksi : ${transaction.id}
Nama Pembeli    : ${transaction.name}
Email Pembeli   : ${transaction.email}
Tanggal Akses   : ${new Date().toLocaleDateString('id-ID')}
Status License  : VERIFIED LUNAS

-----------------------------------------------------------
1. CARA DUPLIKASI TEMPLATE NOTION SATSETIFY
-----------------------------------------------------------
1. Buka URL Resmi Template Notion SatSetify:
   https://notion.so/templates/satsetify-official
2. Klik tombol "Duplicate" di sudut kanan atas layar browser Anda.
3. Pilih Workspace Notion tujuan Anda untuk menyimpan template.

-----------------------------------------------------------
2. KONFIGURASI AI DATABASE & TASK PLANNER
-----------------------------------------------------------
1. Masuk ke "Settings & Members" > "Integrations" di Notion.
2. Buat Internal Integration baru bernama "SatSetify Connector".
3. Salin Integration Secret Token yang didapatkan.
4. Buka database "Tasks" & "Content Planner" di Notion, klik (...) lalu pilih "Add connections" > "SatSetify AI Connector".

-----------------------------------------------------------
3. CARA ENGINE SATSETIFY BEKERJA DI NOTION
-----------------------------------------------------------
- Anda dapat menyalin formula prompt langsung dari area kerja YourSatSet di portal web.
- Paste langsung ke dalam Notion AI Block atau Custom Webhook.
- Otomasi tugas, pembuat jadwal harian, dan copywriter siap bekerja kapan saja!

Terima kasih telah berinvestasi di SatSetify!`;
    } else if (assetName.toLowerCase().includes("prompt")) {
      if (lang === "en") {
        return `===========================================================
SATSETIFY - PREMIUM PROMPTING FORMULA PACK (CONSULTANT FRAMEWORK)
===========================================================
Transaction ID : ${transaction.id}
Buyer          : ${transaction.name} (${transaction.email})

SATSETIFY CONSULTANT PROMPTING FRAMEWORK (7-STAGE BREAKDOWN):
Every AI response is prompted to act as a loyal friend & relaxed consultant crafting solutions step by step:

1. 📌 What's Going On       : Summary & empathy for your current situation.
2. ❓ Quick Question        : Clarification points & deeper follow-up questions.
3. 💡 Options for You       : Relaxed & realistic solution paths.
4. ⚖️ Pros & Cons           : Balanced impact analysis of each option.
5. 💎 Value You Get         : Core takeaway & best recommended move.
6. 🚀 Let's Take Action     : Tactical, actionable steps ready to execute.
7. ⚠️ Keep in Mind!         : Safety notes, boundaries & closing encouragement.

MASTER SYSTEM PROMPT FORMULA (COPY-PASTE TO YOUR AI):
"Act as a smart friend & relaxed consultant. Help me solve the following issue with a structured 7-stage output: 1. What's Going On, 2. Quick Question, 3. Options for You, 4. Pros & Cons, 5. Value You Get, 6. Let's Take Action, 7. Keep in Mind!. My issue: [WRITE YOUR ISSUE HERE]"

[More complete prompt formulas are ready inside the YourSatSet workspace]`;
      }
      return `===========================================================
SATSETIFY - PREMIUM PROMPTING FORMULA PACK (KONSULTAN FRAMEWORK)
===========================================================
Nomor Transaksi : ${transaction.id}
Pembeli         : ${transaction.name} (${transaction.email})

KERANGKA PROMPTING KONSULTAN SATSETIFY (7 STAGE BREAKDOWN):
Setiap respons AI diprompt untuk bertindak sebagai teman setia & konsultan santai yang meracik solusi secara bertahap:

1. 📌 Gimana Ceritanya    : Ringkasan & kepedulian terhadap kondisi kamu saat ini.
2. ❓ Nanya Dikit Ya      : Poin-poin klarifikasi & pertanyaan pendalaman.
3. 💡 Opsi Buat Kamu      : Pilihan jalan keluar yang santai & realistis.
4. ⚖️ Plus-Minusnya       : Analisis plus-minus/dampak dari opsi solusi.
5. 💎 value yang kamu dapat: Nilai tambah utama & saran rekomendasi terbaik.
6. Gaskeun Aksinya     : Urutan langkah taktis & nyata yang siap kamu jalanin.
7. ⚠️ Inget Ya!           : Catatan kehati-hatian, batasan, & dorongan semangat penutup.

FORMULA SYSTEM PROMPT UTAMA (COPY-PASTE KE AI KAMU):
"Bertindaklah sebagai teman cerdas & konsultan santai. Bantu saya menyelesaikan masalah berikut dengan struktur output bertahap: 1. Gimana Ceritanya, 2. Nanya Dikit Ya, 3. Opsi Buat Kamu, 4. Plus-Minusnya, 5. value yang kamu dapat, 6. Gaskeun Aksinya, 7. Inget Ya!. Masalah saya: [TULISKAN MASALAH KAMU DI SINI]"

[Formula prompt lengkap lainnya siap digunakan di area kerja YourSatSet]`;
    } else {
      if (lang === "en") {
        return `===========================================================
SATSETIFY - AUTOMATION WORKFLOW BLUEPRINT
===========================================================
Transaction ID : ${transaction.id}
Buyer          : ${transaction.name} (${transaction.email})

FILE LOCATION & HOW TO IMPORT BLUEPRINT:
1. Download the SatSetify JSON blueprint configuration file.
2. Open your automation platform dashboard.
3. Click "Import Blueprint" / "Upload Workflow".
4. Enter your AI API Key.
5. Run full automation for automated email delivery & Google Sheets sync!`;
      }
      return `===========================================================
SATSETIFY - AUTOMATION WORKFLOW BLUEPRINT
===========================================================
Nomor Transaksi : ${transaction.id}
Pembeli         : ${transaction.name} (${transaction.email})

LOKASI FILE & CARA IMPOR BLUEPRINT:
1. Unduh file konfigurasi JSON blueprint SatSetify.
2. Buka dashboard platform otomasi Anda.
3. Klik "Import Blueprint" / "Upload Workflow".
4. Masukkan API Key AI Anda.
5. Jalankan otomasi penuh untuk pengiriman email & sinkronisasi Google Sheets secara otomatis!`;
    }
  };

  const handleDownloadTXT = (fileName: string, customContent?: string) => {
    const content = customContent || getAssetContent(fileName);
    const cleanFileName = fileName.endsWith(".txt") ? fileName : `${fileName}.txt`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", cleanFileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPDF = (title: string, fileName: string, customContent?: string) => {
    const content = customContent || getAssetContent(fileName);
    const safeTitle = escapePdfHtml(title);
    const safeTxId = escapePdfHtml(transaction.id || "-");
    const safeName = escapePdfHtml(transaction.name || "-");
    const safeEmail = escapePdfHtml(transaction.email || "-");
    const safeDate = escapePdfHtml(new Date().toLocaleDateString(lang === "en" ? "en-US" : "id-ID"));
    const safeContent = escapePdfHtml(content);

    const htmlDoc = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${safeTitle}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; padding: 40px; color: #0f172a; max-width: 800px; margin: 0 auto; line-height: 1.6; }
    .header { border-bottom: 3px solid #10b981; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; }
    .title { font-size: 20px; font-weight: 800; color: #064e3b; margin: 0; }
    .badge { font-size: 11px; background: #ecfdf5; color: #047857; font-weight: 700; text-transform: uppercase; padding: 4px 10px; border-radius: 6px; border: 1px solid #a7f3d0; }
    .meta { background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 18px; border-radius: 10px; font-size: 12px; margin-bottom: 24px; }
    .meta div { margin-bottom: 4px; }
    .content { font-size: 12px; font-family: "Courier New", Courier, monospace; background: #f1f5f9; padding: 20px; border-radius: 10px; border: 1px solid #cbd5e1; white-space: pre-wrap; word-wrap: break-word; }
    .footer { margin-top: 36px; border-top: 1px solid #e2e8f0; padding-top: 16px; font-size: 11px; color: #64748b; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="title">${safeTitle}</div>
      <div style="font-size: 12px; color: #64748b; margin-top: 4px;">SatSetify Digital Asset</div>
    </div>
    <div class="badge">Verified License</div>
  </div>
  <div class="meta">
    <div><strong>${escapePdfHtml(t("Nomor Transaksi:", "Transaction ID:"))}</strong> ${safeTxId}</div>
    <div><strong>${escapePdfHtml(t("Nama Pembeli:", "Account Name:"))}</strong> ${safeName}</div>
    <div><strong>${escapePdfHtml(t("Email Pembeli:", "Account Email:"))}</strong> ${safeEmail}</div>
    <div><strong>${escapePdfHtml(t("Tanggal Akses:", "Access Date:"))}</strong> ${safeDate}</div>
  </div>
  <div class="content">${safeContent}</div>
  <div class="footer">© 2026 SatSetify Digital Co. Ltd. - ${escapePdfHtml(t("Hak Cipta Dilindungi", "All Rights Reserved"))}</div>
</body>
</html>`;

    try {
      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.setAttribute("aria-hidden", "true");

      let cleaned = false;
      const cleanup = () => {
        if (cleaned) return;
        cleaned = true;
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      };

      iframe.onload = () => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
        } catch {
          // Fallback handled in outer catch if needed
        } finally {
          setTimeout(cleanup, 1500);
        }
      };

      document.body.appendChild(iframe);
      iframe.srcdoc = htmlDoc;
      setTimeout(cleanup, 15000);
    } catch {
      const cleanName = (fileName || "SatSetify_Document").replace(/[^a-zA-Z0-9._-]/g, "_");
      const blob = new Blob([htmlDoc], { type: "text/html;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", cleanName.endsWith(".html") ? cleanName : `${cleanName}.html`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const getServiceGlassBg = (templateId: string, isDark: boolean) => {
    if (isDark) {
      switch (templateId) {
        case 'personal-coach': return 'bg-pink-950/40 hover:bg-pink-950/55 border-pink-500/40 shadow-pink-950/20';
        case 'dashboard': return 'bg-amber-950/40 hover:bg-amber-950/55 border-amber-500/40 shadow-amber-950/20';
        case 'prompting': return 'bg-sky-950/40 hover:bg-sky-950/55 border-sky-500/40 shadow-sky-950/20';
        case 'automation': return 'bg-teal-950/40 hover:bg-teal-950/55 border-teal-500/40 shadow-teal-950/20';
        case 'product-studio': return 'bg-purple-950/40 hover:bg-purple-950/55 border-purple-500/40 shadow-purple-950/20';
        case 'bg-remover': return 'bg-neutral-800/85 hover:bg-neutral-700/90 border-neutral-600 shadow-slate-950/30 text-neutral-100';
        case 'autonomous-agent': return 'bg-indigo-950/40 hover:bg-indigo-950/55 border-indigo-500/40 shadow-indigo-950/20';
        default: return 'bg-slate-950/40 hover:bg-slate-950/55 border-slate-700/40 shadow-slate-950/20';
      }
    } else {
      switch (templateId) {
        case 'personal-coach': return 'bg-pink-100/75 hover:bg-pink-100/90 active:bg-pink-100/90 border-pink-300/60 shadow-xl no-invert text-slate-900';
        case 'dashboard': return 'bg-amber-100/75 hover:bg-amber-100/90 active:bg-amber-100/90 border-amber-300/60 shadow-xl no-invert text-slate-900';
        case 'prompting': return 'bg-sky-100/75 hover:bg-sky-100/90 active:bg-sky-100/90 border-sky-300/60 shadow-xl no-invert text-slate-900';
        case 'automation': return 'bg-teal-100/75 hover:bg-teal-100/90 active:bg-teal-100/90 border-teal-300/60 shadow-xl no-invert text-slate-900';
        case 'product-studio': return 'bg-purple-100/75 hover:bg-purple-100/90 active:bg-purple-100/90 border-purple-300/60 shadow-xl no-invert text-slate-900';
        case 'bg-remover': return 'bg-neutral-100/75 hover:bg-neutral-200/90 active:bg-neutral-200/90 border-neutral-300/60 shadow-xl no-invert text-slate-900';
        case 'autonomous-agent': return 'bg-indigo-100/75 hover:bg-indigo-100/90 active:bg-indigo-100/90 border-indigo-300/60 shadow-xl no-invert text-slate-900';
        default: return 'bg-slate-100/75 hover:bg-slate-100/90 active:bg-slate-100/90 border-slate-300/60 shadow-xl no-invert text-slate-900';
      }
    }
  };

  const getPersonaGlassBg = (personaId: string, isDark: boolean) => {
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
        case 'logic': return 'bg-sky-100/80 hover:bg-sky-100/95 active:bg-sky-100/95 border-sky-300/60 shadow-xl no-invert text-slate-900';
        case 'hope': return 'bg-amber-100/80 hover:bg-amber-100/95 active:bg-amber-100/95 border-amber-300/60 shadow-xl no-invert text-slate-900';
        case 'grounded': return 'bg-emerald-100/80 hover:bg-emerald-100/95 active:bg-emerald-100/95 border-emerald-300/60 shadow-xl no-invert text-slate-900';
        case 'tough_love': return 'bg-red-100/80 hover:bg-red-100/95 active:bg-red-100/95 border-red-300/60 shadow-xl no-invert text-slate-900';
        default: return 'bg-pink-100/80 hover:bg-pink-100/95 active:bg-pink-100/95 border-pink-300/60 shadow-xl no-invert text-slate-900';
      }
    }
  };

  return (
    <div className={`w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 ${
      selectedTemplate.id === 'personal-coach' ? 'pb-24 sm:pb-28' : 'pb-48 sm:pb-64'
    } animate-fade-in font-sans text-left overflow-x-hidden`}>
      
      {/* Top Bar with Transaction/Email Verification & Actions */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-end gap-3 mb-6 sm:mb-8 pb-4 border-b border-slate-800/80">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 text-[11px] sm:text-xs w-full lg:w-auto text-slate-400 font-medium">
          <button
            onClick={() => setIsChangeCodeModalOpen(true)}
            className="flex items-center gap-1.5 hover:text-emerald-300 transition-colors cursor-pointer shrink-0"
          >
            <Key className="w-3.5 h-3.5" />
            <span>{t("Ganti Kode SSTF", "Change SSTF Code")}</span>
          </button>
          
          <div className="hidden sm:block w-px h-4 bg-slate-700/50"></div>
          
          <div className="flex items-center gap-2 font-mono">
            <div className="flex items-center gap-1.5 truncate">
              <CheckCircle className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
              <span className="truncate">{t("KODE AKSES:", "ACCESS CODE:")} <strong className="text-emerald-300">{transaction.id}</strong></span>
            </div>
            <button
              onClick={() => {
                navigator.clipboard.writeText(transaction.id);
                setCopiedText(t("Kode SSTF Disalin! 📋", "SSTF Code Copied! 📋"));
                setTimeout(() => setCopiedText(null), 2000);
              }}
              className="p-1 hover:text-emerald-300 transition-colors cursor-pointer shrink-0"
              title={t("Salin Kode SSTF", "Copy SSTF Code")}
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
          
          <div className="hidden sm:block w-px h-4 bg-slate-700/50"></div>
          
          <div className="flex items-center gap-1.5 overflow-hidden">
            <Mail className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
            <span className="truncate">{t("Akun:", "Account:")} <strong className="text-emerald-300">{customUserName}</strong> <span className="text-slate-500 opacity-70">({transaction.email})</span></span>
          </div>
        </div>
      </div>

      {/* Trial Timer Banner */}
      {countdown !== null && countdown !== undefined && (
        <div className={`mb-6 sm:mb-8 p-3.5 sm:p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg ${
          isExpired 
            ? "bg-red-500/10 border border-red-500/30" 
            : "bg-amber-950/40 border border-amber-500/30"
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 ${
              isExpired ? "bg-red-500/20 text-red-400" : "bg-amber-500/20 text-amber-400"
            }`}>
              {isExpired ? (
                <Lock className="w-4.5 h-4.5 sm:w-5 sm:h-5 animate-pulse" />
              ) : (
                <Clock className="w-4.5 h-4.5 sm:w-5 sm:h-5 animate-pulse" />
              )}
            </div>
            <div>
              <h3 className={`text-xs sm:text-sm font-bold ${isExpired ? "text-red-300" : "text-amber-300"}`}>
                {isExpired ? t("Sesi Uji Coba Telah Selesai", "Trial Session Has Ended") : (
                  transaction.paymentMethod === "FREE_TRIAL_9M"
                    ? t("Sesi Uji Coba Gratis", "Free Trial Session")
                    : transaction.paymentMethod === "EMAIL_TRIAL"
                      ? t("Sesi Uji Coba Email", "Email Trial Session")
                      : transaction.paymentMethod === "TRIAL_ACCOUNT"
                        ? t("Sesi Trial Account", "Trial Account Session")
                        : transaction.paymentMethod === "INSTAGRAM_TRIAL" 
                          ? t("Sesi Free Account", "Free Account Session")
                          : transaction.paymentMethod === "SUPPORT_TRIAL" 
                            ? t("Sesi Trial Account", "Trial Account Session") 
                            : t("Mode Trial Account", "Trial Account Mode")
                )}
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-400 leading-snug">
                {isExpired 
                  ? t("Batas waktu akses uji coba telah habis (00:00). Seluruh tombol layanan telah dinonaktifkan secara otomatis.", "Your trial access time has expired (00:00). All service actions have been automatically disabled.")
                  : (
                    transaction.paymentMethod === "FREE_TRIAL_9M"
                      ? t("Akses uji coba gratis tanpa email sedang aktif. Waktu akan terjeda saat keluar atau menutup browser.", "No-email free trial access is active. Your timer pauses when you leave or close the browser.")
                      : transaction.paymentMethod === "EMAIL_TRIAL"
                        ? t("Akses uji coba via Email aktif dan waktu terjeda otomatis saat keluar atau menutup browser.", "Email trial access is active and pauses automatically when you leave or close the browser.")
                        : transaction.paymentMethod === "TRIAL_ACCOUNT"
                          ? t("Akses TRIAL ACCOUNT aktif! sedang berjalan.", "TRIAL ACCOUNT access is active and running.")
                          : transaction.paymentMethod === "INSTAGRAM_TRIAL"
                            ? t("Kode promo FREE ACCOUNT Instagram aktif! Akses uji coba sedang berjalan.", "Instagram FREE ACCOUNT promo code is active! Trial access is running.")
                            : transaction.paymentMethod === "SUPPORT_TRIAL" 
                              ? t("Terima kasih atas dukunganmu! Akses tambahan sedang berjalan.", "Thank you for your support! Bonus access is currently running.")
                              : t("Halo Sobat SatSet! Akses Trial Account sedang berjalan untuk mencoba seluruh Fitur Sat-Set.", "Hey Sobat SatSet! Trial Account access is running so you can explore every Sat-Set Feature.")
                  )}
              </p>
            </div>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-amber-500/20">
            <span className="text-[10px] text-slate-500 font-mono">
              {isExpired ? "STATUS:" : t("SISA WAKTU:", "TIME LEFT:")}
            </span>
            <span className={`text-base sm:text-xl font-bold font-mono tabular-nums px-3 py-1 rounded-lg border shadow-inner ${
              isExpired
                ? "text-red-400 bg-red-950/40 border-red-500/30"
                : "text-amber-400 bg-slate-950 border-amber-500/20"
            }`}>
              {isExpired ? t("00:00 (HABIS)", "00:00 (EXPIRED)") : formatTrialTimer(countdown)}
            </span>
            {isExpired ? (
              <button
                type="button"
                onClick={onBackToLanding}
                className="px-2.5 py-1 text-xs bg-red-500/20 hover:bg-red-500/30 text-red-300 font-bold rounded-lg border border-red-500/40 transition-all cursor-pointer inline-flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" />
                <span>{t("Reset Sesi", "Reset Session")}</span>
              </button>
            ) : onOpenSupportModal ? (
              <a
                href="http://lynk.id/satsetify/s/k3v96ggyg4xy/checkout"
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1 text-xs bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold rounded-lg border border-amber-500/40 transition-all cursor-pointer inline-block text-center"
              >
                Support SatSetify
              </a>
            ) : null}
          </div>
        </div>
      )}

      {/* Main Interactive Content Wrapper - Disabled when Expired */}
      <div className={isExpired ? "pointer-events-none opacity-25 select-none filter grayscale-[30%] blur-[0.5px] transition-all" : ""}>
      {/* Clean Welcome Heading with Customizable Greeting & Name */}
      <div className="mb-8 space-y-2">
        <div className="flex items-center gap-2 mb-2 shrink-0 flex-wrap">
          <div className="text-xs px-3 py-1 rounded-full bg-emerald-950/40 text-emerald-400 font-mono font-bold border border-emerald-500/20 flex items-center gap-1.5 w-fit">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>{t("Status: Akses Aktif", "Status: Active Access")}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-100 tracking-tight leading-tight flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span>{greetingWord},</span>

              {/* In-place Editable Panggilan (e.g. "Kak") */}
              {isEditingSalutation ? (
                <input
                  type="text"
                  value={salutationInput}
                  onChange={(e) => setSalutationInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSaveSalutation(salutationInput);
                    } else if (e.key === 'Escape') {
                      setIsEditingSalutation(false);
                    }
                  }}
                  onBlur={() => handleSaveSalutation(salutationInput)}
                  autoFocus
                  className="bg-transparent border-b border-emerald-400/50 focus:border-emerald-400 text-emerald-300 font-bold px-1 py-0 outline-none text-2xl sm:text-3xl font-display w-20 sm:w-24 transition-all no-invert"
                />
              ) : (
                <span
                  onClick={() => {
                    setSalutationInput(userSalutation);
                    setIsEditingSalutation(true);
                  }}
                  className="cursor-pointer text-slate-100 hover:text-emerald-300 hover:bg-emerald-950/40 hover:border-b hover:border-emerald-400 border-b border-transparent transition-all px-1 -mx-1"
                  title={t("Klik untuk mengubah panggilan", "Click to edit salutation")}
                >
                  {userSalutation}
                </span>
              )}

              {/* In-place Editable Nama (e.g. "Sobat") */}
              {isEditingName ? (
                <span className="inline-flex items-center">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveName(nameInput);
                      } else if (e.key === 'Escape') {
                        setIsEditingName(false);
                      }
                    }}
                    onBlur={() => handleSaveName(nameInput)}
                    autoFocus
                    className="bg-transparent border-b border-emerald-400/50 focus:border-emerald-400 text-emerald-300 font-bold px-1 py-0 outline-none text-2xl sm:text-3xl font-display min-w-[120px] max-w-[240px] transition-all no-invert"
                  />
                  <span>!</span>
                </span>
              ) : (
                <span className="inline-flex items-center">
                  <span
                    onClick={() => {
                      setNameInput(customUserName);
                      setIsEditingName(true);
                    }}
                    className="cursor-pointer text-slate-100 hover:text-emerald-300 hover:bg-emerald-950/40 hover:border-b hover:border-emerald-400 border-b border-transparent transition-all px-1 -mx-1"
                    title={t("Klik untuk mengubah nama", "Click to edit name")}
                  >
                    {customUserName}
                  </span>
                  <span>!</span>
                </span>
              )}
            </h2>
            <p className="text-sm text-slate-400 font-sans">
              {t("SatSetify Siap Mendampingimu!", "SatSetify Is Ready to Back You Up!")}
            </p>
          </div>
        </div>
      </div>

      {/* REAL-TIME USER AKTIF MONITOR PANEL (KHUSUS ADMIN) */}
      {isAdminTransaction(transaction) && (
        <AdminLiveUserTopPanel 
          adminKey={transaction.id}
        />
      )}

      {/* DRAG-AND-DROP OVERLAY DROP ZONES */}
      {isDraggingFloatingMenu && (
        <div className="fixed inset-0 z-50 pointer-events-none transition-opacity duration-200">
          {/* Left Drop Target */}
          <div className={`fixed left-3 top-1/3 bottom-1/3 w-16 sm:w-20 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 text-center p-1.5 transition-all backdrop-blur-sm ${
            floatingDragHoverZone === 'left'
              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300 scale-105 shadow-2xl shadow-emerald-500/30'
              : 'bg-slate-950/50 border-slate-600/70 text-slate-400'
          }`}>
            <span className="text-[10px] sm:text-[11px] font-bold font-mono uppercase tracking-wider">{t("KIRI", "LEFT")}</span>
            <span className="text-[8px] text-slate-300 leading-tight">{t("Lepas di sini", "Drop here")}</span>
          </div>

          {/* Right Drop Target */}
          <div className={`fixed right-3 top-1/3 bottom-1/3 w-16 sm:w-20 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1.5 text-center p-1.5 transition-all backdrop-blur-sm ${
            floatingDragHoverZone === 'right'
              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300 scale-105 shadow-2xl shadow-emerald-500/30'
              : 'bg-slate-950/50 border-slate-600/70 text-slate-400'
          }`}>
            <span className="text-[10px] sm:text-[11px] font-bold font-mono uppercase tracking-wider">{t("KANAN", "RIGHT")}</span>
            <span className="text-[8px] text-slate-300 leading-tight">{t("Lepas di sini", "Drop here")}</span>
          </div>

          {/* Bottom Drop Target */}
          <div className={`fixed bottom-7 left-1/4 right-1/4 h-16 sm:h-20 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1 text-center p-1.5 transition-all backdrop-blur-sm ${
            floatingDragHoverZone === 'bottom'
              ? 'bg-emerald-500/25 border-emerald-400 text-emerald-300 scale-105 shadow-2xl shadow-emerald-500/30'
              : 'bg-slate-950/50 border-slate-600/70 text-slate-400'
          }`}>
            <span className="text-[10px] sm:text-[11px] font-bold font-mono uppercase tracking-wider">{t("BAWAH", "BOTTOM")}</span>
            <span className="text-[8px] text-slate-300 leading-tight">{t("Lepas di sini", "Drop here")}</span>
          </div>
        </div>
      )}

      {/* FLOATING GLASS MENU DOCK (DRAGGABLE, TRANSPARENT, SLEEK & HIDEABLE) */}
      {isScrolledPastMenu && (
        isFloatingMenuHidden ? (
          <button
            type="button"
            onClick={() => {
              setIsFloatingMenuHidden(false);
              localStorage.setItem("satset_floating_menu_hidden", "false");
            }}
            className="fixed z-50 bottom-4 left-4 p-2 px-3 rounded-full bg-transparent hover:bg-white/10 backdrop-blur-md border border-white/20 text-slate-200 hover:text-emerald-400 text-xs font-semibold flex items-center gap-2 shadow-2xl transition-all cursor-pointer no-invert animate-fade-in"
            title={t("Tampilkan kembali Menu Layanan Satset Melayang", "Show Floating Sat-Set Service Menu")}
          >
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-medium hidden sm:inline">Menu Sat-Set</span>
          </button>
        ) : (
          <aside 
            aria-label="Floating Navigasi Layanan SatSetify"
            className={`fixed z-50 rounded-2xl ${theme === 'dark' ? 'backdrop-blur-2xl' : ''} shadow-2xl animate-fade-in transition-all duration-300 select-none border no-invert ${
              getServiceGlassBg(selectedTemplate.id, theme === 'dark')
            } ${
              theme === 'dark' ? 'text-slate-100' : 'text-slate-800'
            } ${
              floatingMenuPos === 'right' 
                ? 'right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 p-1 sm:p-1.5 w-auto max-w-[44px]' 
                : floatingMenuPos === 'bottom'
                  ? 'bottom-16 sm:bottom-20 left-1/2 -translate-x-1/2 flex flex-row items-center gap-1.5 p-1.5 rounded-2xl w-auto'
                  : 'left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1.5 p-1 sm:p-1.5 w-auto max-w-[44px]'
            } ${isDraggingFloatingMenu ? 'ring-2 ring-emerald-400/80 scale-105 shadow-emerald-500/20' : ''}`}
          >
            {/* Drag Handle Bar & Hide Control */}
            <div className={`flex items-center justify-center gap-1 ${
              floatingMenuPos === 'bottom' ? `border-r ${theme === 'dark' ? 'border-white/10' : 'border-slate-300/30'} pr-1 mr-0.5` : `border-b ${theme === 'dark' ? 'border-white/10' : 'border-slate-300/30'} pb-1 w-full`
            }`}>
              {/* Drag Handle: Drag to Move Position */}
              <div
                onPointerDown={handleFloatingPointerDown}
                onPointerMove={handleFloatingPointerMove}
                onPointerUp={handleFloatingPointerUp}
                onPointerCancel={handleFloatingPointerCancel}
                className="p-1 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-white/10 transition-colors cursor-grab active:cursor-grabbing touch-none flex items-center justify-center"
                title={t("Tahan & geser untuk memindahkan posisi menu (Kiri, Kanan, atau Bawah)", "Hold & drag to move menu position (Left, Right, or Bottom)")}
                aria-label={t("Geser untuk memindahkan posisi menu", "Drag to move menu position")}
              >
                <GripVertical className="w-3.5 h-3.5 text-slate-400 hover:text-emerald-400" />
              </div>

              {/* In Left/Right, Hide button sits right below handle */}
              {floatingMenuPos !== 'bottom' && (
                <button
                  type="button"
                  onClick={() => {
                    setIsFloatingMenuHidden(true);
                    localStorage.setItem("satset_floating_menu_hidden", "true");
                    setCopiedText(t("Pilihan Menu Disembunyikan (Klik tombol tampilkan untuk membuka kembali)", "Menu Hidden (Click the show button to reopen)"));
                    setTimeout(() => setCopiedText(null), 2500);
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center"
                  title={t("Sembunyikan Menu Melayang", "Hide Floating Menu")}
                  aria-label={t("Sembunyikan Menu Melayang", "Hide Floating Menu")}
                >
                  <EyeOff className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Service Buttons */}
            <div className={`flex gap-1 ${floatingMenuPos === 'bottom' ? 'flex-row items-center' : 'flex-col items-center'}`}>
              {localizedTemplates.filter(tpl => tpl.id !== 'autonomous-agent').map((temp) => {
                const isSelected = selectedTemplate.id === temp.id;
                let IconComp = MessageSquareText;
                let activeGlow = "ring-emerald-400 text-emerald-400 bg-emerald-950/60";
                let iconColor = "text-slate-300";

                if (temp.id === "personal-coach") {
                  IconComp = Heart;
                  activeGlow = theme === 'dark' ? "ring-pink-500 text-pink-400 bg-pink-950/60" : "ring-pink-400 text-pink-700 bg-pink-200/90";
                  iconColor = isSelected ? (theme === 'dark' ? "text-pink-400" : "text-pink-700") : (theme === 'dark' ? "text-slate-300 group-hover:text-pink-300" : "text-slate-600 group-hover:text-pink-600");
                } else if (temp.id === "dashboard") {
                  IconComp = LayoutDashboard;
                  activeGlow = theme === 'dark' ? "ring-amber-500 text-amber-400 bg-amber-950/60" : "ring-amber-400 text-amber-700 bg-amber-200/90";
                  iconColor = isSelected ? (theme === 'dark' ? "text-amber-400" : "text-amber-700") : (theme === 'dark' ? "text-slate-300 group-hover:text-amber-300" : "text-slate-600 group-hover:text-amber-600");
                } else if (temp.id === "prompting") {
                  IconComp = Code2;
                  activeGlow = theme === 'dark' ? "ring-sky-500 text-sky-400 bg-sky-950/60" : "ring-sky-400 text-sky-700 bg-sky-200/90";
                  iconColor = isSelected ? (theme === 'dark' ? "text-sky-400" : "text-sky-700") : (theme === 'dark' ? "text-slate-300 group-hover:text-sky-300" : "text-slate-600 group-hover:text-sky-600");
                } else if (temp.id === "automation") {
                  IconComp = Zap;
                  activeGlow = theme === 'dark' ? "ring-teal-500 text-teal-400 bg-teal-950/60" : "ring-teal-400 text-teal-700 bg-teal-200/90";
                  iconColor = isSelected ? (theme === 'dark' ? "text-teal-400" : "text-teal-700") : (theme === 'dark' ? "text-slate-300 group-hover:text-teal-300" : "text-slate-600 group-hover:text-teal-600");
                } else if (temp.id === "product-studio") {
                  IconComp = Pencil;
                  activeGlow = theme === 'dark' ? "ring-purple-500 text-purple-400 bg-purple-950/60" : "ring-purple-400 text-purple-700 bg-purple-200/90";
                  iconColor = isSelected ? (theme === 'dark' ? "text-purple-400" : "text-purple-700") : (theme === 'dark' ? "text-slate-300 group-hover:text-purple-300" : "text-slate-600 group-hover:text-purple-600");
                } else if (temp.id === "bg-remover") {
                  IconComp = Contrast;
                  activeGlow = theme === 'dark' ? "ring-neutral-600 text-neutral-100 bg-neutral-800/95" : "ring-neutral-400 text-neutral-800 bg-neutral-200/90";
                  iconColor = isSelected ? (theme === 'dark' ? "text-neutral-100" : "text-neutral-800") : (theme === 'dark' ? "text-slate-400 group-hover:text-neutral-200" : "text-slate-600 group-hover:text-neutral-700");
                } else if (temp.id === "ecommerce-set") {
                  IconComp = ShoppingBag;
                  activeGlow = theme === 'dark' ? "ring-emerald-500 text-emerald-400 bg-emerald-950/60" : "ring-emerald-400 text-emerald-700 bg-emerald-200/90";
                  iconColor = theme === 'dark' ? "text-emerald-400" : "text-emerald-600";
                } else if (temp.id === "autonomous-agent") {
                  IconComp = Cpu;
                  activeGlow = theme === 'dark' ? "ring-indigo-500 text-indigo-400 bg-indigo-950/60" : "ring-indigo-400 text-indigo-700 bg-indigo-200/90";
                  iconColor = isSelected ? (theme === 'dark' ? "text-indigo-400" : "text-indigo-700") : (theme === 'dark' ? "text-slate-300 group-hover:text-indigo-300" : "text-slate-600 group-hover:text-indigo-600");
                }

                const buttonSizeClass = floatingMenuPos === 'bottom' 
                  ? 'w-8 h-8 sm:w-9 sm:h-9' 
                  : 'w-7.5 h-7.5 sm:w-8 sm:h-8';

                return (
                  <div key={temp.id} className="relative group">
                    <button
                      type="button"
                      onClick={() => handleSelectService(temp)}
                      className={`${buttonSizeClass} rounded-xl flex items-center justify-center transition-colors duration-150 cursor-pointer relative ${
                        isSelected
                          ? `${activeGlow} ring-2 shadow-sm`
                          : theme === 'dark'
                            ? "bg-slate-900/60 hover:bg-slate-800/80 border border-white/10"
                            : "bg-white/80 hover:bg-white border border-slate-300/60 shadow-sm"
                      }`}
                      title={temp.name}
                      aria-label={temp.name}
                    >
                      <IconComp className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${iconColor}`} />
                      {isSelected && (
                        <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
                      )}
                    </button>

                    {/* Tooltip dynamically placed depending on dock position */}
                    <div className={`absolute px-2.5 py-1 rounded-xl bg-slate-900/95 text-slate-100 text-[11px] font-bold whitespace-nowrap shadow-md border border-slate-700 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 flex items-center gap-1.5 ${
                      floatingMenuPos === 'right'
                        ? 'right-full mr-2.5 top-1/2 -translate-y-1/2'
                        : floatingMenuPos === 'bottom'
                          ? 'bottom-full mb-2.5 left-1/2 -translate-x-1/2'
                          : 'left-full ml-2.5 top-1/2 -translate-y-1/2'
                    }`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                      <span>{temp.name}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* In Bottom mode, Hide button sits at right end */}
            {floatingMenuPos === 'bottom' && (
              <div className="border-l border-white/10 pl-1 ml-0.5 flex items-center">
                <button
                  type="button"
                  onClick={() => {
                    setIsFloatingMenuHidden(true);
                    localStorage.setItem("satset_floating_menu_hidden", "true");
                    setCopiedText(t("Menu Melayang Disembunyikan (Klik tombol tampilkan untuk membuka kembali)", "Floating Menu Hidden (Click the show button to reopen)"));
                    setTimeout(() => setCopiedText(null), 2500);
                  }}
                  className="p-1 rounded-lg text-slate-400 hover:text-red-400 hover:bg-white/10 transition-colors cursor-pointer flex items-center justify-center"
                  title={t("Sembunyikan Menu Melayang", "Hide Floating Menu")}
                  aria-label={t("Sembunyikan Menu Melayang", "Hide Floating Menu")}
                >
                  <EyeOff className="w-3 h-3" />
                </button>
              </div>
            )}
          </aside>
        )
      )}

      {/* ---------------------------------------------------- */}
      {/* MOST PROMINENT HERO SECTION: PRODUCT & ASSISTANT AI (AT THE VERY TOP) */}
      {/* ---------------------------------------------------- */}
      <div ref={serviceMenuRef} className="mb-14 sm:mb-20 pb-8 border-b border-slate-800/80 space-y-5 relative">
        {/* Product Workstation Header - Catchy, Prominent & High Contrast */}
        <div className="p-4 sm:p-6 rounded-2xl bg-gradient-to-r from-emerald-950/60 via-slate-900/90 to-slate-950/90 border border-emerald-500/40 shadow-md relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-950/40 rounded-full blur-2xl pointer-events-none"></div>
          <div className="relative z-10 space-y-1">
            <h3 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-slate-100 flex items-center gap-2.5">
              <Bot className="w-6 h-6 text-emerald-400 shrink-0" />
              <span>{t("Menu Layanan SatSetify", "SatSetify Service Menu")}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-snug">
              {t("Pilih asisten atau workstation produktivitas yang ingin kamu gunakan:", "Choose the assistant or productivity workstation you'd like to use:")}
            </p>
          </div>
        </div>

        {/* 6 CATCHY & PROMINENT SERVICE SELECTOR CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-3.5">
          {localizedTemplates.filter(tpl => tpl.id !== 'autonomous-agent').map((temp) => {
            const isSelected = selectedTemplate.id === temp.id;
            
            let IconComponent = MessageSquareText;
            let activeStyles = "bg-slate-800/90 text-slate-100 border-2 border-emerald-500 shadow-sm ring-1 ring-emerald-500/30";
            let defaultCardStyles = "bg-slate-900/70 hover:bg-slate-900/95 text-slate-300 border border-slate-800 hover:border-slate-700";
            let iconColor = "text-slate-400";
            let accentBadge = "Layanan";

            if (temp.id === "personal-coach") {
              IconComponent = Heart;
              accentBadge = "AI Coach & Curhat";
              if (isSelected) {
                activeStyles = "bg-gradient-to-b from-pink-950/60 to-slate-900 text-pink-100 border-2 border-pink-500 ring-1 ring-pink-500/40 shadow-sm";
                iconColor = "text-pink-400";
              } else {
                defaultCardStyles = "bg-slate-900/60 hover:bg-pink-950/20 text-slate-300 border border-slate-800 hover:border-pink-500/40";
                iconColor = "text-pink-400/80";
              }
            } else if (temp.id === "dashboard") {
              IconComponent = LayoutDashboard;
              accentBadge = "Sprint & Prioritas";
              if (isSelected) {
                activeStyles = "bg-gradient-to-b from-amber-950/60 to-slate-900 text-amber-100 border-2 border-amber-500 ring-1 ring-amber-500/40 shadow-sm";
                iconColor = "text-amber-400";
              } else {
                defaultCardStyles = "bg-slate-900/60 hover:bg-amber-950/20 text-slate-300 border border-slate-800 hover:border-amber-500/40";
                iconColor = "text-amber-400/80";
              }
            } else if (temp.id === "prompting") {
              IconComponent = Code2;
              accentBadge = "Prompt & Tuning Pro";
              if (isSelected) {
                activeStyles = "bg-gradient-to-b from-sky-950/60 to-slate-900 text-sky-100 border-2 border-sky-500 ring-1 ring-sky-500/40 shadow-sm";
                iconColor = "text-sky-400";
              } else {
                defaultCardStyles = "bg-slate-900/60 hover:bg-sky-950/20 text-slate-300 border border-slate-800 hover:border-sky-500/40";
                iconColor = "text-sky-400/80";
              }
            } else if (temp.id === "automation") {
              IconComponent = Zap;
              accentBadge = "Workflow Otomasi";
              if (isSelected) {
                activeStyles = "bg-gradient-to-b from-teal-950/60 to-slate-900 text-teal-100 border-2 border-teal-500 ring-1 ring-teal-500/40 shadow-sm";
                iconColor = "text-teal-400";
              } else {
                defaultCardStyles = "bg-slate-900/60 hover:bg-teal-950/20 text-slate-300 border border-slate-800 hover:border-teal-500/40";
                iconColor = "text-teal-400/80";
              }
            } else if (temp.id === "product-studio") {
              IconComponent = Pencil;
              accentBadge = "Creator Lab Studio";
              if (isSelected) {
                activeStyles = "bg-gradient-to-b from-purple-950/60 to-slate-900 text-purple-100 border-2 border-purple-500 ring-1 ring-purple-500/40 shadow-sm";
                iconColor = "text-purple-400";
              } else {
                defaultCardStyles = "bg-slate-900/60 hover:bg-purple-950/20 text-slate-300 border border-slate-800 hover:border-purple-500/40";
                iconColor = "text-purple-400/80";
              }
            } else if (temp.id === "bg-remover") {
              IconComponent = Contrast;
              accentBadge = "Background Remover";
              if (isSelected) {
                activeStyles = "bg-gradient-to-b from-neutral-800 to-neutral-900 text-neutral-100 border-2 border-neutral-500 ring-1 ring-neutral-500/30 shadow-sm";
                iconColor = "text-neutral-200";
              } else {
                defaultCardStyles = "bg-slate-900/60 hover:bg-slate-850/40 text-slate-300 border border-slate-800 hover:border-slate-700/60";
                iconColor = "text-slate-400";
              }
            } else if (temp.id === "ecommerce-set") {
              IconComponent = ShoppingBag;
              accentBadge = "Master E-Commerce Visual Architect";
              defaultCardStyles = "bg-slate-900/60 hover:bg-emerald-950/20 text-slate-300 border border-slate-800 hover:border-emerald-500/40";
              iconColor = "text-emerald-400";
            } else if (temp.id === "autonomous-agent") {
              IconComponent = Cpu;
              accentBadge = "Autopilot Agent Core";
              if (isSelected) {
                activeStyles = "bg-gradient-to-b from-indigo-950/60 to-slate-900 text-indigo-100 border-2 border-indigo-500 ring-1 ring-indigo-500/40 shadow-sm";
                iconColor = "text-indigo-400";
              } else {
                defaultCardStyles = "bg-slate-900/60 hover:bg-indigo-950/20 text-slate-300 border border-slate-800 hover:border-indigo-500/40";
                iconColor = "text-indigo-400/80";
              }
            }

            return (
              <button
                key={temp.id}
                type="button"
                onClick={() => handleSelectService(temp)}
                className={`p-3.5 sm:p-4 rounded-2xl text-left transition-colors duration-150 cursor-pointer flex flex-col justify-between gap-3 relative overflow-hidden group ${
                  isSelected ? activeStyles : defaultCardStyles
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`p-2.5 rounded-xl bg-slate-950/80 shrink-0 border border-slate-800 ${iconColor}`}>
                    <IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  {temp.id === "ecommerce-set" ? (
                    <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 group-hover:bg-emerald-500/20 transition-colors">
                      <ExternalLink className="w-3 h-3" />
                      <span>{t("Buka ↗", "Open ↗")}</span>
                    </span>
                  ) : isSelected ? (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 flex items-center gap-1 shadow-sm">
                      <CheckCircle className="w-3 h-3" />
                      <span>{t("Aktif", "Active")}</span>
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {t("Pilih", "Select")}
                    </span>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <h4 className="text-xs sm:text-sm font-bold font-display truncate text-slate-100 group-hover:text-white mt-2">
                    {temp.name}
                  </h4>
                  <p className="text-[10px] sm:text-[11px] text-slate-400 line-clamp-2 leading-relaxed font-sans">
                    {temp.systemContext}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Global Fixed Floating Notification Toast (6 seconds duration with smooth fadeout) */}
      {copiedText && selectedTemplate.id !== "personal-coach" && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-slate-900/95 text-slate-100 font-medium text-xs sm:text-sm rounded-2xl shadow-2xl flex items-center gap-2.5 animate-fade-in border border-slate-700/80 backdrop-blur-xl ring-1 ring-white/10 max-w-[90vw] text-center">
          <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse shrink-0" />
          <span>{copiedText}</span>
        </div>
      )}

      {/* DYNAMIC MODULE WORKSTATIONS BASED ON SELECTED TEMPLATE */}
      <div className="space-y-6 pb-3 sm:pb-4" ref={activeServiceRef}>

        {/* DYNAMIC MODULE FORM FLOWS BASED ON SELECTED TEMPLATE */}

        {/* ---------------------------------------------------- */}
        {/* MODULE 1: YOURSATSET CHATBOT (VIP/PRO MULTI-PERSONA & HISTORY SIDEBAR) */}
        {/* ---------------------------------------------------- */}
        {selectedTemplate.id === "personal-coach" && (
          <div className="space-y-4 mb-2 sm:mb-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 animate-fade-in relative text-left group shadow-2xl">
            {/* Dynamic ambient background glow adapting to active persona */}
            <div className={`absolute -top-16 -right-16 w-80 h-80 ${activePersona.glowBg} rounded-full blur-3xl pointer-events-none transition-all duration-500`}></div>
            <div className="absolute -bottom-16 -left-16 w-72 h-72 bg-emerald-950/40 rounded-full blur-3xl pointer-events-none"></div>

            {/* Main Chat Layout Container: Clean Full-Width Workspace (No Left Sidebar) */}
            <div className="flex flex-col relative z-10 w-full p-3 sm:p-4 pb-3 sm:pb-4 space-y-3">

                {/* Top Chat Header Bar */}
                <div className="flex flex-col gap-2.5 pb-3.5 border-b border-slate-800/80 relative z-20">
                    {/* Row 1: Buttons (Menu + Persona + History) & Chat Baru */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 sm:gap-2.5">
                      {/* 1. Hamburger Menu Button */}
                      <button
                        type="button"
                        onClick={() => setIsMobileAllActionsMenuOpen(true)}
                        className="p-2.5 rounded-xl bg-gradient-to-r from-pink-500/15 to-purple-500/15 hover:from-pink-500/25 hover:to-purple-500/25 text-pink-200 border border-pink-500/30 flex items-center justify-center transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                        title={t("Menu Aksi, Solusi & Kategori Curhat", "Action Menu, Solutions & Chat Topics")}
                        aria-label={t("Menu Aksi", "Action Menu")}
                      >
                        <Menu className="w-4 h-4 text-pink-400" />
                      </button>

                      {/* 2. Persona Selector Trigger Button */}
                      <button
                        type="button"
                        onClick={() => setIsMobilePersonaModalOpen(true)}
                        className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-700/80 flex items-center justify-center transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                        title={t("Pilih Karakter Persona", "Select Persona Character")}
                        aria-label={t("Pilih Persona", "Select Persona")}
                      >
                        <Bot className="w-4 h-4 text-emerald-400" />
                      </button>

                      {/* 3. History Selector Trigger Button */}
                      <button
                        type="button"
                        onClick={() => setIsMobileHistoryModalOpen(prev => !prev)}
                        className={`p-2.5 rounded-xl border flex items-center justify-center transition-all shadow-md active:scale-95 cursor-pointer shrink-0 ${
                          isMobileHistoryModalOpen
                            ? "bg-sky-500/20 border-sky-400 text-sky-200 ring-2 ring-sky-400/40"
                            : "bg-slate-900 hover:bg-slate-850 text-slate-200 border-slate-700/80"
                        }`}
                        title={t("Riwayat Percakapan (Slider Samping)", "Chat History (Side Drawer)")}
                        aria-label={t("Riwayat Percakapan", "Chat History")}
                      >
                        <History className="w-4 h-4 text-sky-400" />
                      </button>

                      {/* 4. Memory & Learning Hub Button */}
                      <button
                        type="button"
                        onClick={() => setIsMemoryModalOpen(true)}
                        className="px-2.5 py-2 sm:px-3 sm:py-2 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 text-violet-200 border border-violet-500/30 flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                        title={t("Memori & Pembelajaran YourSatSet tentang Akun Kamu", "YourSatSet Memory & Learning Profile")}
                        aria-label={t("Memori YourSatSet", "YourSatSet Memory")}
                      >
                        <Brain className="w-4 h-4 text-violet-400 animate-pulse" />
                        <span className="text-[11px] font-mono font-bold hidden sm:inline">
                          {t("Memori", "Memory")} ({userMemory ? (userMemory.keyFacts?.length || 0) + (userMemory.topicsLearned?.length || 0) : 0})
                        </span>
                      </button>
                    </div>

                    {/* Right Side: Chat Baru Button */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCreateNewSession(selectedPersonaId)}
                        className="px-2.5 py-2 sm:px-3 sm:py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5 border border-emerald-500/30 transition-all cursor-pointer shadow-sm active:scale-95 shrink-0"
                        title={t("Mulai Sesi Chat Baru", "Start New Chat Session")}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span className="font-mono">{t("Chat Baru", "New Chat")}</span>
                      </button>
                    </div>
                  </div>

                  {/* Row 2 (Profile Header): Photo profile background adapting to active persona */}
                  <div className={`flex items-center justify-between gap-2.5 p-2.5 sm:p-3 rounded-xl transition-all duration-300 ${activePersona.glowBg} border ${activePersona.chatBubbleBorder} min-w-0 shadow-sm`}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="relative shrink-0">
                        <div 
                          onClick={() => setIsMobilePersonaModalOpen(true)}
                          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl ${activePersona.gradientAvatar} flex items-center justify-center text-slate-950 font-bold shadow-lg text-2xl transform -rotate-3 hover:rotate-0 transition-transform cursor-pointer border border-white/20 no-invert persona-avatar`}
                        >
                          <span className="select-none pointer-events-none no-invert inline-block">{activePersona.icon}</span>
                        </div>
                        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-emerald-400 border-2 border-slate-950 animate-pulse"></span>
                      </div>
                      <div className="flex flex-col justify-center min-w-0 gap-1 sm:gap-1.5">
                        <span className="font-display font-bold text-sm sm:text-base md:text-lg text-slate-100 truncate leading-tight">
                          YourSatSet • {activePersona.name}
                        </span>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`inline-block text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border whitespace-nowrap shadow-xs ${activePersona.bgBadge}`}>
                            {activePersona.shortName}
                          </span>
                          <span className="text-[10px] text-slate-400 truncate max-w-[180px] sm:max-w-md hidden xs:inline">{activePersona.tagline}</span>
                        </div>
                      </div>
                    </div>

                    {/* Quick Tools in Header */}
                    <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => triggerBedahOrLanjut('bedah')}
                        disabled={isLoading}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 text-[11px] font-mono active:scale-95 shadow-sm"
                        title={t("Bedah Solusi Terstruktur", "Structured Solution Breakdown")}
                      >
                        <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{t("Bedah", "Dissect")}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => triggerBedahOrLanjut('lanjut')}
                        disabled={isLoading}
                        className="px-2.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 text-[11px] font-mono active:scale-95 shadow-sm"
                        title={t("Lanjutkan ke Tahap Solusi Berikutnya", "Continue to Next Solution Step")}
                      >
                        <ArrowRight className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span>{t("Yuk Lanjut!", "Next Step!")}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRunPlayground(t("[MINTA RINGKASAN CHAT] Tolong buatkan ringkasan / summary utuh dari seluruh riwayat curhat dan solusi yang dibahas dalam percakapan ini secara rapi, indah, dan terstruktur.", "[REQUEST CHAT SUMMARY] Please create a neat, structured summary of this entire conversation and all solutions discussed."))}
                        disabled={isLoading || chatMessages.length < 2}
                        className="px-2.5 py-1.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/30 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 text-[11px] font-mono active:scale-95 shadow-sm"
                        title={t("Buat Ringkasan Curhat & Solusi", "Generate Chat & Solution Summary")}
                      >
                        <FileText className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                        <span>{t("Ringkasan", "Summary")}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowSavedModal(true)}
                        className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-300 hover:text-pink-300 border border-slate-800 flex items-center gap-1.5 transition-all cursor-pointer text-[11px] font-mono active:scale-95 shadow-sm"
                      >
                        <FolderHeart className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                        <span>{t("Tersimpan", "Saved")} ({savedSolutions.length})</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleCopyFullChat}
                        className="p-2 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 border border-slate-800 flex items-center justify-center transition-all text-[11px] font-mono cursor-pointer active:scale-95"
                        title={t("Salin percakapan", "Copy conversation")}
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={handleClearCurrentChat}
                        className="p-2 rounded-xl bg-slate-900 hover:bg-rose-950/40 text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-500/40 flex items-center justify-center transition-all text-[11px] font-mono cursor-pointer active:scale-95"
                        title={t("Bersihkan chat saat ini", "Clear current chat")}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Real-time Learning Notification Toast */}
                  {memoryToast && (
                    <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-violet-950/80 border border-violet-500/40 text-violet-200 text-xs shadow-lg animate-fade-in">
                      <div className="flex items-center gap-2 min-w-0">
                        <Sparkles className="w-4 h-4 text-violet-400 shrink-0 animate-bounce" />
                        <span className="truncate">{memoryToast}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsMemoryModalOpen(true)}
                        className="text-[10px] font-mono font-bold text-violet-300 underline hover:text-white shrink-0 cursor-pointer"
                      >
                        {t("Lihat", "View")}
                      </button>
                    </div>
                  )}
                </div>

                {/* Quick Sample Curhat Starters: hidden once conversation has started by user */}
                {!chatMessages.some((m) => m.sender === 'user') && (
                  <div className="pt-1 relative z-10 animate-fade-in">
                    <div className="flex items-center justify-between mb-1.5 px-1">
                      <span className="text-[10px] text-slate-400 font-mono font-semibold flex items-center gap-1.5">
                        <span>{t("Kategori Topik & Curhat Cepat:", "Quick Topic & Confidant Starters:")}</span>
                      </span>
                    </div>
                    <div className="flex overflow-x-auto gap-2 pb-2 pt-0.5 snap-x snap-mandatory [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] px-1 -mx-1">
                      {(lang === "en" ? [
                        { emoji: "💖", text: "Heavy heart & overthinking?", prompt: "Hey YourSatSet, my heart feels heavy and I'm overthinking a lot... Could you talk with me so I can feel calmer, lighter, and let go? 🌿✨" },
                        { emoji: "🤯", text: "Tasks piling up & feeling burnt out?", prompt: "Work and tasks are piling up badly and I feel burnt out—I'm overwhelmed and don't know where to start... 🥺" },
                        { emoji: "💕", text: "Confused or arguing with your partner?", prompt: "Hey... 🥺 I'm feeling confused and unsettled about my relationship with my partner... Something feels off and hard to talk about. Can you listen and give some clarity? 🐾💕" },
                        { emoji: "🧠", text: "Analyze patterns & objective logic?", prompt: "Please analyze this situation calmly and objectively. Break down the cause-and-effect patterns without emotional drama! 📊" },
                        { emoji: "🔥", text: "Need a reality check & motivation boost?", prompt: "I've been slacking off and making too many excuses lately. Hit me with a reality check and spark my drive back up! 🔥" },
                        { emoji: "🌿", text: "Focus on real action today?", prompt: "Skip the long theory. Guide me straight on 'So, what should I do right now?' step-by-step to sort this out. 🎯" }
                      ] : [
                        { emoji: "💖", text: "Hati lagi ganjel & overthinking?", prompt: "Halo YourSatSet, perasaanku lagi ganjel dan overthinking banget nih... Boleh bantu temenin ngobrol biar hati jadi lebih tenang, enteng, dan bisa let go? 🌿✨" },
                        { emoji: "🤯", text: "Kerjaan numpuk & berasa burnout?", prompt: "Kerjaan kantor dan tugas numpuk parah sampai burnout, aku pusing dan gak tau harus mulai dari mana... 🥺" },
                        { emoji: "💕", text: "Lagi galau atau marahan sama doi?", prompt: "Halo... 🥺 Aku lagi galau dan bingung banget nih soal hubunganku sama Ayang... Rasanya ada yang ganjel tapi susah diomongin. Boleh temenin aku cerita dan kasih saran biar plong? 🐾💕" },
                        { emoji: "🧠", text: "Bedah pola & logika objektif?", prompt: "Tolong analisis situasi ini secara dingin dan objektif. Bedah pola sebab-akibatnya tanpa drama emosi! 📊" },
                        { emoji: "🔥", text: "Butuh tamparan realita & bakar mental?", prompt: "Gua lagi ngerasa mager dan banyak bikin alasan nih. Tolong tampar kehaluan gua dan bakar semangat biar gua gak lembek! 🔥" },
                        { emoji: "🌿", text: "Fokus aksi nyata hari ini?", prompt: "Gak usah berteori panjang lebar. Tolong pandu aku: 'Lalu, kita harus apa sekarang?' untuk membereskan masalah ini step-by-step. 🎯" }
                      ]).map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSelectQuickTopic(chip.prompt)}
                          className={`shrink-0 snap-start px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:bg-slate-850 text-slate-300 hover:text-slate-100 hover:border-slate-700 active:scale-95 text-xs font-medium transition-all cursor-pointer shadow-sm flex items-center whitespace-nowrap min-h-[36px]`}
                        >
                          <span className="no-invert inline-block mr-1.5 emoji select-none text-sm leading-none" data-emoji="true">{chip.emoji}</span>
                          <span>{chip.text}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Chat Message Stream */}
                <div 
                  ref={chatMessagesContainerRef}
                  onScroll={handleChatScroll}
                  className="space-y-4 min-h-[340px] max-h-[480px] sm:max-h-[520px] overflow-y-auto overscroll-contain pr-1 text-xs sm:text-sm font-sans relative z-10 pt-2 pb-0 scroll-smooth"
                >
                  {chatMessages.map((msg, i) => {
                    const isAssistant = msg.sender === 'assistant';
                    const isPreviousSameSender = i > 0 && chatMessages[i - 1].sender === msg.sender;

                    return (
                      <div 
                        key={i} 
                        className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end items-end' : 'justify-start items-start'} ${isPreviousSameSender ? '-mt-1' : ''}`}
                      >
                        {isAssistant && (
                          <div className="w-8 shrink-0 flex justify-center">
                            {!isPreviousSameSender && (
                              <div className={`w-8 h-8 rounded-2xl ${activePersona.gradientAvatar} text-slate-950 font-bold flex items-center justify-center shadow-md text-sm mt-0.5 transform -rotate-3 border border-white/20 no-invert persona-avatar`}>
                                <span className="select-none pointer-events-none no-invert inline-block">{activePersona.icon}</span>
                              </div>
                            )}
                          </div>
                        )}
                        <div 
                          className={`p-3.5 sm:p-4 rounded-2xl max-w-[85%] leading-relaxed ${
                            msg.sender === 'user'
                              ? 'bg-gradient-to-r from-emerald-600/30 to-teal-600/30 border border-emerald-500/40 text-emerald-100 font-medium text-xs sm:text-sm shadow-md ' + (isPreviousSameSender ? 'rounded-tr-2xl' : 'rounded-tr-none')
                              : `${activePersona.chatBubbleBg} border ${activePersona.chatBubbleBorder} text-slate-100 font-normal text-xs sm:text-sm shadow-lg ` + (isPreviousSameSender ? 'rounded-tl-2xl' : 'rounded-tl-none')
                          }`}
                        >
                          {!isPreviousSameSender && (
                            <div className="text-[9px] font-mono text-slate-400 opacity-90 mb-1 flex justify-between gap-4 font-normal">
                              <span className="font-semibold text-slate-300">{msg.time}</span>
                            </div>
                          )}
                          
                          {isAssistant ? (
                            <>
                              {i === chatMessages.length - 1 ? (
                                <TypewriterText text={msg.text} />
                              ) : (
                                <div className="prose prose-invert max-w-none text-slate-100 font-sans text-xs sm:text-sm leading-relaxed">
                                  <Markdown rehypePlugins={[rehypeRaw]}>{wrapEmojis(msg.text)}</Markdown>
                                </div>
                              )}

                              {/* SMART SERVICE BRIDGE ACTION CARDS INTEGRATION */}
                              {msg.serviceSuggestion === 'prompting' && (
                                <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-sky-950/80 via-indigo-950/70 to-slate-900/90 border border-sky-400/40 shadow-lg shadow-sky-500/10 space-y-2 text-left animate-fade-in">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-sky-300 font-mono text-[10px] sm:text-[11px] font-bold">
                                      <Sparkles className="w-3.5 h-3.5 text-sky-400 animate-pulse" />
                                      <span>{t("Integrasi Layanan: Formula Prompt Pro", "Service Integration: Formula Prompt Set")}</span>
                                    </div>
                                    <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                                      Multi-Engine
                                    </span>
                                  </div>
                                  <p className="text-[11px] sm:text-xs text-slate-200 leading-relaxed font-sans">
                                    {lang === "en" ? (
                                      <>Turn this idea into a precision <strong>AI Mega-Prompt</strong> for Midjourney, Flux, ChatGPT, Claude, or viral content scripts with our live simulator!</>
                                    ) : (
                                      <>Racik ide prompt ini menjadi <strong>Mega-Prompt AI</strong> presisi untuk Midjourney, Flux, ChatGPT, Claude, atau skrip konten viral dengan simulator langsung!</>
                                    )}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => handleBridgeToFormulaPromptFromChat(msg.text)}
                                    className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-slate-950 font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-sky-500/20 active:scale-95 cursor-pointer mt-1"
                                  >
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>{t("Buka di Formula Prompt Pro", "Open in Formula Prompt Set")}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}

                              {msg.serviceSuggestion === 'dashboard' && (
                                <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-amber-950/80 via-slate-900/90 to-slate-950/90 border border-amber-400/40 shadow-lg shadow-amber-500/10 space-y-2 text-left animate-fade-in">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-amber-300 font-mono text-[10px] sm:text-[11px] font-bold">
                                      <LayoutDashboard className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                                      <span>{t("Rekomendasi Solusi: Task Set Hub", "Recommended Solution: Task Set Hub")}</span>
                                    </div>
                                  </div>
                                  <p className="text-[11px] sm:text-xs text-slate-200 leading-relaxed font-sans">
                                    {lang === "en" ? (
                                      <>Map your workload into an <strong>Eisenhower Priority Matrix</strong>, schedule <strong>Pomodoro Time Blocking</strong>, and sync straight to Google Sheets / Calendar for instant mental clarity!</>
                                    ) : (
                                      <>Petakan beban tugasmu ke <strong>Matrix Prioritas Eisenhower</strong>, jadwalkan <strong>Time Blocking Pomodoro</strong>, dan sinkronkan langsung ke Google Sheets / Kalender agar pikiran langsung plong!</>
                                    )}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => handleBridgeToTaskHubFromChat(msg.text)}
                                    className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/20 active:scale-95 cursor-pointer mt-1"
                                  >
                                    <LayoutDashboard className="w-3.5 h-3.5" />
                                    <span>{t("Urai Tugas di Task Set Hub", "Sort Tasks in Task Set Hub")}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}

                              {msg.serviceSuggestion === 'automation' && (
                                <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-teal-950/80 via-emerald-950/70 to-slate-900/90 border border-teal-400/40 shadow-lg shadow-teal-500/10 space-y-2 text-left animate-fade-in">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-teal-300 font-mono text-[10px] sm:text-[11px] font-bold">
                                      <Zap className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
                                      <span>{t("Rekomendasi Layanan: Workflow Otomasi", "Recommended Service: Otomasi Set")}</span>
                                    </div>
                                    <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30">
                                      No-Code Engine
                                    </span>
                                  </div>
                                  <p className="text-[11px] sm:text-xs text-slate-200 leading-relaxed font-sans">
                                    {lang === "en" ? (
                                      <>Automate repetitive workflows with ready-to-deploy <strong>Zapier, Make.com, n8n, &amp; Telegram Bot</strong> blueprints with zero coding hassle!</>
                                    ) : (
                                      <>Otomatiskan alur kerja berulang dengan blueprint <strong>Zapier, Make.com, n8n, &amp; Telegram Bot</strong> siap pakai tanpa repot coding!</>
                                    )}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => handleBridgeToAutomationFromChat(msg.text)}
                                    className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-teal-500/20 active:scale-95 cursor-pointer mt-1"
                                  >
                                    <Zap className="w-3.5 h-3.5" />
                                    <span>{t("Buat Otomasi di Workflow Hub", "Build Automation in Otomasi Set")}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}

                              {msg.serviceSuggestion === 'creator-lab' && (
                                <div className="mt-3 p-3.5 rounded-xl bg-gradient-to-r from-purple-950/80 via-pink-950/70 to-slate-900/90 border border-purple-400/40 shadow-lg shadow-purple-500/10 space-y-2 text-left animate-fade-in">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-purple-300 font-mono text-[10px] sm:text-[11px] font-bold">
                                      <Layers className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                                      <span>{t("Rekomendasi Layanan: Creator Lab Set", "Recommended Service: Creator Lab Set")}</span>
                                    </div>
                                    <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                      Digital Product
                                    </span>
                                  </div>
                                  <p className="text-[11px] sm:text-xs text-slate-200 leading-relaxed font-sans">
                                    {lang === "en" ? (
                                      <>Build <strong>Viral Carousel Slides, UGC Ad Briefs, Landing Page Copy</strong>, or sellable digital product packaging in minutes!</>
                                    ) : (
                                      <>Bikin <strong>Slide Carousel Viral, Brief UGC Ads, Copy Landing Page</strong>, atau packaging produk digital siap jual dalam hitungan menit!</>
                                    )}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => handleBridgeToCreatorLabFromChat(msg.text)}
                                    className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-slate-950 font-bold text-[11px] sm:text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-purple-500/20 active:scale-95 cursor-pointer mt-1"
                                  >
                                    <Layers className="w-3.5 h-3.5" />
                                    <span>{t("Buka Studio di Creator Lab Set", "Open Studio in Creator Lab Set")}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              )}
                            </>
                          ) : (
                            <p className="whitespace-pre-wrap text-xs sm:text-sm font-medium" dangerouslySetInnerHTML={{ __html: wrapEmojisForHTML(msg.text) }} />
                          )}
                        </div>
                        {msg.sender === 'user' && (
                          <div className="w-8 shrink-0 flex justify-center">
                            {!isPreviousSameSender && (
                              <div className="w-8 h-8 rounded-xl bg-slate-850 border border-slate-700 flex items-center justify-center text-xs shadow-sm no-invert" title={t("Kamu", "You")}>
                                👤
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {isLoading && (
                    <div className="flex gap-2.5 justify-start items-start animate-fade-in">
                      <div className="w-8 h-8 rounded-2xl bg-gradient-to-tr from-pink-800 via-rose-800 to-pink-900 text-slate-950 font-bold flex items-center justify-center shrink-0 shadow-md text-sm mt-0.5 transform -rotate-3 border border-white/20 no-invert">
                        😉
                      </div>
                      <div className={`px-4 py-3 rounded-2xl ${activePersona.chatBubbleBg} border ${activePersona.chatBubbleBorder} flex items-center gap-1.5 rounded-tl-none shadow-lg`}>
                        <span className={`w-2 h-2 rounded-full ${activePersona.dotGlow} animate-bounce [animation-delay:-0.3s]`}></span>
                        <span className={`w-2 h-2 rounded-full ${activePersona.dotGlow} animate-bounce [animation-delay:-0.15s]`}></span>
                        <span className={`w-2 h-2 rounded-full ${activePersona.dotGlow} animate-bounce`}></span>
                      </div>
                    </div>
                  )}

                  {/* Rekomendasi Ekosistem Layanan di Akhir Percakapan (Hanya muncul setelah Tahap 7 selesai) */}
                  {!isLoading && chatMessages.some(m => m.sender === 'assistant' && (m.text.toLowerCase().includes('tahap 7') || m.text.toLowerCase().includes('stage 7') || m.text.toLowerCase().includes('inget ya!') || m.text.toLowerCase().includes('remember this!') || Boolean(m.serviceSuggestion))) && (
                    <div className="pt-3 pb-1 border-t border-slate-800/60 mt-4 animate-fade-in space-y-2.5">
                      <div className="flex items-center justify-between px-1">
                        <div className="flex items-center gap-1.5 text-slate-300 text-[11px] sm:text-xs font-semibold">
                          <Compass className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{t("Rekomendasi Layanan Lanjutan (Tahap Akhir Solusi)", "Recommended Next Services (Final Action Stage)")}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono">{t("Pilih aksi nyata:", "Choose real action:")}</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const lastMsg = [...chatMessages].reverse().find(m => m.sender === 'user')?.text || '';
                            handleBridgeToTaskHubFromChat(lastMsg);
                          }}
                          className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-amber-500/40 text-left transition-all group cursor-pointer shadow-sm"
                        >
                          <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px] mb-1">
                            <LayoutDashboard className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                            <span>Task Set Hub</span>
                          </div>
                          <p className="text-[10px] text-slate-400 line-clamp-2 leading-tight">{t("Urai prioritas kerja & time blocking Pomodoro.", "Prioritize tasks & Pomodoro time blocking.")}</p>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const lastMsg = [...chatMessages].reverse().find(m => m.sender === 'assistant')?.text || '';
                            handleBridgeToFormulaPromptFromChat(lastMsg);
                          }}
                          className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-sky-500/40 text-left transition-all group cursor-pointer shadow-sm"
                        >
                          <div className="flex items-center gap-1.5 text-sky-400 font-bold text-[11px] mb-1">
                            <Sparkles className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                            <span>Formula Prompt Set</span>
                          </div>
                          <p className="text-[10px] text-slate-400 line-clamp-2 leading-tight">{t("Racik mega-prompt multi-engine AI presisi.", "Craft precision multi-engine AI mega-prompts.")}</p>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const lastMsg = [...chatMessages].reverse().find(m => m.sender === 'assistant')?.text || '';
                            handleBridgeToAutomationFromChat(lastMsg);
                          }}
                          className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-teal-500/40 text-left transition-all group cursor-pointer shadow-sm"
                        >
                          <div className="flex items-center gap-1.5 text-teal-400 font-bold text-[11px] mb-1">
                            <Zap className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                            <span>Otomasi Set</span>
                          </div>
                          <p className="text-[10px] text-slate-400 line-clamp-2 leading-tight">{t("Blueprint Make, Zapier & Telegram Bot.", "Make, Zapier & Telegram Bot blueprints.")}</p>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const lastMsg = [...chatMessages].reverse().find(m => m.sender === 'assistant')?.text || '';
                            handleBridgeToCreatorLabFromChat(lastMsg);
                          }}
                          className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-purple-500/40 text-left transition-all group cursor-pointer shadow-sm"
                        >
                          <div className="flex items-center gap-1.5 text-purple-400 font-bold text-[11px] mb-1">
                            <Layers className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
                            <span>Creator Lab Set</span>
                          </div>
                          <p className="text-[10px] text-slate-400 line-clamp-2 leading-tight">{t("Carousel slide, UGC brief & produk digital.", "Carousel slides, UGC briefs & digital products.")}</p>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Auto-scroll target anchor */}
                  <div ref={chatBottomRef} className="h-0.5 w-full shrink-0" />
                </div>
              </div>

            {/* FLOATING GLASS DOCK: FORM CHAT & CREATE UR MIND-TRA SET (MELAYANG DI BAWAH LAYAR / DI LUAR BOX BOT CHAT) */}
            <div className={`fixed bottom-32 sm:bottom-40 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-4xl z-50 p-2.5 sm:p-3 rounded-2xl ${
              getPersonaGlassBg(selectedPersonaId, theme === 'dark')
            } ${theme === 'dark' ? 'backdrop-blur-2xl' : ''} border space-y-2 no-invert transition-all animate-fade-in`}>
              {/* Top Bar: "Create ur mind-tra set" button & Persona Status */}
              <div className="flex items-center justify-between gap-2 px-1">
                <button
                  type="button"
                  onClick={() => handleOpenQuoteBanner()}
                  className={`px-3 py-1.5 rounded-xl bg-gradient-to-r ${theme === 'dark' ? 'from-pink-500/25 via-purple-500/25 to-emerald-500/20 hover:from-pink-500/35 hover:via-purple-500/35 hover:to-emerald-500/30 text-pink-200 hover:text-white border-pink-400/40 hover:border-pink-300/70' : 'from-pink-500/10 via-purple-500/10 to-emerald-500/10 hover:from-pink-500/20 hover:via-purple-500/20 hover:to-emerald-500/20 text-pink-600 hover:text-pink-700 border-pink-300/40 hover:border-pink-400/60'} border text-[11px] font-display font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95`}
                  title={t('Buat Image Banner Quotes "ur mind-tra set"', 'Create Quote Banner Image "ur mind-tra set"')}
                >
                  <Sparkles className={`w-3.5 h-3.5 ${theme === 'dark' ? 'text-pink-300' : 'text-pink-500'} animate-pulse`} />
                  <span>Create ur mind-tra set</span>
                </button>
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 select-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span className={`hidden sm:inline ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>{activePersona.name}</span>
                </div>
              </div>

              {/* Chat Input Bar */}
              <div className="flex gap-2 items-end">
                <textarea
                  ref={chatInputRef}
                  rows={1}
                  value={userInstructions}
                  onChange={(e) => setUserInstructions(e.target.value)}
                  placeholder={t("sampaikan di sini . . . ", "share your thoughts here . . . ")}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      if (!isLoading && userInstructions.trim()) {
                        handleRunPlayground();
                        setTimeout(() => scrollToChatBottom("smooth"), 10);
                        setTimeout(() => scrollToChatBottom("smooth"), 100);
                        setTimeout(() => scrollToChatBottom("smooth"), 300);
                      }
                    }
                  }}
                  className={`flex-1 px-3.5 py-2.5 ${theme === 'dark' ? 'bg-slate-900/70 border-slate-700/80 text-slate-100 placeholder-slate-400' : 'bg-slate-50/70 border-slate-300/80 text-slate-900 placeholder-slate-500'} border rounded-xl focus:outline-none focus:border-emerald-400 focus:ring-1 focus:ring-emerald-500/30 text-xs sm:text-sm font-sans transition-all shadow-inner resize-none min-h-[42px] max-h-[140px] overflow-hidden focus:overflow-y-auto leading-relaxed`}
                />
                <button
                  type="button"
                  onClick={() => handleRunPlayground()}
                  disabled={isLoading || !userInstructions.trim()}
                  className={`w-[42px] h-[42px] ${
                    theme === 'dark'
                      ? 'bg-gradient-to-tr from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  } font-bold rounded-xl transition-all flex items-center justify-center cursor-pointer shadow-md active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed shrink-0 self-end`}
                  title={t("Kirim Pesan", "Send Message")}
                  aria-label={t("Kirim Pesan", "Send Message")}
                >
                  {isLoading ? (
                    <RefreshCw className={`w-4 h-4 animate-spin ${theme === 'dark' ? 'text-slate-950' : 'text-white'}`} />
                  ) : (
                    <Send className={`w-4 h-4 ${theme === 'dark' ? 'text-slate-950' : 'text-white'}`} />
                  )}
                </button>
              </div>

              {/* REAL HUMAN SUPPORT BUTTON (NONAKTIF / COMING SOON) */}
              <div className="pt-3 flex flex-col items-center justify-center w-full relative">
                {csNotice && (
                  <div className="absolute -top-7 px-3 py-1 bg-slate-900 text-amber-300 border border-amber-500/50 rounded-full text-[10px] font-mono shadow-xl animate-fade-in whitespace-nowrap z-20 flex items-center gap-1.5 backdrop-blur-md">
                    <Info className="w-3 h-3 text-amber-400 shrink-0" />
                    <span>{t("Layanan ini akan segera hadir", "This service is coming soon")}</span>
                  </div>
                )}
                <button 
                  type="button"
                  onClick={() => {
                    setCsNotice(true);
                    setTimeout(() => setCsNotice(false), 3000);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${
                    theme === 'dark'
                      ? 'bg-slate-900/40 border-slate-800 text-slate-500'
                      : 'bg-slate-200/60 border-slate-300 text-slate-600'
                  } text-[10px] font-mono opacity-60 cursor-not-allowed select-none`}
                  title={t("Hubungkan dengan tim manusia asli (Coming Soon)", "Connect with a real human team (Coming Soon)")}
                >
                  <MessageCircle className={`w-3 h-3 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`} />
                  <span>connect with real people</span>
                </button>
              </div>
            </div>

            {/* BACKDROP OVERLAY FOR ALL SIDE SLIDER DRAWERS */}
            {(isMobilePersonaModalOpen || isMobileHistoryModalOpen || isMobileAllActionsMenuOpen) && (
              <div 
                className="absolute inset-0 bg-slate-950/75 backdrop-blur-md z-30 transition-opacity animate-fade-in cursor-pointer"
                onClick={() => {
                  setIsMobilePersonaModalOpen(false);
                  setIsMobileHistoryModalOpen(false);
                  setIsMobileAllActionsMenuOpen(false);
                }}
              />
            )}

            {/* ============================================================ */}
            {/* 1. SEPARATE MOBILE PERSONA SELECTOR PANEL (SLIDE RIGHT WITH GLASS) */}
            {/* ============================================================ */}
            {isMobilePersonaModalOpen && (
              <div className="absolute inset-y-0 left-0 z-40 w-80 max-w-[85vw] h-full bg-slate-950/95 backdrop-blur-2xl border-r border-slate-800/80 p-5 overflow-y-auto animate-slide-right flex flex-col justify-between space-y-4 shadow-2xl text-left">
                <div className="space-y-4">
                  {/* Persona Modal Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-8 h-8 rounded-xl ${activePersona.gradientAvatar} text-slate-950 font-black flex items-center justify-center text-sm shadow transform -rotate-3 border border-white/20 no-invert`}>
                        {activePersona.icon}
                      </div>
                      <div className="flex flex-col space-y-0.5">
                        <h3 className="font-display font-bold text-sm text-slate-100">{t("Pilih Karakter Partnermu", "Choose Your Partner Persona")}</h3>
                        <span className="text-[10px] text-slate-400 font-mono">{t("Mau gaya komunikasi seperti apa?", "What communication style do you prefer?")}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsMobilePersonaModalOpen(false)}
                      className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-slate-100 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Persona Options */}
                  <div className="space-y-2">
                    {localizedPersonas.map((persona) => {
                      const isSelected = selectedPersonaId === persona.id;
                      return (
                        <button
                          key={persona.id}
                          type="button"
                          onClick={() => {
                            handleSelectPersona(persona.id);
                            setIsMobilePersonaModalOpen(false);
                          }}
                          className={`w-full p-3 rounded-2xl text-left transition-all flex items-start gap-3 cursor-pointer border ${
                            isSelected
                              ? persona.activeBorderClass
                              : "bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-900"
                          }`}
                        >
                          <span className="text-2xl shrink-0 mt-0.5 no-invert inline-block emoji select-none" data-emoji="true">{persona.icon}</span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`text-xs font-bold ${isSelected ? 'text-slate-100' : 'text-slate-200'}`}>{persona.name}</span>
                              {persona.shortName && persona.shortName !== persona.name && (
                                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border shrink-0 ${persona.bgBadge}`}>
                                  {persona.shortName}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-300 font-medium mt-1 leading-snug">{persona.tagline}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{persona.description}</p>
                          </div>
                          {isSelected && <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* 2. CHAT HISTORY SLIDE-OVER DRAWER (SLIDE FROM SIDE WITH GLASS) */}
            {/* ============================================================ */}
            {isMobileHistoryModalOpen && (
              <div className="absolute inset-y-0 left-0 z-40 w-80 max-w-[85vw] h-full bg-slate-950/95 backdrop-blur-2xl border-r border-slate-800/80 p-5 overflow-y-auto animate-slide-right flex flex-col justify-between space-y-4 shadow-2xl text-left">
                <div className="space-y-4">
                  {/* History Modal Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/40 text-sky-400 font-bold flex items-center justify-center text-sm shadow">
                        <History className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col space-y-0.5">
                        <h3 className="font-display font-bold text-sm text-slate-100">{t("Riwayat Percakapan", "Chat History")}</h3>
                        <span className="text-[10px] text-slate-400 font-mono">{t("Daftar sesi curhat tersimpan", "Saved chat sessions")} ({chatSessions.length})</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsMobileHistoryModalOpen(false)}
                      className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-slate-100 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      handleCreateNewSession(selectedPersonaId);
                      setIsMobileHistoryModalOpen(false);
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center justify-center gap-1.5 border border-emerald-500/30 shadow-sm transition-all cursor-pointer active:scale-95"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{t("+ Mulai Percakapan Baru", "+ Start New Conversation")}</span>
                  </button>

                  {/* Search Input for Chat History */}
                  {chatSessions.length > 3 && (
                    <div className="relative">
                      <input
                        type="text"
                        value={historySearchQuery}
                        onChange={(e) => setHistorySearchQuery(e.target.value)}
                        placeholder={t("Cari sesi chat...", "Search chat sessions...")}
                        className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500/60 font-sans"
                      />
                    </div>
                  )}

                  {/* History Session List */}
                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {chatSessions
                      .filter(s => !historySearchQuery || s.title.toLowerCase().includes(historySearchQuery.toLowerCase()))
                      .map((session) => {
                        const isCurrent = session.id === activeSessionId;
                        const sessionPersona = localizedPersonas.find(p => p.id === session.personaId) || localizedPersonas[0];
                        return (
                          <div
                            key={session.id}
                            onClick={() => {
                              handleSelectSession(session.id);
                              setIsMobileHistoryModalOpen(false);
                            }}
                            className={`p-3 rounded-2xl flex items-center justify-between gap-2.5 border cursor-pointer transition-all ${
                              isCurrent
                                ? "bg-slate-900 border-sky-500/60 text-slate-100 ring-1 ring-sky-500/40 shadow-sm"
                                : "bg-slate-900/40 border-slate-800 text-slate-300 hover:bg-slate-900/70"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                              <span className="text-base shrink-0 no-invert inline-block emoji select-none" data-emoji="true">{sessionPersona.icon}</span>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-semibold truncate text-slate-200" dangerouslySetInnerHTML={{ __html: wrapEmojisForHTML(session.title) }} />
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border ${sessionPersona.bgBadge}`}>
                                    {sessionPersona.shortName}
                                  </span>
                                  <span className="text-[9px] text-slate-500 font-mono">
                                    {new Date(session.updatedAt).toLocaleTimeString(lang === "en" ? 'en-US' : 'id-ID', { hour: '2-digit', minute: '2-digit' })} • {session.messages.length} {t("pesan", "msgs")}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                if (e.nativeEvent) {
                                  e.nativeEvent.stopImmediatePropagation?.();
                                }
                                handleDeleteSession(session.id, e);
                              }}
                              className="p-1.5 hover:bg-rose-500/20 text-rose-400 hover:text-rose-200 rounded-lg transition-all shrink-0 cursor-pointer relative z-20"
                              title={t("Hapus sesi ini", "Delete this session")}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* History Footer Actions */}
                <div className="pt-2 border-t border-slate-800 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSavedModal(true);
                      setIsMobileHistoryModalOpen(false);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 flex items-center justify-center gap-1.5 text-xs font-mono cursor-pointer active:scale-95"
                  >
                    <FolderHeart className="w-3.5 h-3.5 text-pink-400" />
                    <span>{t("Solusi", "Saved")} ({savedSolutions.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleCopyFullChat();
                      setIsMobileHistoryModalOpen(false);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 flex items-center justify-center gap-1.5 text-xs font-mono cursor-pointer active:scale-95"
                  >
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                    <span>{t("Salin Chat", "Copy Chat")}</span>
                  </button>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* 3. BURGER MENU (SLIDE FROM SIDE WITH GLASS + DROPDOWN ACCORDIONS) */}
            {/* ============================================================ */}
            {isMobileAllActionsMenuOpen && (
              <div className="absolute inset-y-0 left-0 z-40 w-80 max-w-[85vw] h-full bg-slate-950/85 backdrop-blur-xl border-r border-slate-800/80 animate-slide-right flex flex-col justify-between shadow-2xl text-left overflow-hidden">
                
                {/* Sticky Header */}
                <div className="sticky top-0 bg-slate-950/90 backdrop-blur-xl p-5 pb-3 border-b border-slate-800/90 z-20 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-pink-500/20 border border-pink-500/40 text-pink-400 font-bold flex items-center justify-center text-sm shadow">
                      <Menu className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col space-y-0.5">
                      <h3 className="font-display font-bold text-sm text-slate-100">Menu YourSatSet</h3>
                      <span className="text-[10px] text-slate-400 font-mono">{t("Navigasi & Personalisasi", "Navigation & Personalization")}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileAllActionsMenuOpen(false)}
                    className="p-1.5 rounded-xl bg-slate-900 text-slate-400 hover:text-slate-100 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-5 py-4 space-y-3">

                  {/* ACCORDION 1: PILIH KARAKTER PERSONA */}
                  <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setBurgerOpenSection(prev => ({ ...prev, persona: !prev.persona }))}
                      className="w-full p-3 flex items-center justify-between text-left text-xs font-bold text-slate-200 hover:bg-slate-900 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Bot className="w-4 h-4 text-emerald-400" />
                        <span>{t("Pilih Karakter Partnermu", "Choose Your Partner Persona")}</span>
                      </div>
                      <span className="text-slate-400 text-xs">{burgerOpenSection.persona ? '▲' : '▼'}</span>
                    </button>

                    {burgerOpenSection.persona && (
                      <div className="p-3 pt-3 space-y-2 border-t border-slate-800/80 mt-1">
                        {localizedPersonas.map((persona) => {
                          const isSelected = selectedPersonaId === persona.id;
                          return (
                            <button
                              key={persona.id}
                              type="button"
                              onClick={() => {
                                handleSelectPersona(persona.id);
                                setIsMobileAllActionsMenuOpen(false);
                              }}
                              className={`w-full p-2.5 rounded-xl text-left transition-all flex items-start gap-2.5 cursor-pointer border ${
                                isSelected
                                  ? persona.activeBorderClass
                                  : "bg-slate-900/80 border-slate-800 text-slate-300 hover:bg-slate-900"
                              }`}
                            >
                              <span className="text-xl shrink-0 mt-0.5 no-invert inline-block emoji select-none" data-emoji="true">{persona.icon}</span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className={`text-xs font-bold ${isSelected ? 'text-slate-100' : 'text-slate-200'}`}>{persona.name}</span>
                                  {persona.shortName && persona.shortName !== persona.name && (
                                    <span className={`text-[8.5px] font-mono font-bold px-1.5 py-0.5 rounded-full border shrink-0 ${persona.bgBadge}`}>
                                      {persona.shortName}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10.5px] text-slate-300 font-medium mt-0.5 leading-snug">{persona.tagline}</p>
                                <p className="text-[9.5px] text-slate-400 mt-0.5 leading-tight">{persona.description}</p>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-1" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* ACCORDION 2: ALAT BANTU SOLUSI */}
                  <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setBurgerOpenSection(prev => ({ ...prev, tools: !prev.tools }))}
                      className="w-full p-3 flex items-center justify-between text-left text-xs font-bold text-slate-200 hover:bg-slate-900 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-amber-400" />
                        <span>{t("Alat Bantu Solusi", "Solution Tools")}</span>
                      </div>
                      <span className="text-slate-400 text-xs">{burgerOpenSection.tools ? '▲' : '▼'}</span>
                    </button>

                    {burgerOpenSection.tools && (
                      <div className="p-3 pt-3 space-y-2 border-t border-slate-800/80 mt-1 grid grid-cols-1 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsMobileAllActionsMenuOpen(false);
                            triggerBedahOrLanjut('bedah');
                          }}
                          disabled={isLoading}
                          className="p-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-200 flex items-center gap-2.5 transition-all text-left"
                        >
                          <div className="w-7 h-7 rounded-lg bg-amber-500/20 flex items-center justify-center shrink-0">
                            <Zap className="w-3.5 h-3.5 text-amber-400" />
                          </div>
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <span className="text-xs font-bold text-amber-200 block leading-tight">{t("Bedah", "Dissect")}</span>
                            <span className="text-[9.5px] text-amber-300/80 block leading-tight">{t("Analisis akar masalah & breakdown langkah", "Root-cause analysis & step breakdown")}</span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsMobileAllActionsMenuOpen(false);
                            triggerBedahOrLanjut('lanjut');
                          }}
                          disabled={isLoading}
                          className="p-2.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-200 flex items-center gap-2.5 transition-all text-left"
                        >
                          <div className="w-7 h-7 rounded-lg bg-sky-500/20 flex items-center justify-center shrink-0">
                            <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
                          </div>
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <span className="text-xs font-bold text-sky-200 block leading-tight">{t("Lanjutkan Percakapan", "Continue Conversation")}</span>
                            <span className="text-[9.5px] text-sky-300/80 block leading-tight">{t("Konfirmasi pemahaman & lanjut eksekusi", "Confirm understanding & proceed to action")}</span>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsMobileAllActionsMenuOpen(false);
                            handleRunPlayground(t("[MINTA RINGKASAN CHAT] Tolong buatkan ringkasan / summary utuh dari seluruh riwayat curhat dan solusi yang dibahas dalam percakapan ini secara rapi, indah, dan terstruktur.", "[REQUEST CHAT SUMMARY] Please create a neat, structured summary of this entire conversation and all solutions discussed."));
                          }}
                          disabled={isLoading || chatMessages.length < 2}
                          className="p-2.5 rounded-xl bg-pink-500/15 hover:bg-pink-500/25 border border-pink-500/30 text-pink-200 flex items-center gap-2.5 transition-all text-left disabled:opacity-50"
                        >
                          <div className="w-7 h-7 rounded-lg bg-pink-500/20 flex items-center justify-center shrink-0">
                            <FileText className="w-3.5 h-3.5 text-pink-400" />
                          </div>
                          <div className="flex-1 min-w-0 space-y-0.5">
                            <span className="text-xs font-bold text-pink-200 block leading-tight">{t("Ringkasan Chat", "Chat Summary")}</span>
                            <span className="text-[9.5px] text-pink-300/80 block leading-tight">{t("Rangkum poin penting & catatan tindakan", "Summarize key points & action notes")}</span>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* ACCORDION 3: KATEGORI TOPIK CURHAT */}
                  <div className="rounded-2xl bg-slate-900/60 border border-slate-800 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setBurgerOpenSection(prev => ({ ...prev, topics: !prev.topics }))}
                      className="w-full p-3 flex items-center justify-between text-left text-xs font-bold text-slate-200 hover:bg-slate-900 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-pink-400" />
                        <span>{t("Kategori Topik Curhat", "Chat Topic Categories")}</span>
                      </div>
                      <span className="text-slate-400 text-xs">{burgerOpenSection.topics ? '▲' : '▼'}</span>
                    </button>

                    {burgerOpenSection.topics && (
                      <div className="p-3 pt-3 space-y-1.5 border-t border-slate-800/80 mt-1">
                        {(lang === "en" ? [
                          { emoji: "💖", text: "Heavy heart & overthinking?", prompt: "Hey YourSatSet, my heart feels heavy and I'm overthinking a lot... Could you talk with me so I can feel calmer, lighter, and let go? 🌿✨" },
                          { emoji: "🤯", text: "Tasks piling up & feeling burnt out?", prompt: "Work and tasks are piling up badly and I feel burnt out—I'm overwhelmed and don't know where to start... 🥺" },
                          { emoji: "💕", text: "Confused or arguing with your partner?", prompt: "Hey... 🥺 I'm feeling confused and unsettled about my relationship with my partner... Something feels off and hard to talk about. Can you listen and give some clarity? 🐾💕" },
                          { emoji: "🧠", text: "Analyze patterns & objective logic?", prompt: "Please analyze this situation calmly and objectively. Break down the cause-and-effect patterns without emotional drama! 📊" },
                          { emoji: "🔥", text: "Need a reality check & motivation boost?", prompt: "I've been slacking off and making too many excuses lately. Hit me with a reality check and spark my drive back up! 🔥" },
                          { emoji: "🌿", text: "Focus on real action today?", prompt: "Skip the long theory. Guide me straight on 'So, what should I do right now?' step-by-step to sort this out. 🎯" }
                        ] : [
                          { emoji: "💖", text: "Hati lagi ganjel & overthinking?", prompt: "Halo YourSatSet, perasaanku lagi ganjel dan overthinking banget nih... Boleh bantu temenin ngobrol biar hati jadi lebih tenang, enteng, dan bisa let go? 🌿✨" },
                          { emoji: "🤯", text: "Kerjaan numpuk & berasa burnout?", prompt: "Kerjaan kantor dan tugas numpuk parah sampai burnout, aku pusing dan gak tau harus mulai dari mana... 🥺" },
                          { emoji: "💕", text: "Lagi galau atau marahan sama doi?", prompt: "Halo... 🥺 Aku lagi galau dan bingung banget nih soal hubunganku sama Ayang... Rasanya ada yang ganjel tapi susah diomongin. Boleh temenin aku cerita dan kasih saran biar plong? 🐾💕" },
                          { emoji: "🧠", text: "Bedah pola & logika objektif?", prompt: "Tolong analisis situasi ini secara dingin dan objektif. Bedah pola sebab-akibatnya tanpa drama emosi! 📊" },
                          { emoji: "🔥", text: "Butuh tamparan realita & bakar mental?", prompt: "Gua lagi ngerasa mager dan banyak bikin alasan nih. Tolong tampar kehaluan gua dan bakar semangat biar gua gak lembek! 🔥" },
                          { emoji: "🌿", text: "Fokus aksi nyata hari ini?", prompt: "Gak usah berteori panjang lebar. Tolong pandu aku: 'Lalu, kita harus apa sekarang?' untuk membereskan masalah ini step-by-step. 🎯" }
                        ]).map((chip, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setIsMobileAllActionsMenuOpen(false);
                              handleSelectQuickTopic(chip.prompt);
                            }}
                            className="w-full p-2 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 text-left text-[11px] text-slate-200 transition-all flex items-center justify-between cursor-pointer active:scale-95"
                          >
                            <span className="font-medium truncate flex items-center">
                              <span className="no-invert inline-block mr-1.5 emoji select-none text-sm leading-none" data-emoji="true">{chip.emoji}</span>
                              <span className="truncate">{chip.text}</span>
                            </span>
                            <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Tools */}
                <div className="sticky bottom-0 bg-slate-950/90 backdrop-blur-xl p-5 pt-3 border-t border-slate-800/90 z-20 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileAllActionsMenuOpen(false);
                      setShowSavedModal(true);
                    }}
                    className="py-2.5 rounded-xl bg-slate-900 text-slate-300 border border-slate-800 flex items-center justify-center gap-1.5 text-xs font-mono"
                  >
                    <FolderHeart className="w-3.5 h-3.5 text-pink-400" />
                    <span>{t("Tersimpan", "Saved")} ({savedSolutions.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileAllActionsMenuOpen(false);
                      handleOpenQuoteBanner();
                    }}
                    className="py-2.5 rounded-xl bg-slate-900 text-pink-300 border border-pink-500/30 flex items-center justify-center gap-1.5 text-xs font-mono font-bold"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                    <span>ur mind-tra set</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* MODULE 2: SAT-SET TASK HUB (TASK STRATEGIST & MULTI-APP INTEGRATIONS) */}
        {/* ---------------------------------------------------- */}
        {selectedTemplate.id === "dashboard" && (
          <div className="space-y-5 p-4 sm:p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 animate-fade-in relative overflow-hidden text-left">
            {/* Executive Gold Ambient Background */}
            <div className="absolute -top-12 -right-12 w-72 h-72 bg-amber-950/40 rounded-full blur-3xl pointer-events-none"></div>

            {/* Persona Header */}
            <div className="flex items-center justify-between pb-3 border-b border-amber-500/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold shadow-md shadow-amber-500/10">
                  <LayoutDashboard className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-slate-100 text-sm sm:text-base">Task Set Hub</h4>
                </div>
              </div>
            </div>

            {/* FLOATING BOTTOM FOCUS SPRINT & BROWSER REMINDER TOOLBAR WITH GLASSMORPHISM */}
            <div className={`fixed bottom-28 sm:bottom-36 left-1/2 -translate-x-1/2 w-[calc(100%-1.5rem)] max-w-4xl z-50 p-3 sm:p-3.5 rounded-2xl ${
              getServiceGlassBg(selectedTemplate.id, theme === 'dark')
            } ${theme === 'dark' ? 'backdrop-blur-2xl' : ''} border space-y-2 no-invert transition-all animate-fade-in`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className={`w-4 h-4 ${theme === 'dark' ? 'text-amber-400' : 'text-amber-600'} animate-pulse shrink-0`} />
                  <span className={`font-bold text-xs sm:text-sm ${theme === 'dark' ? 'text-amber-200' : 'text-amber-800'} truncate`}>
                    {t("Sat-Set Focus Sprint & Pengingat Browser", "Sat-Set Focus Sprint & Browser Reminder")}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {notificationPermission === "granted" ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-mono flex items-center gap-1">
                      <BellRing className="w-3 h-3 text-emerald-400" />
                      <span>{t("Alarm Notifikasi Aktif", "Notification Alarm Active")}</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleRequestNotification}
                      className="text-[10px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Bell className="w-3 h-3 text-amber-400" />
                      <span>{t("Izinkan Alarm Notifikasi", "Allow Notification Alarm")}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-0.5">
                {/* Sprint Countdown Display */}
                <div className="flex items-center gap-2.5">
                  <div className="px-3 py-1 rounded-xl bg-slate-950 border border-amber-500/50 text-amber-400 font-mono font-black text-lg sm:text-xl tracking-wider shadow-inner">
                    {formatSprintTimer(sprintSecondsLeft)}
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-semibold text-slate-200 truncate max-w-[180px] sm:max-w-[260px]">
                      {sprintTaskName}
                    </div>
                    <div className="text-[9.5px] text-slate-400 font-mono">
                      {isSprintRunning ? t("🔥 Sprint sedang berjalan...", "🔥 Sprint running...") : t("Siap mulai sesi fokus", "Ready to start focus session")}
                    </div>
                  </div>
                </div>

                {/* Sprint Quick Presets & Play Controls */}
                <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
                  <button
                    type="button"
                    onClick={() => handleStartSprint(25, "Pomodoro Focus 25m")}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${
                      sprintMinutes === 25 && isSprintRunning
                        ? "bg-amber-500 text-slate-950 border-amber-400 shadow-sm"
                        : "bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-750"
                    }`}
                  >
                    25m
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartSprint(50, "Deep Work 50m")}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${
                      sprintMinutes === 50 && isSprintRunning
                        ? "bg-amber-500 text-slate-950 border-amber-400 shadow-sm"
                        : "bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-750"
                    }`}
                  >
                    50m
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStartSprint(90, "Ultra Focus 90m")}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border ${
                      sprintMinutes === 90 && isSprintRunning
                        ? "bg-amber-500 text-slate-950 border-amber-400 shadow-sm"
                        : "bg-slate-800 hover:bg-slate-750 text-slate-300 border-slate-750"
                    }`}
                  >
                    90m
                  </button>

                  <div className="h-6 w-px bg-slate-800 mx-0.5 hidden sm:block" />

                  <button
                    type="button"
                    onClick={handleToggleSprint}
                    className={`p-1.5 sm:p-2 rounded-xl border transition-all cursor-pointer shadow-sm ${
                      isSprintRunning
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                        : "bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-400 font-bold"
                    }`}
                    title={isSprintRunning ? t("Pause Sprint", "Pause Sprint") : t("Mulai Sprint", "Start Sprint")}
                  >
                    {isSprintRunning ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetSprint}
                    className="p-1.5 sm:p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 border border-slate-700 transition-all cursor-pointer"
                    title={t("Reset Timer", "Reset Timer")}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playChimeSound();
                      setCopiedText(t("🔊 Uji Suara Chime Alarm Berhasil!", "🔊 Alarm Chime Sound Test Successful!"));
                      setTimeout(() => setCopiedText(null), 2000);
                    }}
                    className="p-1.5 sm:p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-amber-300 border border-slate-700 transition-all cursor-pointer"
                    title={t("Uji Bunyi Suara Alarm", "Test Alarm Sound")}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* ---------------------------------------------------- */}
            {/* STEP-BY-STEP RESTRUCTURED TASK HUB UX */}
            {/* ---------------------------------------------------- */}

            {/* STEP 1: PILIH OBJECTIVE / SASARAN UTAMA */}
            {(() => {
              const OBJECTIVES_LIST = [
                {
                  id: "tugas-rumah",
                  label: t("Tugas Rumah, Rutinitas", "Home Chores, Routines"),
                  desc: t("Belanja, kebersihan, bayar tagihan & urusan keluarga", "Groceries, cleaning, paying bills & family errands"),
                  recommendedMethod: "Eisenhower Matrix",
                  samplePrompt: t(
                    "Bantu pilah prioritas tugas rumah & rutinitas harian: 1) Belanja mingguan sayur & lauk 2) Bersihkan kamar & dapur 3) Bayar tagihan listrik & wifi 4) Cuci pakaian & rapikan lemari 5) Servis motor/kendaraan.",
                    "Help prioritize home chores & daily routines: 1) Weekly grocery shopping 2) Clean bedroom & kitchen 3) Pay electricity & Wi-Fi bills 4) Laundry & organize closet 5) Vehicle maintenance."
                  )
                },
                {
                  id: "kantor-sprint",
                  label: t("Sprint Target Kantor", "Office Target Sprint"),
                  desc: t("Deadline kerjaan, laporan atasan & presentasi klien", "Work deadlines, manager reports & client presentations"),
                  recommendedMethod: "Time Blocking (Pomodoro)",
                  samplePrompt: t(
                    "Saya punya 4 tugas kantor mendesak: 1) Kirim laporan bulanan ke atasan 2) Siapkan slide presentasi klien 3) Balas email vendor penting 4) Rapikan arsip dokumen backlog.",
                    "I have 4 urgent office tasks: 1) Send monthly report to manager 2) Prepare client presentation slides 3) Reply to important vendor emails 4) Organize backlog document archive."
                  )
                },
                {
                  id: "bisnis-ads",
                  label: t("Bisnis, Penjualan", "Business, Sales"),
                  desc: t("Peluncuran produk, ads, closing & operasional omset", "Product launch, ads, closing & revenue operations"),
                  recommendedMethod: "Metode ABCDE Prioritas",
                  samplePrompt: t(
                    "Bantu roadmap 7 hari launching produk: 1) Finalisasi landing page & checkout 2) Setup Meta Ads & TikTok Ads 3) Follow up influencer & affiliate 4) Buat SOP customer service.",
                    "Help build a 7-day product launch roadmap: 1) Finalize landing page & checkout 2) Setup Meta Ads & TikTok Ads 3) Follow up influencers & affiliates 4) Create customer service SOP."
                  )
                },
                {
                  id: "kuliah-skripsi",
                  label: t("Kuliah, Skripsi", "College, Thesis"),
                  desc: t("Bimbingan dosen, tugas kuliah, ujian & riset", "Advisor meetings, coursework, exams & research"),
                  recommendedMethod: "Time Blocking (Pomodoro)",
                  samplePrompt: t(
                    "Tolong bantu susun jadwal prioritas mingguan untuk: 1) Bimbingan skripsi bab 3 metodologi 2) Analisis data kuesioner 3) Belajar exam coding 4) Latihan kuis harian.",
                    "Please help organize a weekly priority schedule for: 1) Thesis Chapter 3 methodology review 2) Survey data analysis 3) Coding exam study 4) Daily quiz practice."
                  )
                },
                {
                  id: "kreator-konten",
                  label: t("Jadwal Konten Kreator", "Creator Content Schedule"),
                  desc: t("Brainstorm ide, rekaman video, editing & posting", "Brainstorming, video shooting, editing & publishing"),
                  recommendedMethod: "Time Blocking (Pomodoro)",
                  samplePrompt: t(
                    "Bantu susun jadwal konten minggu ini: 1) Brainstorm 5 ide hook viral 2) Take rekaman 3 video TikTok/Reels 3) Editing & pasang subtitle 4) Analisis performa postingan kemarin.",
                    "Help plan this week's content schedule: 1) Brainstorm 5 viral hook ideas 2) Film 3 TikTok/Reels videos 3) Edit & add subtitles 4) Analyze yesterday's post performance."
                  )
                },
                {
                  id: "work-life",
                  label: "Work-Life Balance",
                  desc: t("Atur ritme kerja sehat, olahraga & istirahat cukup", "Set healthy work rhythm, exercise & proper rest"),
                  recommendedMethod: "Eisenhower Matrix",
                  samplePrompt: t(
                    "Bantu susun jadwal harian agar jam kerja max jam 6 sore, olahraga 30 menit, dan tetep bisa istirahat malam cukup.",
                    "Help build a daily schedule so work finishes by 6 PM max, includes 30 mins of exercise, and leaves enough time for proper sleep."
                  )
                },
                {
                  id: "kustom",
                  label: t("Kustom, Bebas", "Custom, Open"),
                  desc: t("Tuliskan tugas bebas sesuai kebutuhan sendiri", "Write your own tasks freely based on your needs"),
                  recommendedMethod: "Eisenhower Matrix",
                  samplePrompt: ""
                }
              ];

              const currentObj = OBJECTIVES_LIST.find(o => o.id === selectedObjective) || OBJECTIVES_LIST[0];

              const handleSelectObjective = (obj: typeof OBJECTIVES_LIST[0]) => {
                setSelectedObjective(obj.id);
                setSelectedFramework(obj.recommendedMethod);
                if (obj.samplePrompt) {
                  setUserInstructions(obj.samplePrompt);
                }
              };

              return (
                <div className="space-y-4 pb-24 sm:pb-28">
                  {/* CARD 1: PILIH SASARAN OBJECTIVE */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[10px] font-bold border border-amber-500/40">1</span>
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">{t("Pilih Sasaran / Objective", "Select Goal / Objective")}</h4>
                      </div>
                      <span className="text-[10px] font-mono text-amber-300/80 font-semibold">{currentObj.label}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {OBJECTIVES_LIST.map((obj) => {
                        const isSelected = selectedObjective === obj.id;
                        return (
                          <button
                            key={obj.id}
                            type="button"
                            onClick={() => handleSelectObjective(obj)}
                            className={`p-3 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between gap-1 active:scale-[0.98] ${
                              isSelected
                                ? "bg-amber-500/15 border-amber-400 text-amber-200 font-bold shadow-md shadow-amber-500/10 ring-1 ring-amber-400/30"
                                : "bg-slate-950/80 border-slate-800 text-slate-300 hover:text-slate-100 hover:border-slate-700"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold truncate">{obj.label}</span>
                              {isSelected && <CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                            </div>
                            <p className="text-[10px] text-slate-400 font-sans leading-tight line-clamp-2">{obj.desc}</p>
                            <div className="pt-1 flex items-center justify-between text-[9px] font-mono text-amber-400/80">
                              <span>{t("Auto-Metode:", "Auto-Method:")}</span>
                              <span className="font-semibold">
                                {lang === "en" && obj.recommendedMethod === "Metode ABCDE Prioritas"
                                  ? "ABCDE"
                                  : obj.recommendedMethod.split(" ")[0]}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* CARD 2: METODE PRIORITAS (AUTO TERPILIH) - SWAPPED TO BE CARD 2 */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-3.5">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[10px] font-bold border border-amber-500/40">2</span>
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">{t("Metode Prioritas (Auto Terpilih)", "Priority Method (Auto-Selected)")}</h4>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        { id: "Eisenhower Matrix", label: "Eisenhower Matrix", desc: t("4 Kuadran Urgensi & Kepentingan", "4 Quadrants of Urgency & Importance"), icon: Target },
                        { id: "Time Blocking (Pomodoro)", label: "Time Blocking (Pomodoro)", desc: t("4 Blok Ritme & Sprints Waktu", "4 Rhythm & Time Sprint Blocks"), icon: Clock },
                        { id: "Metode ABCDE Prioritas", label: t("Metode ABCDE Prioritas", "ABCDE Priority Method"), desc: t("Tingkat Konsekuensi Brian Tracy", "Brian Tracy Consequence Levels"), icon: Sparkles },
                      ].map((fw) => {
                        const FwIcon = fw.icon;
                        const isSelected = selectedFramework === fw.id;
                        return (
                          <button
                            key={fw.id}
                            type="button"
                            onClick={() => setSelectedFramework(fw.id)}
                            className={`p-3 rounded-xl text-left border transition-all cursor-pointer flex flex-col justify-between gap-1 active:scale-[0.98] ${
                              isSelected
                                ? "bg-gradient-to-br from-amber-500/20 via-amber-950/30 to-slate-900 border-amber-400 text-amber-200 font-bold shadow-md shadow-amber-500/10 ring-1 ring-amber-400/30"
                                : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <FwIcon className={`w-3.5 h-3.5 ${isSelected ? "text-amber-400" : "text-slate-500"}`} />
                                <span className={`text-xs font-bold ${isSelected ? "text-amber-200" : "text-slate-200"}`}>{fw.label}</span>
                              </div>
                              {isSelected && <CheckCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                            </div>
                            <p className="text-[10px] text-slate-400 font-sans leading-tight mt-0.5">{fw.desc}</p>
                          </button>
                        );
                      })}
                    </div>

                    {/* Kuadran / Blok Visual */}
                    {(() => {
                      const currentMatrixData = (() => {
                        if (selectedFramework === "Time Blocking (Pomodoro)") {
                          return [
                            { code: "B1", title: "Deep Work Sprint", badge: t("90m Fokus", "90m Focus"), desc: t("Tugas analitis & berpikir mendalam di jam puncak.", "Analytical & deep thinking tasks during peak hours."), tag: "[Deep Work 90m]: " },
                            { code: "B2", title: "Pomodoro Sprints", badge: "25m Sprint", desc: t("Tugas taktis berulang dalam interval terukur.", "Repetitive tactical tasks in measured intervals."), tag: "[Pomodoro Sprint]: " },
                            { code: "B3", title: "Batching Admin", badge: t("Tugas Ringan", "Light Tasks"), desc: t("Email, chat, berkas dikerjakan serentak.", "Emails, chats, and paperwork batched together."), tag: "[Batching Admin]: " },
                            { code: "B4", title: t("Buffer & Rehat", "Buffer & Break"), badge: t("Evaluasi", "Review"), desc: t("Waktu cadangan & evaluasi harian.", "Buffer time & daily review."), tag: t("[Buffer & Evaluasi]: ", "[Buffer & Review]: ") },
                          ];
                        }
                        if (selectedFramework === "Metode ABCDE Prioritas") {
                          return [
                            { code: "A", title: t("Must Do (Wajib)", "Must Do"), badge: t("Kritis", "Critical"), desc: t("Tugas bernilai tinggi dengan dampak fatal bila tertunda.", "High-value tasks with serious consequences if delayed."), tag: "[Must Do]: " },
                            { code: "B", title: t("Should Do (Harus)", "Should Do"), badge: t("Penting", "Important"), desc: t("Penting tapi dampak lebih ringan dari A.", "Important, though lower impact than A."), tag: "[Should Do]: " },
                            { code: "C", title: "Nice to Do", badge: t("Opsional", "Optional"), desc: t("Bagus jika selesai, tanpa risiko bila dilewati.", "Good to complete, zero penalty if skipped."), tag: "[Nice to Do]: " },
                            { code: "D/E", title: "Delegate/Eliminate", badge: t("Alihkan", "Delegate"), desc: t("Delegasikan ke tim/AI atau hapus total.", "Delegate to team/AI or eliminate completely."), tag: "[Delegate]: " },
                          ];
                        }
                        return [
                          { code: "Q1", title: "Do First", badge: t("Mendesak", "Urgent"), desc: t("Darurat, krisis, dan deadline hari ini.", "Emergencies, crises, and today's deadlines."), tag: t("[Q1 - Mendesak]: ", "[Q1 - Urgent]: ") },
                          { code: "Q2", title: "Schedule", badge: t("Terencana", "Scheduled"), desc: t("Pengembangan skill & rencana jangka panjang.", "Skill growth & long-term planning."), tag: t("[Q2 - Terencana]: ", "[Q2 - Scheduled]: ") },
                          { code: "Q3", title: "Delegate", badge: t("Alihkan", "Delegate"), desc: t("Tugas rutin yang bisa dioper ke tim/tools.", "Routine tasks you can hand off to team/tools."), tag: t("[Q3 - Alihkan]: ", "[Q3 - Delegate]: ") },
                          { code: "Q4", title: "Eliminate", badge: t("Hapus", "Eliminate"), desc: t("Distraksi pemboros waktu tanpa hasil.", "Time-wasting distractions with zero return."), tag: t("[Q4 - Hapus]: ", "[Q4 - Eliminate]: ") },
                        ];
                      })();

                      return (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs font-mono">
                          {currentMatrixData.map((card, idx) => (
                            <div
                              key={idx}
                              onClick={() => {
                                if (!userInstructions.includes(card.code)) {
                                  setUserInstructions(prev => prev ? `${prev}\n\n${card.tag}` : card.tag);
                                }
                              }}
                              className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-amber-500/40 transition-all cursor-pointer group"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="w-5 h-5 rounded bg-amber-500/20 text-amber-300 font-bold text-[10px] flex items-center justify-center border border-amber-500/30">
                                  {card.code}
                                </span>
                                <span className="text-[9px] text-amber-400/80 font-mono">{card.badge}</span>
                              </div>
                              <div className="text-[11px] font-bold text-slate-200 group-hover:text-amber-200 truncate">{card.title}</div>
                              <p className="text-[9px] text-slate-400 font-sans leading-tight mt-0.5 line-clamp-2">{card.desc}</p>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>

                  {/* CARD 3: DAFTAR TUGAS & PRESET CEPAT - SWAPPED TO BE CARD 3 */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center text-[10px] font-bold border border-amber-500/40">3</span>
                        <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">{t("Daftar Tugas Yang Ingin Dibereskan", "Task List to Clear")}</h4>
                      </div>
                      {userInstructions && (
                        <button
                          type="button"
                          onClick={() => setUserInstructions("")}
                          className="text-[10px] font-mono text-slate-400 hover:text-rose-400 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{t("Hapus", "Clear")}</span>
                        </button>
                      )}
                    </div>

                    <div className="space-y-2">
                      <textarea 
                        rows={4}
                        placeholder={t(
                          "Tuliskan daftar tugas, kegiatan, atau hal-hal yang menumpuk di sini (cth: 1. Buat laporan 2. Belanja mingguan 3. Meeting jam 2)...",
                          "List your tasks, activities, or backlog items here (e.g. 1. Finish report 2. Weekly groceries 3. 2 PM meeting)..."
                        )}
                        value={userInstructions}
                        onChange={(e) => {
                          const val = e.target.value;
                          setUserInstructions(val);
                          // Dynamic auto selection based on content if not on rigid preset
                          const text = val.toLowerCase();
                          if (text.includes("rumah") || text.includes("belanja") || text.includes("masak") || text.includes("bersih") || text.includes("keluarga") || text.includes("home") || text.includes("grocer") || text.includes("clean") || text.includes("chore")) {
                            setSelectedFramework("Eisenhower Matrix");
                          } else if (text.includes("fokus") || text.includes("coding") || text.includes("skripsi") || text.includes("video") || text.includes("pomodoro") || text.includes("editing") || text.includes("focus") || text.includes("thesis") || text.includes("study")) {
                            setSelectedFramework("Time Blocking (Pomodoro)");
                          } else if (text.includes("marketing") || text.includes("bisnis") || text.includes("iklan") || text.includes("sales") || text.includes("klien") || text.includes("business") || text.includes("client") || text.includes("ads")) {
                            setSelectedFramework("Metode ABCDE Prioritas");
                          }
                        }}
                        className="w-full px-4 py-3 bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none transition-all font-sans text-xs sm:text-sm leading-relaxed"
                      />

                      {/* Quick preset chips without & */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-mono text-slate-400 mr-1">{t("Preset Cepat:", "Quick Presets:")}</span>
                        {OBJECTIVES_LIST.filter(o => o.samplePrompt).map(obj => {
                          const cleanLabel = obj.label.replace(/,/g, "").replace(/\s+/g, " ").trim();
                          return (
                            <button
                              key={obj.id}
                              type="button"
                              onClick={() => handleSelectObjective(obj)}
                              className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-amber-950/40 border border-slate-800 hover:border-amber-400/50 text-[10px] font-mono text-slate-300 hover:text-amber-300 transition-all cursor-pointer"
                            >
                              {cleanLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* EXECUTION BUTTON */}
                  <button
                    onClick={() => handleRunPlayground()}
                    disabled={isLoading}
                    className="relative overflow-hidden w-full py-3.5 sm:py-4 px-5 bg-gradient-to-r from-amber-500 via-amber-400 to-orange-400 hover:from-amber-400 hover:to-orange-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed active:scale-[0.99]"
                  >
                    {isLoading && (
                      <div className="absolute inset-0 z-0">
                        <div className="h-full bg-gradient-to-r from-white/20 via-white/40 to-transparent transition-all duration-300 soda-progress-faked" />
                        <div className="absolute inset-0 overflow-hidden mix-blend-overlay">
                          <div className="soda-bubble bubble-1" />
                          <div className="soda-bubble bubble-2" />
                          <div className="soda-bubble bubble-3" />
                          <div className="soda-bubble bubble-4" />
                          <div className="soda-bubble bubble-5" />
                          <div className="soda-bubble bubble-6" />
                          <div className="soda-bubble bubble-7" />
                        </div>
                      </div>
                    )}
                    <span className="relative z-10 flex items-center gap-2">
                      {!isLoading && <LayoutDashboard className="w-4 h-4" />}
                      <span>{isLoading ? "in progress . . ." : t("SUSUN JADWAL", "BUILD SCHEDULE")}</span>
                    </span>
                  </button>
                </div>
              );
            })()}
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* MODULE 3: Pro Formula Prompt Set (CONSULTATIVE MULTI-AI ARCHITECT) */}
        {/* ---------------------------------------------------- */}
        {selectedTemplate.id === "prompting" && (() => {
          const domainFormMeta = (() => {
            switch(promptCategory) {
              case "image":
                return {
                  domainName: t("Foto & Gambar Visual", "Visuals & Photo Art"),
                  q1: t("1. Foto atau Objek Utama", "1. Main Photo or Subject"),
                  ph1: t("Contoh: Botol parfum kaca mewah di atas marmer basah dengan pantulan cahaya neon...", "Example: Luxury glass perfume bottle on wet marble with neon light reflections..."),
                  h1: t("Objek utama atau suasana gambar", "Main subject or scene atmosphere"),
                  q2: t("2. Suasana & Cahaya Foto", "2. Mood & Photo Lighting"),
                  ph2: t("Contoh: Terang alami, foto jernih, suasana sore yang hangat...", "Example: Bright natural light, crisp photo, warm late-afternoon mood..."),
                  h2: t("Gaya tampilan dan suasana cahaya yang diinginkan", "Desired visual style and lighting mood"),
                  q3: t("3. Ukuran Gambar (Rasio)", "3. Image Size (Aspect Ratio)"),
                  ph3: t("Contoh: 16:9 (YouTube) atau 9:16 (Story/TikTok)", "Example: 16:9 (YouTube) or 9:16 (Story/TikTok)"),
                  h3: t("Bentuk atau ukuran gambar", "Image shape or aspect ratio"),
                  q4: t("4. Hal yang Dihindari", "4. Things to Avoid"),
                  ph4: t("Contoh: Gambar buram, ada tulisan, atau karakter rusak...", "Example: Blurry image, embedded text, or distorted characters..."),
                  h4: t("Hal yang tidak boleh muncul", "Elements that should not appear"),
                };
              case "creator":
                return {
                  domainName: t("Video & Script Konten", "Video & Content Script"),
                  q1: t("1. Topik Utama Video", "1. Main Video Topic"),
                  ph1: t("Contoh: 3 cara mengatasi rasa malas kerja agar lebih santai...", "Example: 3 effortless ways to beat procrastination at work..."),
                  h1: t("Topik atau ide video", "Video topic or idea"),
                  q2: t("2. Penonton & Media Sosial", "2. Audience & Social Platform"),
                  ph2: t("Contoh: Anak muda & pekerja di TikTok / Instagram Reels...", "Example: Young adults & professionals on TikTok / Instagram Reels..."),
                  h2: t("Siapa penonton dan platform yang dipakai", "Target viewers and social platform"),
                  q3: t("3. Kalimat Pembuka (Hook)", "3. Opening Line (Hook)"),
                  ph3: t("Contoh: 'Jangan scroll dulu kalau kamu sering merasa capek!'...", "Example: 'Stop scrolling if you always feel drained by noon!'..."),
                  h3: t("Kalimat menarik di detik pertama", "Attention-grabbing first-second line"),
                  q4: t("4. Pesan / Ajakan Penutup (CTA)", "4. Closing Message / CTA"),
                  ph4: t("Contoh: 'Tulis di kolom komentar kalau kamu setuju!'...", "Example: 'Drop a comment below if you relate!'..."),
                  h4: t("Tindakan yang diharapkan dari penonton", "Desired viewer action"),
                };
              case "copywriting":
                return {
                  domainName: t("Tulisan & Caption Promosi", "Promo Copy & Captions"),
                  q1: t("1. Nama Produk & Penawaran", "1. Product Name & Offer"),
                  ph1: t("Contoh: Kelas pelatihan AI untuk mempercepat pekerjaan kantor...", "Example: AI training course to speed up everyday office workflows..."),
                  h1: t("Nama produk dan manfaat utama", "Product name and core benefit"),
                  q2: t("2. Target Pembeli & Masalahnya", "2. Target Buyer & Pain Point"),
                  ph2: t("Contoh: Pekerja yang sering lembur karena tugas menumpuk...", "Example: Employees stuck working overtime due to piling tasks..."),
                  h2: t("Siapa pembeli dan masalah yang dihadapi", "Who the buyer is and their pain point"),
                  q3: t("3. Gaya Penulisan & Cerita", "3. Writing Style & Storytelling"),
                  ph3: t("Contoh: Gaya bercerita santai, ramah, namun meyakinkan...", "Example: Casual, friendly storytelling that still feels persuasive..."),
                  h3: t("Gaya penyampaian pesan", "Message delivery tone"),
                  q4: t("4. Promo & Cara Pembelian", "4. Promo & How to Buy"),
                  ph4: t("Contoh: 'Daftar sekarang untuk dapat diskon 50%!'...", "Example: 'Sign up today to get 50% off!'..."),
                  h4: t("Info promo dan cara beli", "Promo details and checkout CTA"),
                };
              case "marketing":
                return {
                  domainName: t("Rencana & Strategi Pemasaran", "Marketing Plan & Strategy"),
                  q1: t("1. Tujuan Promosi", "1. Campaign Goal"),
                  ph1: t("Contoh: Peluncuran produk kopi kesehatan dalam 30 hari...", "Example: 30-day launch campaign for a wellness coffee product..."),
                  h1: t("Tujuan atau target jualan", "Campaign objective or sales goal"),
                  q2: t("2. Target Pembeli & Saluran", "2. Target Audience & Channels"),
                  ph2: t("Contoh: Pekerja kantoran via iklan Instagram & TikTok...", "Example: Office workers via Instagram & TikTok ads..."),
                  h2: t("Siapa target dan di mana jualannya", "Target buyers and sales channels"),
                  q3: t("3. Keunggulan Produk", "3. Unique Value Proposition"),
                  ph3: t("Contoh: Kopi yang bikin fokus tanpa bikin cemas...", "Example: Coffee that boosts focus without jitters..."),
                  h3: t("Kelebihan bandingkan produk lain", "Advantage compared to alternatives"),
                  q4: t("4. Target Penjualan", "4. Sales Target"),
                  ph4: t("Contoh: Target 100 pembeli pertama di bulan ini...", "Example: Reach first 100 buyers this month..."),
                  h4: t("Hasil yang ingin dicapai", "Desired campaign outcome"),
                };
              case "voice":
                return {
                  domainName: t("Pengisi Suara (Voice Over)", "Voice Over & Narration"),
                  q1: t("1. Naskah atau Pesan Suara", "1. Script or Spoken Message"),
                  ph1: t("Contoh: Naskah iklan 15 detik promo tiket acara...", "Example: 15-second promo ad script for event tickets..."),
                  h1: t("Isi pesan yang dibacakan", "Content to be read aloud"),
                  q2: t("2. Karakter & Suara Pembaca", "2. Voice Character & Tone"),
                  ph2: t("Contoh: Suara pria dewasa, hangat, ramah, dan tenang...", "Example: Warm, friendly, calm adult male voice..."),
                  h2: t("Tipe suara pembaca", "Speaker voice profile"),
                  q3: t("3. Kecepatan Suara", "3. Speaking Pace"),
                  ph3: t("Contoh: Tempo santai, jernih, dan jelas...", "Example: Relaxed, crisp, and clear tempo..."),
                  h3: t("Kecepatan dan kejelasan bicara", "Pacing and articulation"),
                  q4: t("4. Catatan Intonasi", "4. Intonation Notes"),
                  ph4: t("Contoh: Beri jeda 1 detik sebelum penutup...", "Example: Pause 1 second before the closing line..."),
                  h4: t("Penekanan atau jeda baca", "Emphasis or reading pauses"),
                };
              case "website":
                return {
                  domainName: t("Desain Tampilan Web", "Web UI & Page Design"),
                  q1: t("1. Jenis Halaman Web", "1. Web Page Type"),
                  ph1: t("Contoh: Halaman depan website jualan layanan digital...", "Example: Landing page for a digital service storefront..."),
                  h1: t("Jenis tampilan yang ingin dibuat", "Type of page layout to build"),
                  q2: t("2. Fitur Utama", "2. Key Features"),
                  ph2: t("Contoh: Tombol daftar, daftar harga, dan testimoni...", "Example: Sign-up button, pricing table, and testimonials..."),
                  h2: t("Fitur yang wajib ada", "Must-have page sections"),
                  q3: t("3. Tema Warna & Suasana", "3. Color Theme & Vibe"),
                  ph3: t("Contoh: Kombinasi warna biru dan putih yang bersih...", "Example: Clean blue and white palette..."),
                  h3: t("Pilihan warna", "Color palette choice"),
                  q4: t("4. Catatan Khusus", "4. Special Notes"),
                  ph4: t("Contoh: Tampilan harus nyaman dibuka di HP...", "Example: Must feel responsive and crisp on mobile..."),
                  h4: t("Persyaratan tambahan", "Additional requirements"),
                };
              case "universal":
              default:
                return {
                  domainName: t("Formula Umum & Bebas", "Universal & Custom Formula"),
                  q1: t("1. Peran AI", "1. AI Role"),
                  ph1: t("Contoh: Asisten bisnis profesional & ahli strategi...", "Example: Professional business assistant & strategist..."),
                  h1: t("Keahlian AI yang diinginkan", "Desired AI expertise"),
                  q2: t("2. Detail Tugas / Masalah", "2. Task / Problem Details"),
                  ph2: t("Contoh: Bantu merapikan alur kerja harian saya...", "Example: Help streamline my daily workflow..."),
                  h2: t("Konteks atau masalah kamu", "Your context or problem"),
                  q3: t("3. Format Jawaban", "3. Output Format"),
                  ph3: t("Contoh: Jawaban poin demi poin yang ringkas & jelas...", "Example: Concise bullet-point breakdown..."),
                  h3: t("Bentuk balasan dari AI", "Expected response format"),
                  q4: t("4. Catatan Bahasa", "4. Language & Tone Notes"),
                  ph4: t("Contoh: Pakai bahasa Indonesia santai dan mudah dipahami...", "Example: Use clear, approachable everyday English..."),
                  h4: t("Gaya bahasa atau aturan khusus", "Tone or special instructions"),
                };
            }
          })();

          const filteredPresets = localizedPromptPresets.filter(p => p.category === promptCategory);
          const activeDomainObj = localizedDomains.find(d => d.id === promptCategory) || localizedDomains[0];
          const filteredAiEngines = localizedAiEngines.filter(a => a.categories.includes(promptCategory));
          const mainEngines = filteredAiEngines.filter(e => e.id !== "general-ai");
          const generalEngine = filteredAiEngines.find(e => e.id === "general-ai");
          const activeAiObj = localizedAiEngines.find(a => a.id === selectedAiTarget) || filteredAiEngines[0] || localizedAiEngines[0];

          const handleApplyPreset = (preset: PromptPreset) => {
            setPromptCategory(preset.category);
            setSelectedAiTarget(preset.aiTarget);
            setDynField1(preset.field1);
            setUserInstructions(preset.field1);
            setDynField2(preset.field2);
            setDynField3(preset.field3);
            setDynField4(preset.field4);
            setScenarioDropdownOpen(false);
            if (preset.field2 || preset.field3 || preset.field4) {
              setShowDetailedForm(true);
            }
          };

          return (
            <div className="space-y-5 sm:space-y-6 p-3.5 sm:p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 animate-fade-in relative overflow-hidden text-left">
              {/* Cyber Sky Ambient Background Glow */}
              <div className="absolute -top-12 -right-12 w-80 h-80 bg-sky-950/40 rounded-full blur-3xl pointer-events-none"></div>

              {/* Header UX */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-sky-500/20 gap-2.5">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-sky-500/30 to-blue-600/20 border border-sky-400/50 flex items-center justify-center text-sky-300 font-bold shadow-md shadow-sky-500/20 shrink-0">
                    <Code2 className="w-4.5 h-4.5 sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display font-bold text-slate-100 text-sm sm:text-lg">
                        Formula Prompt Set
                      </h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/30 font-mono">
                        Universal Prompt Architect
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 hidden sm:block">
                      {t(
                        "Arsitek Master Prompt Pro untuk 7 Domain Utama dengan kontrol presisi 7 Spektrum Dual Polar.",
                        "Pro Master Prompt Architect across 7 Core Domains with 7 Dual-Polar Spectrum controls."
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* STEP 1: PILIH JENIS KREASI */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 block uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-300 flex items-center justify-center text-[10px] font-bold border border-sky-500/40">1</span>
                    <span>{t("Pilih Jenis Konten:", "Select Content Type:")}</span>
                  </label>
                  <span className="text-[10px] sm:text-[11px] text-slate-400 font-sans">
                    {t("Kategori:", "Category:")} <strong className="text-sky-300 font-medium">{domainFormMeta.domainName}</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-1.5 sm:gap-2 text-xs">
                  {localizedDomains.map((cat) => {
                    const isActive = promptCategory === cat.id;
                    const IconComponent = cat.id === "image" ? ImageIcon
                      : cat.id === "creator" ? Video
                      : cat.id === "copywriting" ? PenTool
                      : cat.id === "marketing" ? Megaphone
                      : cat.id === "voice" ? Volume2
                      : cat.id === "website" ? Globe
                      : Sparkles;

                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setPromptCategory(cat.id);
                          setSelectedAiTarget(cat.defaultAi);
                        }}
                        className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border transition-all flex items-center justify-center gap-1.5 cursor-pointer text-center active:scale-[0.97] min-h-[42px] ${
                          isActive
                            ? "bg-sky-500/20 border-sky-400 text-sky-100 shadow-md shadow-sky-500/20 font-bold ring-1 ring-sky-400/40"
                            : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                        }`}
                      >
                        <IconComponent className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-sky-300" : "text-slate-400"}`} />
                        <span className="text-[11px] sm:text-xs font-bold truncate">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 2: IDE & INSPIRASI CEPAT */}
              <div 
                ref={section2PromptRef} 
                className={`space-y-2 rounded-2xl transition-all duration-500 ${
                  section2PromptHighlighted 
                    ? "p-2.5 sm:p-3 bg-rose-950/40 border-2 border-rose-500 ring-4 ring-rose-500/40 shadow-xl shadow-rose-500/20 animate-pulse" 
                    : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 block uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-300 flex items-center justify-center text-[10px] font-bold border border-sky-500/40">2</span>
                    <span>{t("Apa yang kamu bayangkan:", "What do you imagine:")}</span>
                    <span className="text-rose-400 font-bold text-xs" title={t("Wajib diisi", "Required")}>*</span>
                  </label>
                </div>

                {/* Main Hero Input Box */}
                <div className="relative">
                  <textarea 
                    rows={3}
                    placeholder={
                      promptCategory === "image"
                        ? t("Contoh: Botol parfum mewah di atas marmer hitam basah dengan pencahayaan lembut...", "Example: Luxury perfume bottle on wet black marble with soft studio lighting...")
                        : promptCategory === "creator"
                        ? t("Contoh: Script video TikTok 30 detik trik produktivitas kerja dengan kalimat pemikat di awal...", "Example: 30-second TikTok video script on work productivity hacks with a strong opening hook...")
                        : promptCategory === "copywriting"
                        ? t("Contoh: Naskah promosi singkat untuk menawarkan program pelatihan online...", "Example: Short promotional copy to pitch an online training program...")
                        : promptCategory === "marketing"
                        ? t("Contoh: Rencana pemasaran 30 hari untuk meluncurkan produk baru...", "Example: 30-day marketing launch plan for a new product...")
                        : promptCategory === "voice"
                        ? t("Contoh: Naskah iklan suara 15 detik dengan intonasi hangat dan santai...", "Example: 15-second voice ad script with a warm, relaxed tone...")
                        : promptCategory === "website"
                        ? t("Contoh: Halaman depan website jualan produk dengan tampilan bersih dan modern...", "Example: Clean, modern landing page design for a product storefront...")
                        : t("Tuliskan ide atau instruksi apa saja yang ingin kamu buatkan prompt-nya...", "Write any idea or instruction you want turned into a structured prompt...")
                    }
                    value={userInstructions}
                    onChange={(e) => {
                      const val = e.target.value;
                      setUserInstructions(val);
                      if (val.trim() === "") {
                        setDynField1("");
                        setDynField2("");
                        setDynField3("");
                        setDynField4("");
                        setReferenceUrl("");
                        setReferenceImage(null);
                        setShowDetailedForm(false);
                      } else {
                        if (!dynField1) setDynField1(val);
                      }
                    }}
                    className="w-full px-3.5 sm:px-4 py-3 bg-slate-900 border border-slate-800 focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 rounded-2xl text-slate-100 placeholder-slate-500 focus:outline-none transition-all text-xs sm:text-sm leading-relaxed"
                  />
                  
                  {/* Reference URL or Image input (Optional) */}
                  <div className="mt-3 flex flex-col gap-2">
                    {referenceImage ? (
                      <div className="relative inline-block w-24 h-24 rounded-lg overflow-hidden border border-slate-700 group">
                        <img src={referenceImage} alt="Reference" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setReferenceImage(null)}
                          className="absolute top-1 right-1 bg-black/60 text-white p-1.5 rounded-md opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-500"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <div className="relative flex-1">
                          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 flex items-center justify-center">
                            <Link2 className="w-4 h-4" />
                          </div>
                          <input
                            type="text"
                            placeholder={t("URL Gambar atau File Referensi (Opsional)...", "Reference Image or File URL (Optional)...")}
                            value={referenceUrl}
                            onChange={(e) => setReferenceUrl(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-slate-950 border border-slate-800 focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none transition-all text-[11px] sm:text-xs min-h-[42px]"
                          />
                        </div>
                        <div className="flex items-center justify-between sm:justify-start gap-2">
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{t("ATAU", "OR")}</span>
                          <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-colors text-xs font-medium whitespace-nowrap shadow-sm hover:shadow-sky-500/10 hover:border-sky-500/30 min-h-[42px] active:scale-95"
                          >
                            <ImageIcon className="w-4 h-4 text-sky-400" />
                            <span>{t("Upload Gambar", "Upload Image")}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {userInstructions && (
                    <div className="flex justify-end mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setUserInstructions("");
                          setDynField1("");
                          setDynField2("");
                          setDynField3("");
                          setDynField4("");
                          setReferenceUrl("");
                          setReferenceImage(null);
                          setShowDetailedForm(false);
                        }}
                        className="text-[11px] text-slate-400 hover:text-rose-400 transition-colors cursor-pointer flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl hover:bg-slate-800/80 shadow-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t("Bersihkan Isian", "Clear Fields")}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* FORMAT & RASIO KANVAS */}
              {promptCategory === "image" && (
                <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-sky-950/80 via-indigo-950/60 to-slate-900 border border-sky-500/30 shadow-lg space-y-3 animate-fade-in">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <Layout className="w-4 h-4 text-sky-400" />
                      <span className="text-xs font-bold text-sky-200 font-mono uppercase tracking-wider">
                        {t("Format & Rasio Kanvas", "Canvas Format & Ratio")}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-sky-300/90 bg-sky-500/20 px-2.5 py-0.5 rounded-full border border-sky-500/30 font-semibold">
                      {t("Terpilih:", "Selected:")} {dynField3 || "--ar 1:1"}
                    </span>
                  </div>

                  {/* Interactive Aspect Ratio Chips / Pill Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
                    {[
                      { ratio: "--ar 1:1", label: t("Persegi 1:1", "Square 1:1"), desc: "Instagram Feed" },
                      { ratio: "--ar 9:16", label: t("Tegak 9:16", "Vertical 9:16"), desc: "Reels / TikTok / Story" },
                      { ratio: "--ar 4:5", label: "Portrait 4:5", desc: "Instagram Feed" },
                      { ratio: "--ar 16:9", label: t("Layar Lebar 16:9", "Widescreen 16:9"), desc: "YouTube / Desktop" },
                      { ratio: "--ar 3:4", label: t("Foto Tegak 3:4", "Portrait Photo 3:4"), desc: t("Foto Standar", "Standard Photo") },
                      { ratio: "--ar 21:9", label: "Ultrawide 21:9", desc: "Cinematic Movie" },
                    ].map((item) => {
                      const isSelected = dynField3 === item.ratio;
                      return (
                        <button
                          key={item.ratio}
                          type="button"
                          onClick={() => {
                            setDynField3(item.ratio);
                            setShowDetailedForm(true);
                          }}
                          className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1 active:scale-95 ${
                            isSelected
                              ? "bg-sky-500/25 border-sky-400 text-sky-100 font-bold shadow-md shadow-sky-500/20 ring-1 ring-sky-400/50"
                              : "bg-slate-950/80 border-slate-800 text-slate-300 hover:border-sky-500/40 hover:text-white"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold truncate">{item.label}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-sky-300 shrink-0" />}
                          </div>
                          <span className="text-[9px] text-slate-400 font-mono truncate">{item.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: PENGATURAN TARGET AI */}
              <div className="space-y-3 p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 block uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-300 flex items-center justify-center text-[10px] font-bold border border-sky-500/40">3</span>
                    <span>{t("Pilih Aplikasi AI:", "Select AI App:")}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowDetailedForm(!showDetailedForm)}
                    className="text-[11px] text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Sliders className="w-3 h-3" />
                    <span>{showDetailedForm ? t("Sembunyikan Opsi Detail ▲", "Hide Detail Options ▲") : t("+ Detail Isian (Opsional) ▼", "+ Detail Options (Optional) ▼")}</span>
                  </button>
                </div>

                <div className="w-full space-y-2">
                  {/* Select Engine AI */}
                  <div className="space-y-1.5 w-full">
                    <select
                      value={selectedAiTarget}
                      onChange={(e) => setSelectedAiTarget(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-950 border border-slate-700 hover:border-sky-400 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-sky-400 transition-all cursor-pointer"
                    >
                      {mainEngines.map((engine) => (
                        <option key={engine.id} value={engine.id}>
                          {engine.name} — {engine.tag}
                        </option>
                      ))}
                      {generalEngine && (
                        <optgroup label="────────────────────────────────────────">
                          <option value={generalEngine.id}>
                            {generalEngine.name} — ({generalEngine.tag})
                          </option>
                        </optgroup>
                      )}
                    </select>

                    {activeAiObj && (
                      <div className="flex items-center gap-2 px-1 pt-1 text-[11px] text-slate-400 font-sans">
                        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-bold shrink-0 ${activeAiObj.accent}`}>
                          {activeAiObj.name}
                        </span>
                        <span className="truncate text-slate-400 text-[11px]">{activeAiObj.desc}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Collapsible Advanced Parameters */}
                {showDetailedForm && (
                  <div className="mt-3 pt-3 border-t border-slate-800 space-y-3 animate-fade-in">
                    <div className="text-[11px] font-bold text-sky-300 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5" />
                      <span>{t("Opsi Detail Tambahan", "Additional Detail Options")} ({domainFormMeta.domainName}):</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="space-y-1">
                        <label className="text-slate-300 text-[11px] font-bold block">{domainFormMeta.q2}</label>
                        <select
                          value={
                            (promptCategory === "image" && ["Terang benderang, cahaya matahari alami, ceria", "Hangat, senja, estetik (Golden Hour)", "Gelap, dramatis, cahaya studio neon (Cinematic)", "Mewah, elegan, bersih, profesional", "Lembut, pastel, romantis, glowing"].includes(dynField2))
                              ? dynField2
                              : filteredPresets.some(p => p.field2 === dynField2) ? dynField2 : (dynField2 ? "custom" : "")
                          }
                          onChange={(e) => {
                            if (e.target.value === "custom") setDynField2(" ");
                            else setDynField2(e.target.value);
                          }}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-sky-400 rounded-xl text-slate-100 text-xs focus:outline-none"
                        >
                          <option value="">{t("-- Pilih Contoh / Kosongkan --", "-- Select Example / Leave Blank --")}</option>
                          {promptCategory === "image" && (
                            <optgroup label={t("🌟 Suasana & Cahaya (Pilihan Mudah)", "🌟 Mood & Lighting (Quick Picks)")}>
                              <option value="Terang benderang, cahaya matahari alami, ceria">{t("☀️ Terang benderang, ceria alami", "☀️ Bright natural daylight, cheerful")}</option>
                              <option value="Hangat, senja, estetik (Golden Hour)">{t("🌅 Hangat, senja (Golden Hour)", "🌅 Warm sunset aesthetic (Golden Hour)")}</option>
                              <option value="Gelap, dramatis, cahaya studio neon (Cinematic)">{t("🌃 Gelap, dramatis, neon", "🌃 Dark, dramatic, neon studio light (Cinematic)")}</option>
                              <option value="Mewah, elegan, bersih, profesional">{t("💎 Mewah, elegan, bersih", "💎 Luxury, elegant, clean, professional")}</option>
                              <option value="Lembut, pastel, romantis, glowing">{t("🌸 Lembut, pastel, romantis", "🌸 Soft, pastel, romantic, glowing")}</option>
                            </optgroup>
                          )}
                          <optgroup label={t("📋 Dari Template (Lanjutan)", "📋 From Templates (Advanced)")}>
                            {Array.from(new Set(filteredPresets.map(p => p.field2).filter(Boolean))).map((opt, idx) => (
                              <option key={`f2-${idx}`} value={opt}>{opt.length > 70 ? opt.substring(0, 70) + "..." : opt}</option>
                            ))}
                          </optgroup>
                          <option value="custom">{t("✍️ Ketik Manual...", "✍️ Type Custom...")}</option>
                        </select>
                        {(!filteredPresets.some(p => p.field2 === dynField2) && 
                          !(promptCategory === "image" && ["Terang benderang, cahaya matahari alami, ceria", "Hangat, senja, estetik (Golden Hour)", "Gelap, dramatis, cahaya studio neon (Cinematic)", "Mewah, elegan, bersih, profesional", "Lembut, pastel, romantis, glowing"].includes(dynField2)) && 
                          dynField2 !== "") && (
                          <input
                            type="text"
                            placeholder={domainFormMeta.ph2}
                            value={dynField2}
                            onChange={(e) => setDynField2(e.target.value)}
                            className="w-full px-3 py-2 mt-2 bg-slate-900 border border-slate-700 focus:border-sky-400 rounded-xl text-slate-100 text-xs focus:outline-none animate-fade-in"
                          />
                        )}
                      </div>
                      <div className="space-y-1">
                        <label className="text-slate-300 text-[11px] font-bold block">{domainFormMeta.q3}</label>
                        <select
                          value={
                            filteredPresets.some(p => p.field3 === dynField3) || 
                            (promptCategory === "image" && ["--ar 1:1", "--ar 4:5", "--ar 9:16", "--ar 16:9", "--ar 3:4", "--ar 4:3", "--ar 2:3", "--ar 21:9"].includes(dynField3))
                              ? dynField3 
                              : (dynField3 ? "custom" : "")
                          }
                          onChange={(e) => {
                            if (e.target.value === "custom") setDynField3(" ");
                            else setDynField3(e.target.value);
                          }}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-sky-400 rounded-xl text-slate-100 text-xs focus:outline-none"
                        >
                          <option value="">{t("-- Pilih Contoh / Kosongkan --", "-- Select Example / Leave Blank --")}</option>
                          
                          {promptCategory === "image" && (
                            <optgroup label={t("🌟 Ukuran Gambar (Pilihan Mudah)", "🌟 Image Aspect Ratios (Quick Picks)")}>
                              <option value="--ar 1:1">{t("📱 Bentuk Persegi (Instagram Post)", "📱 Square (Instagram Post 1:1)")}</option>
                              <option value="--ar 9:16">{t("📱 Bentuk Tegak Panjang (TikTok/Reels/Story)", "📱 Tall Vertical (TikTok/Reels/Story 9:16)")}</option>
                              <option value="--ar 4:5">{t("📱 Bentuk Tegak Standar (Instagram Portrait)", "📱 Standard Vertical (Instagram Portrait 4:5)")}</option>
                              <option value="--ar 16:9">{t("💻 Bentuk Tidur / Layar Lebar (YouTube)", "💻 Landscape / Widescreen (YouTube 16:9)")}</option>
                              <option value="--ar 3:4">{t("📸 Foto Tegak Biasa", "📸 Standard Portrait Photo (3:4)")}</option>
                              <option value="--ar 4:3">{t("📸 Foto Tidur Biasa", "📸 Standard Landscape Photo (4:3)")}</option>
                            </optgroup>
                          )}

                          <optgroup label={t("📋 Dari Template (Lanjutan)", "📋 From Templates (Advanced)")}>
                            {Array.from(new Set(filteredPresets.map(p => p.field3).filter(Boolean))).map((opt, idx) => (
                              <option key={`f3-${idx}`} value={opt}>{opt.length > 70 ? opt.substring(0, 70) + "..." : opt}</option>
                            ))}
                          </optgroup>
                          
                          <option value="custom">{t("✍️ Ketik Manual...", "✍️ Type Custom...")}</option>
                        </select>
                        {(!filteredPresets.some(p => p.field3 === dynField3) && 
                          !(promptCategory === "image" && ["--ar 1:1", "--ar 4:5", "--ar 9:16", "--ar 16:9", "--ar 3:4", "--ar 4:3", "--ar 2:3", "--ar 21:9"].includes(dynField3)) && 
                          dynField3 !== "") && (
                          <input
                            type="text"
                            placeholder={domainFormMeta.ph3}
                            value={dynField3}
                            onChange={(e) => setDynField3(e.target.value)}
                            className="w-full px-3 py-2 mt-2 bg-slate-900 border border-slate-700 focus:border-sky-400 rounded-xl text-slate-100 text-xs focus:outline-none animate-fade-in"
                          />
                        )}
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-slate-300 text-[11px] font-bold block">{domainFormMeta.q4}</label>
                        <select
                          value={filteredPresets.some(p => p.field4 === dynField4) ? dynField4 : (dynField4 ? "custom" : "")}
                          onChange={(e) => {
                            if (e.target.value === "custom") setDynField4(" ");
                            else setDynField4(e.target.value);
                          }}
                          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 focus:border-sky-400 rounded-xl text-slate-100 text-xs focus:outline-none"
                        >
                          <option value="">{t("-- Pilih Contoh / Kosongkan --", "-- Select Example / Leave Blank --")}</option>
                          {Array.from(new Set(filteredPresets.map(p => p.field4).filter(Boolean))).map((opt, idx) => (
                            <option key={`f4-${idx}`} value={opt}>{opt.length > 70 ? opt.substring(0, 70) + "..." : opt}</option>
                          ))}
                          <option value="custom">{t("✍️ Ketik Manual...", "✍️ Type Custom...")}</option>
                        </select>
                        {(!filteredPresets.some(p => p.field4 === dynField4) && dynField4 !== "") && (
                          <input
                            type="text"
                            placeholder={domainFormMeta.ph4}
                            value={dynField4}
                            onChange={(e) => setDynField4(e.target.value)}
                            className="w-full px-3 py-2 mt-2 bg-slate-900 border border-slate-700 focus:border-sky-400 rounded-xl text-slate-100 text-xs focus:outline-none animate-fade-in"
                          />
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* STEP 4: PARAMETER TUNING PRO (CREATOR LAB STYLE) */}
              <div className="space-y-3.5 p-4 sm:p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 shadow-sm">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-sky-500/20 text-sky-300 flex items-center justify-center text-[10px] font-bold border border-sky-500/40">4</span>
                    <label className="text-xs font-bold text-slate-200 block uppercase tracking-wider flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-sky-400" />
                      <span>Your Setup:</span>
                    </label>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPromptStyleScales({
                      feminineMasculine: 50,
                      abstractGeometric: 50,
                      youthAdult: 50,
                      playfulFormal: 50,
                      modernClassic: 50,
                      minimalistComplex: 50,
                      luxuryLowend: 50
                    })}
                    className="text-[10px] font-mono text-slate-400 hover:text-sky-300 transition-colors cursor-pointer flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-lg border border-slate-800"
                    title={t("Reset semua parameter ke seimbang (50%)", "Reset all parameters to balanced (50%)")}
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reset (50%)</span>
                  </button>
                </div>

                {/* Gaya Visual Chips */}
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300">Your Setup:</span>
                    <span className="text-[10px] text-sky-300 font-mono capitalize bg-sky-950/40 px-2 py-0.5 rounded border border-sky-500/20">
                      {(() => {
                        const styleLabelMap: Record<string, string> = {
                          "foto real": t("foto real", "Realistic Photo"),
                          "vector": t("vector", "Vector"),
                          "illustrasi": t("illustrasi", "Illustration"),
                          "3D render": "3D Render",
                        };
                        return styleLabelMap[promptVisualStyle] || promptVisualStyle;
                      })()}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { id: "foto real", label: t("foto real", "Realistic Photo") },
                      { id: "vector", label: t("vector", "Vector") },
                      { id: "illustrasi", label: t("illustrasi", "Illustration") },
                      { id: "3D render", label: "3D Render" },
                    ].map((styleObj) => (
                      <button
                        key={styleObj.id}
                        type="button"
                        onClick={() => setPromptVisualStyle(styleObj.id)}
                        className={`py-2 px-3 text-xs capitalize rounded-xl border transition-all cursor-pointer text-center ${
                          promptVisualStyle === styleObj.id
                            ? "bg-sky-500/20 border-sky-400 text-sky-200 font-bold shadow-sm"
                            : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                        }`}
                      >
                        {styleObj.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* your style Sliders */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                      <Sliders className="w-3.5 h-3.5 text-sky-400" />
                      <span>your style:</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800 shadow-inner">
                    {[
                      { key: "feminineMasculine", left: t("Feminim", "Feminine"), right: t("Maskulin", "Masculine") },
                      { key: "abstractGeometric", left: t("Artistik", "Artistic"), right: t("Komersial", "Commercial") },
                      { key: "youthAdult", left: "Youth", right: "Adult" },
                      { key: "playfulFormal", left: "Playful", right: "Formal" },
                      { key: "modernClassic", left: "Modern", right: "Classic" },
                      { key: "minimalistComplex", left: t("Minimalis", "Minimalist"), right: t("Kompleks", "Complex") },
                      { key: "luxuryLowend", left: "Luxury", right: t("Ekonomis", "Budget") },
                    ].map((scale) => (
                      <DualPoleSlider
                        key={scale.key}
                        leftLabel={scale.left}
                        rightLabel={scale.right}
                        value={(promptStyleScales as any)[scale.key]}
                        onChange={(val) => setPromptStyleScales({ ...promptStyleScales, [scale.key]: val })}
                        accent="sky"
                        variant="minimal"
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* ACTION EXECUTION BUTTON */}
              <button
                onClick={() => handleRunPlayground()}
                disabled={isLoading}
                className="relative overflow-hidden w-full py-3.5 sm:py-4 px-6 bg-sky-500 hover:bg-sky-400 active:scale-[0.99] text-slate-950 font-bold text-xs sm:text-sm tracking-wide rounded-xl shadow-lg shadow-sky-500/20 hover:shadow-sky-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed mt-3 sm:mt-4 min-h-[46px]"
              >
                {isLoading && (
                  <div className="absolute inset-0 z-0">
                    <div className="h-full bg-gradient-to-r from-white/20 via-white/40 to-transparent transition-all duration-300 soda-progress-faked" />
                    <div className="absolute inset-0 overflow-hidden mix-blend-overlay">
                      <div className="soda-bubble bubble-1" />
                      <div className="soda-bubble bubble-2" />
                      <div className="soda-bubble bubble-3" />
                      <div className="soda-bubble bubble-4" />
                      <div className="soda-bubble bubble-5" />
                      <div className="soda-bubble bubble-6" />
                      <div className="soda-bubble bubble-7" />
                    </div>
                  </div>
                )}
                <span className="relative z-10 flex items-center gap-2">
                  <span>{isLoading ? "in progress . . ." : t("RACIK PROMPT", "CRAFT PROMPT")}</span>
                </span>
              </button>
            </div>
          );
        })()}

        {/* ---------------------------------------------------- */}
        {/* MODULE 4: WORKFLOW OTOMASI AI (AUTOMATION ENGINEER & BLUEPRINT PERSONA) */}
        {/* ---------------------------------------------------- */}
        {selectedTemplate.id === "automation" && (
          <div className="space-y-5 p-4 sm:p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 animate-fade-in relative overflow-hidden text-left">
            {/* Cyber Teal Ambient Background */}
            <div className="absolute -top-12 -right-12 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

            {/* Persona Header */}
            <div className="flex items-center justify-between pb-3 border-b border-teal-500/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400 font-bold shadow-md shadow-teal-500/10">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-slate-100 text-sm sm:text-base">{t("Workflow & Blueprint Otomasi", "Automation Workflow & Blueprint")}</h4>
                </div>
              </div>
            </div>

            {/* Visual Node Connection Diagram */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-slate-900/90 border border-teal-500/30 space-y-2.5 text-center shadow-inner">
              <div className="flex items-center justify-between text-[10px] font-mono text-teal-400 uppercase tracking-widest pb-1.5 border-b border-slate-800">
                <span>{t("Diagram Node Koneksi Live", "Live Node Connection Diagram")}</span>
                <span className="flex items-center gap-1 text-emerald-400"><CheckCircle className="w-3 h-3" /> Ready To Wire</span>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs font-mono py-1">
                <span className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold flex items-center justify-center gap-1.5 shadow-sm min-h-[38px]">
                  <Zap className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> <span className="truncate">{triggerApp.split("/")[0]}</span>
                </span>
                <div className="flex items-center justify-center text-teal-400">
                  <ArrowRight className="w-4 h-4 hidden sm:block animate-pulse" />
                  <span className="sm:hidden text-teal-400/80 text-[10px]">↓</span>
                </div>
                <span className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-teal-500/20 border border-teal-500/40 text-teal-200 font-bold flex items-center justify-center gap-1.5 shadow-sm min-h-[38px]">
                  <Cpu className="w-3.5 h-3.5 text-teal-300 shrink-0" /> <span>Gemini AI Engine</span>
                </span>
                <div className="flex items-center justify-center text-teal-400">
                  <ArrowRight className="w-4 h-4 hidden sm:block animate-pulse" />
                  <span className="sm:hidden text-teal-400/80 text-[10px]">↓</span>
                </div>
                <span className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-sky-500/20 border border-sky-500/40 text-sky-300 font-bold flex items-center justify-center gap-1.5 shadow-sm min-h-[38px]">
                  <Send className="w-3.5 h-3.5 text-sky-400 shrink-0" /> <span className="truncate">{actionApp.split("/")[0]}</span>
                </span>
              </div>
            </div>

            {/* Trigger & Action App Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-slate-300 font-bold font-mono text-[11px] block">{t("Trigger App (Sumber Input Data):", "Trigger App (Data Input Source):")}</label>
                <select
                  value={triggerApp}
                  onChange={(e) => setTriggerApp(e.target.value)}
                  className="w-full p-3 bg-slate-900 border border-teal-500/30 rounded-xl text-slate-100 font-mono text-xs focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="Webhook / Custom API">Custom Webhook</option>
                  <option value="RSS Feed / API">RSS Feed / API</option>
                  <option value="Gmail Incoming Mail">Gmail Incoming Email</option>
                  <option value="Google Forms / Sheets">Google Forms / Sheets</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-slate-300 font-bold font-mono text-[11px] block">{t("Action App (Tujuan Output Automasi):", "Action App (Automation Output Target):")}</label>
                <select
                  value={actionApp}
                  onChange={(e) => setActionApp(e.target.value)}
                  className="w-full p-3 bg-slate-900 border border-teal-500/30 rounded-xl text-slate-100 font-mono text-xs focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
                >
                  <option value="Telegram / Group Bot">Telegram Bot / Group</option>
                  <option value="Email Alert Summary">Email Summary Direct</option>
                  <option value="Notion Database Row">Notion Database Row</option>
                  <option value="WhatsApp Business Notification">WhatsApp Notification</option>
                </select>
              </div>
            </div>

            {/* Workflow Detail Prompt Area */}
            <div className="space-y-2 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-teal-400" />
                  <span>{t("Detail Proses Manual Yang Ingin Di-otomasi:", "Manual Process Details to Automate:")}</span>
                </span>
                <button 
                  type="button"
                  onClick={() => setUserInstructions(selectedTemplate.samplePrompt)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 hover:text-teal-200 border border-teal-500/30 text-xs font-mono font-semibold transition-all cursor-pointer shadow-sm active:scale-95 self-start sm:self-auto min-h-[32px]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                  <span>{t("Contoh Workflow", "Workflow Example")}</span>
                </button>
              </div>
              <textarea 
                rows={3}
                placeholder={selectedTemplate.promptPlaceholder}
                value={userInstructions}
                onChange={(e) => setUserInstructions(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-teal-500/30 rounded-2xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20 transition-all font-mono text-xs"
              />
            </div>

            {/* Checklist Features */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-emerald-500/20 text-emerald-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-[11px] font-semibold">{t("100% Tanpa Koding", "100% No-Code")}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-teal-500/20 text-teal-300">
                <Clock className="w-4 h-4 text-teal-400 shrink-0" />
                <span className="text-[11px] font-semibold">{t("Setup < 10 Menit", "Setup < 10 Minutes")}</span>
              </div>
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-sky-500/20 text-sky-300">
                <CheckCircle className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="text-[11px] font-semibold">{t("Blueprint Step-by-Step", "Step-by-Step Blueprint")}</span>
              </div>
            </div>

            <button
              onClick={() => handleRunPlayground()}
              disabled={isLoading}
              className="relative overflow-hidden w-full py-3.5 sm:py-4 px-5 bg-gradient-to-r from-teal-500 via-teal-400 to-emerald-400 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-xl shadow-teal-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            >
              {isLoading && (
                <div className="absolute inset-0 z-0">
                  <div className="h-full bg-gradient-to-r from-white/20 via-white/40 to-transparent transition-all duration-300 soda-progress-faked" />
                  <div className="absolute inset-0 overflow-hidden mix-blend-overlay">
                    <div className="soda-bubble bubble-1" />
                    <div className="soda-bubble bubble-2" />
                    <div className="soda-bubble bubble-3" />
                    <div className="soda-bubble bubble-4" />
                    <div className="soda-bubble bubble-5" />
                    <div className="soda-bubble bubble-6" />
                    <div className="soda-bubble bubble-7" />
                  </div>
                </div>
              )}
              <span className="relative z-10 flex items-center gap-2">
                {!isLoading && <Cpu className="w-4 h-4" />}
                <span>{isLoading ? "in progress . . ." : t("RANCANG OTOMASI", "BUILD AUTOMATION")}</span>
              </span>
            </button>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* MODULE 5: CREATOR LAB SET (Foto, Video Pendek 9:16/16:9 & Voice Over) */}
        {/* ---------------------------------------------------- */}
        {selectedTemplate.id === "product-studio" && (
          <ProductAdsStudio
            onBridgeToPrompt={(context) => {
              handleBridgeToFormulaPromptFromChat(context);
            }}
            onSaveSolution={(text) => {
              handleSaveSolution(text);
            }}
            onToast={(msg) => {
              setCopiedText(msg);
              setTimeout(() => setCopiedText(null), 3000);
            }}
            initialPromptContext={creatorLabContext}
            initialProductName={creatorLabProductName}
            initialProductBenefit={creatorLabProductBenefit}
          />
        )}
        {/* ---------------------------------------------------- */}
        {/* MODULE 6: BACKGROUND REMOVER */}
        {/* ---------------------------------------------------- */}
        {selectedTemplate.id === "bg-remover" && (
          <div className="py-8">
             <BackgroundRemover />
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* MODULE 7: AUTONOMOUS AGENT */}
        {/* ---------------------------------------------------- */}
        {selectedTemplate.id === "autonomous-agent" && (
          <div className="py-8">
             <AutonomousAgentTab 
               onToast={(msg) => {
                 setCopiedText(msg);
                 setTimeout(() => setCopiedText(null), 3000);
               }}
             />
          </div>
        )}
      </div>

      {/* Display High Readability Response Box for Non-Chat Modules */}
        {selectedTemplate.id !== "personal-coach" && selectedTemplate.id !== "product-studio" && selectedTemplate.id !== "bg-remover" && selectedTemplate.id !== "ecommerce-set" && selectedTemplate.id !== "autonomous-agent" && (apiResult || errorMsg) && (
          <div className="pb-24 sm:pb-36">
            <ReadableOutputCard
              templateId={selectedTemplate.id}
              templateName={selectedTemplate.name}
              apiResult={apiResult}
              errorMsg={errorMsg}
              promptCategory={promptCategory}
              onDownloadPDF={handleDownloadPDF}
              onDownloadTXT={handleDownloadTXT}
              onCopy={handleCopy}
              onSaveSolution={handleSaveSolution}
              onBridgeToPrompt={handleBridgeToPrompt}
              onBridgeToAutomation={handleBridgeToAutomation}
              onBridgeToCreatorLab={handleBridgeToCreatorLab}
              onBridgeToTaskHub={handleBridgeToTaskHubFromChat}
              onStartSprintFromTask={(taskTitle, mins) => handleStartSprint(mins, taskTitle)}
              onToastFeedback={(label) => {
                setCopiedText(label);
                setTimeout(() => setCopiedText(null), 2500);
              }}
            />
          </div>
        )}





        {/* SAVED SOLUTIONS MODAL */}
      {showSavedModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <FolderHeart className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-slate-100 text-base">{t("Solusi & Kerangka Tersimpan", "Saved Solutions & Frameworks")}</h3>
                  <p className="text-xs text-slate-400 font-mono">
                    {t(
                      `Daftar Solusi terstruktur yang kamu simpan sebelumnya (${savedSolutions.length})`,
                      `Your previously saved structured solutions (${savedSolutions.length})`
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSavedModal(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 flex items-center justify-center font-mono text-sm transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-5 overflow-y-auto flex-1 space-y-4">
              {savedSolutions.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <Bookmark className="w-10 h-10 text-slate-700 mx-auto" />
                  <p className="text-xs text-slate-400">{t("Belum ada solusi yang disimpan.", "No saved solutions yet.")}</p>
                  <p className="text-[11px] text-slate-500 font-mono">{t("Klik tombol \"Simpan Solusi\" di balasan YourSatSet untuk menyimpannya ke sini.", "Click the \"Save Solution\" button in any YourSatSet reply to store it here.")}</p>
                </div>
              ) : (
                savedSolutions.map((sol) => (
                  <div key={sol.id} className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-3 shadow-md">
                    <div className="flex items-start justify-between gap-3 border-b border-slate-850 pb-2.5">
                      <div>
                        <h4 className="font-bold text-xs text-slate-200 line-clamp-1">{sol.title}</h4>
                        <span className="text-[10px] text-slate-500 font-mono">{sol.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setShowSavedModal(false);
                            handleOpenQuoteBanner(sol.text);
                          }}
                          className="p-1.5 rounded-lg bg-slate-850 hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-300 border border-slate-800 text-xs transition-all cursor-pointer"
                          title={t("Jadikan Banner Image Media Sosial", "Turn into Social Media Banner Image")}
                        >
                          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShareSolution(sol.text)}
                          className="p-1.5 rounded-lg bg-slate-850 hover:bg-amber-500/20 text-slate-400 hover:text-amber-300 border border-slate-800 text-xs transition-all cursor-pointer"
                          title={t("Bagikan Solusi", "Share Solution")}
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(sol.text, t("Solusi Disalin! 📋", "Solution Copied! 📋"))}
                          className="p-1.5 rounded-lg bg-slate-850 hover:bg-slate-750 text-slate-400 hover:text-slate-200 border border-slate-800 text-xs transition-all cursor-pointer"
                          title={t("Salin Solusi", "Copy Solution")}
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const blob = new Blob([sol.text], { type: "text/plain;charset=utf-8" });
                            const url = URL.createObjectURL(blob);
                            const link = document.createElement("a");
                            link.href = url;
                            link.download = `${sol.title.replace(/\s+/g, "_")}.txt`;
                            link.click();
                            URL.revokeObjectURL(url);
                          }}
                          className="p-1.5 rounded-lg bg-slate-850 hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-300 border border-slate-800 text-xs transition-all cursor-pointer"
                          title={t("Unduh file TXT", "Download TXT file")}
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSavedSolution(sol.id)}
                          className="p-1.5 rounded-lg bg-slate-850 hover:bg-red-500/20 text-slate-400 hover:text-red-400 border border-slate-800 text-xs transition-all cursor-pointer"
                          title={t("Hapus", "Delete")}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="max-h-48 overflow-y-auto text-xs text-slate-300 font-sans leading-relaxed bg-slate-900/60 p-3 rounded-lg border border-slate-800/80">
                      <Markdown>{sol.text}</Markdown>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSavedModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                {t("Tutup", "Close")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUOTE BANNER IMAGE GENERATOR MODAL */}
      {showQuoteBannerModal && (
        <QuoteBannerModal
          initialQuote={bannerQuoteText}
          userName={transaction.name || "Sobat SatSet"}
          isOpen={showQuoteBannerModal}
          onClose={() => setShowQuoteBannerModal(false)}
          onRegenerateQuote={handleRegenerateBannerQuote}
          isLoadingRegen={isRegeneratingQuote}
          appTheme={theme}
          initialTheme={
            selectedPersonaId === "logic"
              ? "sky"
              : selectedPersonaId === "hope"
              ? "gold"
              : selectedPersonaId === "grounded"
              ? "emerald"
              : selectedPersonaId === "tough_love"
              ? "red"
              : "pink"
          }
        />
      )}

      </div>{/* End Main Interactive Content Wrapper */}

      {/* EXPIRED SESSION LOCK SCREEN OVERLAY */}
      {isExpired && (
        <div className="fixed inset-0 z-[90] bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-red-500/30 rounded-2xl max-w-lg w-full p-6 sm:p-8 text-center shadow-2xl relative overflow-hidden text-slate-100">
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-amber-500 to-rose-500"></div>
            
            <div className="w-16 h-16 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center mx-auto mb-4 text-red-400 animate-pulse shadow-lg shadow-red-500/20">
              <Lock className="w-8 h-8" />
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono font-bold mb-3">
              <Clock className="w-3.5 h-3.5" />
              <span>{t("YAHHH... WAKTU SESI BERAKHIR (00:00)", "OH NO... SESSION TIME EXPIRED (00:00)")}</span>
            </div>

            <h3 className="text-xl sm:text-2xl font-bold font-display mb-2 text-white">
              {t("Sesi Uji Coba Telah Selesai", "Trial Session Has Ended")}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mb-6 leading-relaxed">
              {t(
                "Batas waktu uji coba di SatSetify mu telah habis. Silakan reset sesi atau masukkan kode SSTF baru untuk melanjutkan.",
                "Your SatSetify trial time has run out. Please reset your session or enter a new SSTF code to continue."
              )}
            </p>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => setIsChangeCodeModalOpen(true)}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 cursor-pointer"
              >
                <Key className="w-4 h-4" />
                <span>{t("Masukkan / Ganti Kode SSTF Baru", "Enter / Change New SSTF Code")}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (onOpenInstagramPromo) {
                    onOpenInstagramPromo();
                  }
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-600 via-rose-600 to-amber-600 hover:from-pink-500 hover:via-rose-500 hover:to-amber-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-950/30 cursor-pointer border border-pink-400/30"
              >
                <Instagram className="w-3.5 h-3.5" />
                <span>{t("Coba Sesi Gratis Follow / Komen Instagram @satsetify", "Try Free Session: Follow / Comment on Instagram @satsetify")}</span>
              </button>

              <a
                href="http://lynk.id/satsetify/kyq1v5v29rwv/checkout"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-750 text-emerald-400 hover:text-emerald-300 font-semibold text-xs transition-all flex items-center justify-center gap-2 border border-emerald-500/30 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t("Dapatkan Akses PRO / VIP", "Get PRO / VIP Access")}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              <button
                type="button"
                onClick={() => setShowDisclaimerModal(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800/80 hover:bg-slate-750 text-slate-400 hover:text-amber-400 font-semibold text-xs transition-all border border-slate-700 cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t("Disclaimer & Batas Penggunaan", "Disclaimer & Usage Limits")}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsGatewayModalOpen(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-300 font-semibold text-xs transition-all border border-teal-500/30 cursor-pointer flex items-center justify-center gap-2"
              >
                <Network className="w-3.5 h-3.5 text-teal-400" />
                <span>{t("SatSet Gateway (Konektivitas Tools)", "SatSet Gateway (Tool Connectivity)")}</span>
              </button>

              <button
                type="button"
                onClick={onBackToLanding}
                className="w-full py-2.5 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-300 font-semibold text-xs transition-all border border-red-500/30 cursor-pointer flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{t("Reset Sesi & Keluar ke Halaman Utama", "Reset Session & Exit to Home")}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DISCLAIMER MODAL */}
      <DisclaimerModal 
        isOpen={showDisclaimerModal} 
        onClose={() => setShowDisclaimerModal(false)} 
      />

      {/* GATEWAY MODAL */}
      <GatewayModal
        isOpen={isGatewayModalOpen}
        onClose={() => setIsGatewayModalOpen(false)}
        theme={theme}
        userEmail={transaction?.email}
        onToast={(msg) => {
          setCopiedText(msg);
          setTimeout(() => setCopiedText(null), 3000);
        }}
      />

      {/* USER MEMORY & CONTINUOUS LEARNING MODAL */}
      {userMemory && (
        <UserMemoryModal
          isOpen={isMemoryModalOpen}
          onClose={() => setIsMemoryModalOpen(false)}
          memoryProfile={userMemory}
          customUserName={customUserName}
          onSaveProfile={handleSaveMemoryProfile}
          onResetMemory={handleResetMemoryProfile}
          onTriggerLearnFromChat={handleTriggerManualLearn}
          isLearningInProgress={isLearningInProgress}
        />
      )}
      <ChangeCodeModal
        isOpen={isChangeCodeModalOpen}
        onClose={() => setIsChangeCodeModalOpen(false)}
        currentEmail={transaction.email}
        onSuccess={(updatedTx) => {
          setIsChangeCodeModalOpen(false);
          if (updatedTx) {
            localStorage.setItem("satsetify_purchased_tx", JSON.stringify(updatedTx));
            if (updatedTx.expiresAt) {
              localStorage.setItem("satsetify_expires_at_" + updatedTx.id, updatedTx.expiresAt);
            }
            localStorage.removeItem("satsetify_expired_" + updatedTx.id);
          }
          window.location.reload(); 
        }}
      />
    </div>
  );
}

