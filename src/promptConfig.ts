import { 
  ImageIcon, 
  Video, 
  Globe, 
  Volume2, 
  Sparkles, 
  Code2, 
  Palette, 
  Wand2, 
  Bot, 
  Lightbulb, 
  Zap, 
  PenTool, 
  Layers,
  Megaphone,
  Target
} from "lucide-react";

export interface AiEngineOption {
  id: string;
  name: string;
  brand: "Google AI" | "Anthropic" | "OpenAI" | "Specialized";
  tag: string;
  desc: string;
  accent: string;
  iconName: string;
  categories: ("image" | "creator" | "copywriting" | "marketing" | "voice" | "website" | "universal")[];
}

export const AI_ENGINE_LIST: AiEngineOption[] = [
  // Google AI Family
  {
    id: "gemini",
    name: "Google Gemini",
    brand: "Google AI",
    tag: "Reasoning & Multimodal",
    desc: "Analisis multimodal mendalam, penalaran logika, & perumusan sistematis",
    accent: "border-sky-500 text-sky-300 bg-sky-500/10",
    iconName: "Sparkles",
    categories: ["creator", "copywriting", "marketing", "website", "universal", "image"]
  },
  {
    id: "google-imagen",
    name: "Google Imagen",
    brand: "Google AI",
    tag: "Visual & Fotorealisme",
    desc: "Fotorealisme visual resolusi tinggi standar Google Research",
    accent: "border-blue-500 text-blue-300 bg-blue-500/10",
    iconName: "ImageIcon",
    categories: ["image"]
  },
  {
    id: "google-veo",
    name: "Google Veo",
    brand: "Google AI",
    tag: "Video Generatif & Sinematik",
    desc: "Prompt video sinematik resolusi tinggi & kontinuitas visual",
    accent: "border-indigo-500 text-indigo-300 bg-indigo-500/10",
    iconName: "Video",
    categories: ["creator", "marketing"]
  },
  {
    id: "google-ai-studio",
    name: "Google AI Studio",
    brand: "Google AI",
    tag: "System Prompt & JSON",
    desc: "Optimasi system instruction, temperature control, & skema JSON terstruktur",
    accent: "border-cyan-500 text-cyan-300 bg-cyan-500/10",
    iconName: "Code2",
    categories: ["universal", "website"]
  },
  {
    id: "google-nano-banana",
    name: "Google Nano Banana",
    brand: "Google AI",
    tag: "Generatif Kilat & Kreativitas",
    desc: "AI generasi kilat multimodal Google untuk kreasi visual, video promo, dan ide out-of-the-box",
    accent: "border-yellow-400 text-yellow-300 bg-yellow-400/10",
    iconName: "Sparkles",
    categories: ["image", "creator", "copywriting", "marketing", "universal"]
  },

  // Anthropic Claude Family
  {
    id: "claude",
    name: "Claude",
    brand: "Anthropic",
    tag: "Penulisan Alami & Frontend UI",
    desc: "Arsitektur frontend UI/UX, gaya bahasa natural, & narasi mendalam",
    accent: "border-amber-500 text-amber-300 bg-amber-500/10",
    iconName: "Wand2",
    categories: ["creator", "copywriting", "marketing", "website", "universal"]
  },

  // OpenAI Family
  {
    id: "chatgpt",
    name: "ChatGPT",
    brand: "OpenAI",
    tag: "Universal Problem Solver",
    desc: "Generalist terkuat untuk problem solving praktis, logika, & eksekusi cepat",
    accent: "border-emerald-500 text-emerald-300 bg-emerald-500/10",
    iconName: "Bot",
    categories: ["creator", "copywriting", "marketing", "website", "universal"]
  },
  {
    id: "dall-e",
    name: "DALL-E",
    brand: "OpenAI",
    tag: "Ilustrasi & Seni Kreatif",
    desc: "Visualisasi konsep artistik, ilustrasi digital, dan komposisi unik",
    accent: "border-emerald-400 text-emerald-300 bg-emerald-400/10",
    iconName: "Palette",
    categories: ["image"]
  },

  // Specialized: Gambar & Visual
  {
    id: "midjourney",
    name: "Midjourney",
    brand: "Specialized",
    tag: "Fotografi Studio & Estetika",
    desc: "Master prompt parameter (--ar, --style raw, lighting studio, lensa Hasselblad)",
    accent: "border-purple-500 text-purple-300 bg-purple-500/10",
    iconName: "Palette",
    categories: ["image"]
  },
  {
    id: "flux",
    name: "Flux.1 Pro & Dev",
    brand: "Specialized",
    tag: "Tekstur 8K & Teks In-Image",
    desc: "Detail tekstur mikro, ketajaman anatomi, dan render tipografi teks dalam visual 8K",
    accent: "border-fuchsia-500 text-fuchsia-300 bg-fuchsia-500/10",
    iconName: "Sparkles",
    categories: ["image", "creator", "marketing"]
  },
  {
    id: "seedream",
    name: "Seedream AI",
    brand: "Specialized",
    tag: "Visual Sinematik & Model Talent",
    desc: "Karakter model talent fotorealistik, estetika visual Asia/lokal, dan video visual dinamis",
    accent: "border-emerald-500 text-emerald-300 bg-emerald-500/10",
    iconName: "Palette",
    categories: ["image", "creator", "marketing"]
  },
  {
    id: "stable-diffusion",
    name: "Stable Diffusion",
    brand: "Specialized",
    tag: "Kontrol Prompt & Custom Model",
    desc: "Kontrol presisi parameter LoRA, checkpoint, dan visualisasi gaya khusus",
    accent: "border-pink-500 text-pink-300 bg-pink-500/10",
    iconName: "Palette",
    categories: ["image"]
  },
  {
    id: "recraft",
    name: "Recraft",
    brand: "Specialized",
    tag: "Desain Vektor & Ikon Brand",
    desc: "Grafis vektor SVG murni, set icon produk, dan ilustrasi digital datar",
    accent: "border-violet-500 text-violet-300 bg-violet-500/10",
    iconName: "ImageIcon",
    categories: ["image"]
  },

  // Specialized: Konten Kreator & Copywriting
  {
    id: "capcut-ai",
    name: "CapCut AI",
    brand: "Specialized",
    tag: "Video Vertikal & Script Sat-Set",
    desc: "Naskah video TikTok/Reels, transisi visual, dan panduan editing kilat",
    accent: "border-blue-400 text-blue-300 bg-blue-400/10",
    iconName: "Video",
    categories: ["creator"]
  },
  {
    id: "jasper",
    name: "Jasper AI",
    brand: "Specialized",
    tag: "Copywriting Bisnis & Konversi",
    desc: "Struktur sales copy berkonversi tinggi, tone brand konsisten, & penawaran bisnis",
    accent: "border-rose-400 text-rose-300 bg-rose-400/10",
    iconName: "PenTool",
    categories: ["copywriting", "marketing"]
  },
  {
    id: "copy-ai",
    name: "Copy.ai",
    brand: "Specialized",
    tag: "Headline & Ad Copy",
    desc: "Variasi headline hook, copywriting iklan berbayar, & microcopy konversi",
    accent: "border-teal-400 text-teal-300 bg-teal-400/10",
    iconName: "PenTool",
    categories: ["copywriting", "marketing"]
  },

  // Specialized: Marketing & Riset
  {
    id: "perplexity",
    name: "Perplexity",
    brand: "Specialized",
    tag: "Riset Pasar & Data Aktual",
    desc: "Riset tren real-time berbasis sitasi, validasi data, & intelijen kompetitor",
    accent: "border-sky-400 text-sky-200 bg-sky-400/10",
    iconName: "Lightbulb",
    categories: ["marketing", "universal"]
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    brand: "Specialized",
    tag: "Logika Matematis & Data",
    desc: "Pemecahan logika, kalkulasi alokasi budget iklan, & optimasi metrik KPI",
    accent: "border-blue-600 text-blue-300 bg-blue-600/10",
    iconName: "Code2",
    categories: ["marketing", "universal"]
  },

  // Specialized: Audio & Suara
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    brand: "Specialized",
    tag: "Voiceover & Podcast Manusiawi",
    desc: "Pengaturan timbre suara manusiawi, clarity %, jeda [pause], & modulasi nada",
    accent: "border-rose-500 text-rose-300 bg-rose-500/10",
    iconName: "Volume2",
    categories: ["voice"]
  },
  {
    id: "suno",
    name: "Suno",
    brand: "Specialized",
    tag: "Komposisi Musik & Backsound",
    desc: "Prompt aransemen musik background, genre audio, tempo instrumen, dan lirik",
    accent: "border-amber-400 text-amber-300 bg-amber-400/10",
    iconName: "Volume2",
    categories: ["voice"]
  },
  {
    id: "udio",
    name: "Udio",
    brand: "Specialized",
    tag: "Sound Design & Audio Kreatif",
    desc: "Sound effects, fusi genre melodi, dan transisi suara sinematik",
    accent: "border-orange-400 text-orange-300 bg-orange-400/10",
    iconName: "Volume2",
    categories: ["voice"]
  },
  {
    id: "murf-ai",
    name: "Murf AI",
    brand: "Specialized",
    tag: "Voiceover Presentasi & Korporat",
    desc: "Narasi suara formal profesional untuk video explainer & presentasi bisnis",
    accent: "border-red-400 text-red-300 bg-red-400/10",
    iconName: "Volume2",
    categories: ["voice"]
  },

  // Specialized: Website & App
  {
    id: "cursor",
    name: "Cursor",
    brand: "Specialized",
    tag: "Frontend & Fullstack Code",
    desc: "Komponen React modern, TypeScript strict, & Clean Architecture",
    accent: "border-teal-500 text-teal-300 bg-teal-500/10",
    iconName: "Code2",
    categories: ["website"]
  },
  {
    id: "v0",
    name: "v0",
    brand: "Specialized",
    tag: "Generasi UI & Tailwind CSS",
    desc: "Spesifikasi tata letak UI, komponen web modern, & responsive interface",
    accent: "border-slate-300 text-slate-100 bg-slate-800/40",
    iconName: "Globe",
    categories: ["website"]
  },
  {
    id: "bolt",
    name: "Bolt",
    brand: "Specialized",
    tag: "Web App Instan Fullstack",
    desc: "Scaffolding aplikasi web komplit, integrasi frontend & endpoint terarah",
    accent: "border-yellow-500 text-yellow-300 bg-yellow-500/10",
    iconName: "Zap",
    categories: ["website"]
  },
  {
    id: "openclaw",
    name: "OpenClaw Agent",
    brand: "Specialized",
    tag: "Autonomous Agent & Workflow",
    desc: "Orkestrator multi-agent otonom, integrasi tool execution, & pipeline otomasi browser",
    accent: "border-emerald-400 text-emerald-300 bg-emerald-400/10",
    iconName: "Bot",
    categories: ["website", "universal", "marketing"]
  },

  // General AI
  {
    id: "general-ai",
    name: "General AI",
    brand: "Specialized",
    tag: "Tidak ada pilihan Engine AI di atas",
    desc: "Format prompt universal yang fleksibel & kompatibel untuk engine/tool AI lainnya di luar daftar",
    accent: "border-slate-500 text-slate-300 bg-slate-800/60",
    iconName: "Bot",
    categories: ["image", "creator", "copywriting", "marketing", "voice", "website", "universal"]
  }
];

export interface PromptPreset {
  id: string;
  category: "image" | "creator" | "copywriting" | "marketing" | "voice" | "website" | "universal";
  title: string;
  desc: string;
  badge: string;
  aiTarget: string;
  // Specific dynamic fields
  field1: string; // subject / topic / concept / scriptTopic / role
  field2: string; // style / audience / stack / persona / context
  field3: string; // params / hook / aesthetic / settings / goal
  field4: string; // negative / cta / features / emotion / rules
  mainPrompt: string;
}

export const PROMPT_PRESETS: PromptPreset[] = [
  // 1. Gambar & Visual
  {
    id: "img-flux-product",
    category: "image",
    title: "Visual Produk Flux.1 Pro & In-Image Text",
    desc: "Fotografi komersial 8K ultra detail dengan rendering teks label produk sempurna",
    badge: "⚡ Flux.1 Pro 8K",
    aiTarget: "flux",
    field1: "Commercial luxury product photography botol Lumina Glow Radiance Serum di atas podium travertine marmer dengan pencahayaan softbox studio 5500K",
    field2: "High-end commercial 8K HDR, extreme micro-texture, sharp text 'LUMINA GLOW' clearly rendered on bottle, studio reflections, crisp focus",
    field3: "--ar 9:16 --style photorealistic --quality ultra",
    field4: "--no blurry, distorted label, bad typography, artifacts, lowres, oversaturated",
    mainPrompt: "Racik master prompt Flux.1 Pro untuk foto produk komersial 8K ultra detail dengan teks label botol tajam dan pencahayaan studio mewah."
  },
  {
    id: "img-seedream-talent",
    category: "image",
    title: "Foto Model Talent Komersial Seedream",
    desc: "Model wanita Asia/Indonesia memegang produk dengan senyum hangat natural",
    badge: "🌿 Seedream Talent",
    aiTarget: "seedream",
    field1: "Close-up beauty commercial shot wanita Indonesia profesional berusia 25 tahun berkulit cerah glowing memegang produk serum kecantikan di samping pipi",
    field2: "Natural skin texture, soft daylight lighting, warm pastel studio background, high aesthetic appeal, cinematic color grading",
    field3: "--ar 9:16 --fidelity 0.95 --aspect vertical",
    field4: "--no fake smile, unnatural plastic skin, deformed fingers, low resolution, watermark",
    mainPrompt: "Buatkan prompt Seedream AI untuk foto model talent wanita Indonesia natural memegang produk kecantikan di studio modern."
  },
  {
    id: "img-nano-banana",
    category: "image",
    title: "Visual Kreatif Google Nano Banana",
    desc: "Konsep visual komersial out-of-the-box, dinamis, dan penuh energi visual",
    badge: "Google Nano Banana",
    aiTarget: "google-nano-banana",
    field1: "Ultra-dynamic commercial product explosion visual dengan elemen buah segar melayang dan percikan air kristal di sekitar botol produk",
    field2: "Hyper-creative Google Nano style, vivid punchy colors, volumetric godrays, 4K HDR, high speed macro shutter capture",
    field3: "--ar 9:16 --creativity 0.85 --resolution 4k",
    field4: "--no dull colors, flat lighting, messy composition, low contrast",
    mainPrompt: "Rancang prompt Google Nano Banana untuk konsep visual iklan produk dinamis dengan percikan air kristal dan pencahayaan dramatis."
  },
  {
    id: "img-product",
    category: "image",
    title: "Visual Produk Komersial 8K",
    desc: "Botol parfum artisan mewah di atas marmer basah dengan golden-hour rim lighting",
    badge: "🖼️ Foto Produk 8K",
    aiTarget: "midjourney",
    field1: "Commercial product photography botol parfum artisan mewah kaca transparan dengan tetesan embun segar di atas bebatuan marmer hitam basah, refleksi halus",
    field2: "Photorealistic 8K, Hasselblad H6D-100c, 85mm f/1.4, cinematic volumetric lighting, soft studio shadow, warm amber tone",
    field3: "--ar 16:9 --style raw --v 6.1 --q 2",
    field4: "--no blurry, oversaturated, watermark, bad anatomy, text, distorted, noise",
    mainPrompt: "Buatkan master prompt Midjourney/Flux untuk foto produk botol parfum artisan mewah di atas marmer basah dengan pencahayaan golden-hour rim lighting beresolusi 8K."
  },
  {
    id: "img-portrait",
    category: "image",
    title: "Portrait Sinematik Realistis",
    desc: "Portrait ekspresif kreator fokus bekerja di malam hari berlatar neon ambient",
    badge: "👤 Portrait Sinematik",
    aiTarget: "google-imagen",
    field1: "Cinematic portrait ekspresif seorang kreator muda sedang fokus berkarya di studio kerja malam hari berlatar neon sky ambient lembut",
    field2: "Sony A7R V, 50mm f/1.2 GM lens, natural skin pores texture, subtle bokeh, shallow depth of field",
    field3: "--ar 3:4 --style raw",
    field4: "--no plastic skin, doll face, 3d render, watermark, extra limbs",
    mainPrompt: "Racik prompt portrait realistis ekspresi fokus di ruang kerja malam dengan depth of field halus dan tekstur kulit natural."
  },
  {
    id: "img-vector",
    category: "image",
    title: "Desain Logo Flat Vector Minimalis",
    desc: "Logo monoline modern untuk brand specialty coffee kekinian",
    badge: "🎨 Flat Vector Logo",
    aiTarget: "recraft",
    field1: "Flat vector logo monoline minimalis modern untuk brand specialty coffee kekinian, simbol cangkir geometris dipadukan siluet daun kopi",
    field2: "Minimalist flat vector, Swiss design style, clean bold geometric lines, isolated on clean white background",
    field3: "--ar 1:1",
    field4: "--no 3d, gradient, realistic photo, shadows, textures, realistic detail",
    mainPrompt: "Buatkan prompt desain logo flat vector minimalis modern untuk specialty coffee shop dengan garis geometris bersih."
  },

  // 2. Konten Kreator & Video
  {
    id: "creator-tiktok",
    category: "creator",
    title: "Script TikTok/Reels Viral 30s",
    desc: "Hook 3 detik pembuka psikologis + retensi cerita emosional + micro-CTA",
    badge: "🎬 Script TikTok 30s",
    aiTarget: "claude",
    field1: "3 Trik psikologis mengatasi kebiasaan menunda-nunda kerjaan (prokrastinasi) tanpa rasa terbebani",
    field2: "Gen Z dan Milenial produktif di platform TikTok & Instagram Reels",
    field3: "Tatap kamera ekspresi penasaran: 'Stop scroll kalau kamu ngerasa hari ini ga ngapa-ngapain tapi capek banget!'",
    field4: "Komentar kata 'FOKUS' nanti aku kirimkan template Notion habit trackernya gratis!",
    mainPrompt: "Rancang script video TikTok 30 detik untuk tips produktivitas anti-prokrastinasi dengan hook visual 3 detik dan 3 langkah sat-set."
  },
  {
    id: "creator-carousel",
    category: "creator",
    title: "Slide Carousel Edukatif 7 Slide",
    desc: "Format carousel edukasi IG/LinkedIn dengan visual roadmap & alokasi gaji",
    badge: "📑 Carousel 7 Slide",
    aiTarget: "gemini",
    field1: "Framework 5 langkah mengelola keuangan gaji pertama agar bisa mulai investasi dan punya dana darurat",
    field2: "First-jobbers & fresh graduates di Instagram dan LinkedIn",
    field3: "Slide 1 Hook: 'Gaji pertama habis ga berbekas? Ini peta jalan 5 amplop finansial yang wajib kamu tau.'",
    field4: "Slide 7: Save postingan ini buat referensi pas tanggal gajian nanti & bagikan ke rekan se-tim!",
    mainPrompt: "Susun naskah konten carousel 7 slide edukatif tentang alokasi gaji pertama dengan struktur hook, isi per slide, dan instruksi visual."
  },

  // 3. Copywriting & Scripting
  {
    id: "copy-pas-sales",
    category: "copywriting",
    title: "Sales Page Persuasif Formula PAS",
    desc: "Problem-Agitate-Solution landing page konversi tinggi untuk penawaran produk",
    badge: "✍️ Formula PAS Sales",
    aiTarget: "chatgpt",
    field1: "Penawaran bootcamp online 'Mastering AI Automation & Prompt Engineering' untuk profesional karir",
    field2: "Karyawan & freelancer usia 23-35 tahun yang merasa kewalahan dengan beban kerja manual harian",
    field3: "Formula PAS: Bedah rasa cemas tertinggal teknologi AI -> Agitasi bahaya stagnasi karir -> Solusi kurikulum terarah",
    field4: "CTA daftar batch early bird diskon 50% sebelum kuota 30 kursi habis, tanpa klaim bohong atau get-rich-quick",
    mainPrompt: "Tuliskan naskah sales page persuasif menggunakan formula PAS (Problem-Agitate-Solution) untuk penawaran bootcamp otomasi karir."
  },
  {
    id: "copy-vsl-script",
    category: "copywriting",
    title: "Naskah Video Sales Letter (VSL) 2 Menit",
    desc: "Struktur naskah video presentasi penjualan dengan hook emosional & social proof",
    badge: "🎥 Script VSL 2 Menit",
    aiTarget: "claude",
    field1: "Layanan konsultasi manajemen keuangan pribadi dan investasi reksadana/saham pemula",
    field2: "Eksekutif muda & pebisnis pemula yang ingin membangun passive income mandiri",
    field3: "Hook kontras: 'Bukan gaji yang bikin kamu kaya, tapi sistem alokasi otomatis di belakang layar ini...'",
    field4: "Ajak booking sesi konsultasi gratis 1-on-1 selama 20 menit, batasi hanya untuk 5 orang pertama minggu ini",
    mainPrompt: "Rancang naskah Video Sales Letter (VSL) 2 menit berorientasi konversi tinggi dengan hook pembuka emosional dan call to action jelas."
  },
  {
    id: "copy-email-sequence",
    category: "copywriting",
    title: "Email Nurturing Sequence 3 Seri",
    desc: "Serial email membangun relasi (Welcome -> Value & Story -> Offer Launch)",
    badge: "📧 Email Sequence 3 Seri",
    aiTarget: "chatgpt",
    field1: "Serial 3 email onboarding pelanggan baru produk SaaS manajemen produktivitas tim",
    field2: "Founder startup & project manager yang baru saja mendaftar free trial",
    field3: "Email 1 (Welcome & Quick Win), Email 2 (Case Study keberhasilan tim lain), Email 3 (Penawaran diskon upgrade tahunan)",
    field4: "Subject line click-worthy dengan open rate tinggi, bahasa bersahabat, profesional tanpa kesan spammy",
    mainPrompt: "Susun 3 seri email nurturing onboarding untuk SaaS produktivitas dari welcome email hingga penawaran upgrade tahunan."
  },

  // 4. Marketing & Campaign Strategy
  {
    id: "mkt-gtm-launch",
    category: "marketing",
    title: "Go-To-Market (GTM) 30 Hari",
    desc: "Peta jalan peluncuran produk: Pre-launch teaser, Launch day rush, & Post-launch retention",
    badge: "🚀 GTM Strategy 30D",
    aiTarget: "gemini",
    field1: "Peluncuran produk suplemen kopi fungsional organik peningkat fokus tanpa jitter",
    field2: "Pekerja kreatif, programmer, & mahasiswa tingkat akhir yang butuh stamina fokus sepanjang hari",
    field3: "Fase 1 (Hari 1-10 Teaser & Waitlist), Fase 2 (Hari 11-20 Flash Launch Promo), Fase 3 (Hari 21-30 UGC & Review Retargeting)",
    field4: "Target ROAS minimal 3.5x, KPI 1.000 pesanan di bulan pertama, saluran utama TikTok Shop & Meta Ads",
    mainPrompt: "Buatkan rencana strategi Go-To-Market (GTM) 30 hari komprehensif peluncuran brand suplemen kopi fungsional dengan timeline terukur."
  },
  {
    id: "mkt-funnel-full",
    category: "marketing",
    title: "Full-Funnel Lead Magnet Strategy",
    desc: "Strategi TOFU (Traffic) -> MOFU (Ebook/Webinar) -> BOFU (Closing Sales)",
    badge: "🎯 Full Funnel & Leads",
    aiTarget: "claude",
    field1: "Jasa agensi digital marketing spesialis optimasi SEO dan Google Ads untuk UMKM lokal",
    field2: "Pemilik bisnis UMKM retail, klinik estetika, dan kuliner yang ingin menambah orderan dari internet",
    field3: "TOFU (Konten edukasi tips Google Bisnis), MOFU (Lead magnet checklist audit website gratis), BOFU (Audit mendalam & proposal jasa)",
    field4: "Formula sat-set tanpa biaya iklan besar di awal, fokus pada organic traffic dan direct message closing",
    mainPrompt: "Rancang strategi full-funnel marketing lengkap dari lead magnet hingga skrip closing penjualan untuk jasa agensi digital marketing."
  },
  {
    id: "mkt-ad-campaign",
    category: "marketing",
    title: "Struktur Kampanye Iklan Meta / Ads",
    desc: "Angle copywriting, targeting audiens, testing materi kreatif, & matrix ROAS",
    badge: "📊 Meta Ads Framework",
    aiTarget: "chatgpt",
    field1: "Kampanye Meta Ads (Instagram & Facebook) untuk brand tas ransel travel anti-maling lokal",
    field2: "Pria & wanita usia 22-40 tahun yang sering traveling, dinas luar kota, dan komuter",
    field3: "3 Creative Angles: Angle 1 (Keamanan & Anti-Theft), Angle 2 (Desain Elegan Formal), Angle 3 (Uji Durabilitas Tahan Air)",
    field4: "Alokasi budget 70% prospecting + 30% retargeting, target Cost Per Acquisition (CPA) di bawah 65 ribu",
    mainPrompt: "Susun blueprint struktur kampanye iklan Meta Ads dengan 3 variasi angle materi kreatif dan strategi retargeting conversion."
  },

  // 5. Suara & Audio (Swapped position before Website & App)
  {
    id: "voice-podcast",
    category: "voice",
    title: "Voiceover Podcast Inspiratif",
    desc: "Suara bariton hangat, jeda alami [pause], & modulasi nada motivasi bijak",
    badge: "🎙️ Podcast Bariton",
    aiTarget: "elevenlabs",
    field1: "Narasi podcast motivasi tenang tentang kejernihan pikiran dan ketenangan batin dalam menghadapi dinamika hidup",
    field2: "Pria dewasa 30-an tahun, Deep warm baritone, logat Indonesia halus, intonasi menenangkan hati",
    field3: "ElevenLabs, Stability: 55%, Clarity: 85%, Style Exaggeration: 15%, tempo rileks santai",
    field4: "Gunakan tanda [pause 0.8s] di antara kalimat penting, cetak tebal kata dengan penekanan emosi hangat",
    mainPrompt: "Rancang panduan voiceover ElevenLabs dan naskah narasi podcast motivasi tenang dengan tanda jeda [pause] alami."
  },
  {
    id: "voice-ad",
    category: "voice",
    title: "Voiceover Iklan Promo Hype 15s",
    desc: "Suara ceria, dynamic upbeat tempo, & tone memikat untuk iklan kilat",
    badge: "⚡ Iklan Hype 15s",
    aiTarget: "elevenlabs",
    field1: "Voiceover iklan kilat 15 detik promo diskon midnight sale aplikasi belanja online",
    field2: "Wanita muda 20-an tahun, nada suara ceria, ekspresif, bersemangat tinggi (high-energy)",
    field3: "ElevenLabs, Stability: 40%, Clarity: 80%, Style Exaggeration: 25%, tempo cepat dinamis",
    field4: "Intonasi antusias, nada menaik di kata-kata promo seperti 'HARI INI', 'DISKON GEDE', dan 'CEK SEKARANG!'",
    mainPrompt: "Buatkan naskah dan parameter voiceover iklan digital 15 detik tempo cepat dan penuh energi untuk promo kilat."
  },

  // 6. Website & App (Swapped position after Suara & Audio)
  {
    id: "web-saas",
    category: "website",
    title: "UI Landing Page SaaS Bento Grid",
    desc: "Bento Grid fitur interaktif, Tailwind CSS dark luxury, & komponen React modular",
    badge: "💻 Landing Page SaaS",
    aiTarget: "cursor",
    field1: "Landing page SaaS AI Productivity Platform dengan Bento Grid interaktif, showcase fitur live, dan pricing cards",
    field2: "React 18 + Tailwind CSS + Lucide React + Motion/React (TypeScript Strict)",
    field3: "Dark Luxury Modern Aesthetic (slate-950 canvas, glowing sky-400 border gradients, subtle glassmorphism)",
    field4: "Header sticky dengan CTA glow, Bento Grid 4 kartu fitur, FAQ accordion interaktif, responsive mobile-first",
    mainPrompt: "Buatkan master prompt arsitektur landing page SaaS modern Bento Grid dengan React 18, Tailwind CSS dark luxury, dan TypeScript."
  },
  {
    id: "web-app",
    category: "website",
    title: "Dashboard Web App & Habit Tracker",
    desc: "UI dashboard produktivitas dengan stat cards, progress bar, & list tugas",
    badge: "📱 Dashboard Web App",
    aiTarget: "claude",
    field1: "Dashboard produktivitas harian dengan ringkasan streak, matriks tugas prioritas, dan live progress bar",
    field2: "React 18 + Tailwind CSS + Recharts + Lucide Icons",
    field3: "Clean High-Contrast Slate Theme dengan aksen emerald-400 dan sky-400",
    field4: "Stat metric cards, interactive checkbox list dengan local state, filter kategori tugas, search bar responsif",
    mainPrompt: "Rancang prompt spesifikasi UI dashboard habit tracker harian dengan stat cards, progress bar, dan komponen React modular."
  },

  // 7. Universal Master Pro
  {
    id: "univ-create",
    category: "universal",
    title: "Master Mega-Prompt (CREATE Framework)",
    desc: "Context, Role, Example, Action, Tone, Expectation untuk strategi bisnis & apapun",
    badge: "🚀 Framework CREATE",
    aiTarget: "gemini",
    field1: "Elite Startup Growth Strategist & Chief Product Officer 10+ Tahun Pengalaman",
    field2: "Saya ingin meluncurkan layanan konsultasi digital baru dan butuh rencana aksi 14 hari pertama dari validasi ide sampai dapat klien pertama",
    field3: "Rencana aksi harian konkret (Day 1 - Day 14), format tabel markdown Notion, metrik kesuksesan, dan template pesan outreach",
    field4: "Tanpa basa-basi pembuka, eliminasi teori mengawang, berikan instruksi sat-set yang langsung bisa dieksekusi",
    mainPrompt: "Gunakan framework CREATE untuk merancang strategi peluncuran produk digital dari riset audiens hingga eksekusi kampanye marketing."
  },
  {
    id: "univ-swot",
    category: "universal",
    title: "Riset Pasar & Analisis SWOT Kompetitif",
    desc: "Identifikasi keunggulan unik (USP) & diferensiasi kompetitor pasar",
    badge: "🔍 Riset Pasar & SWOT",
    aiTarget: "claude",
    field1: "Senior Market Research Consultant & Competitive Intelligence Specialist",
    field2: "Menganalisis pasar bisnis kuliner kafe kopi keliling kekinian di area perkantoran padat",
    field3: "Matriks SWOT 4 kuadran, 3 Unique Selling Proposition (USP) yang sulit ditiru, dan strategi penetapan harga psikologis",
    field4: "Format jawaban dalam tabel perbandingan yang mudah dibaca, sertakan kalkulasi estimasi margin keuntungan",
    mainPrompt: "Buatkan analisis SWOT komprehensif dan 3 diferensiasi produk unik (USP) untuk bisnis kuliner kafe kopi keliling."
  },
  {
    id: "univ-meta-agent-architect",
    category: "universal",
    title: "Meta-Agent Architect (Master Prompt & AI System)",
    desc: "Rancang System Prompt Agen AI Kelas Dunia dengan 6 Pilar Utama",
    badge: "🧠 Meta-Agent Architect",
    aiTarget: "gemini",
    field1: "META-AGENT ARCHITECT: Master Prompt Engineer & Digital Product Consultant",
    field2: "Merancang System Prompt agen AI profesional spesifik dengan panduan 6 Pilar dan alur wawancara discovery 4 poin",
    field3: "System Prompt utuh dalam blok Markdown, panduan 6 pilar, guardrails anti-halusinasi, dan 3 prompt uji coba",
    field4: "Artikulatif, tegas, taktis, sangat terstruktur, dan siap pasang di Google AI Studio / Gemini Gems / Custom GPT",
    mainPrompt: "Bertindaklah sebagai META-AGENT ARCHITECT. Buatkan System Prompt agen AI profesional komprehensif berdasarkan 6 Pilar Utama (Role & Identity, Core Objective & Scope, Deep Knowledge Base, SOP / Reasoning Workflow, Input/Output Standard, Edge Case Handling)."
  },
  {
    id: "univ-visionary-art-director",
    category: "image",
    title: "Visionary Art Director (Commercial Ads Blueprint)",
    desc: "Konsep visual ads, 9:16 mobile-first, lighting dramatis & 3 arah seni",
    badge: "🎨 Visionary Art Director",
    aiTarget: "midjourney",
    field1: "VISIONARY ART DIRECTOR: Eksekutif Desain Grafis & Spesialis Photo Manipulation Komersial Multinasional",
    field2: "Menerjemahkan brief kampanye produk menjadi Visual Blueprint dengan 3 opsi arah seni (Hyper-Realistic, Minimalist Line Art, Abstract)",
    field3: "Komposisi 9:16 safe-zone, fokal poin Z-pattern/Rule of Thirds, skema warna Hex, lighting chiaroscuro/rim light, visual snacking <3s",
    field4: "Sertakan struktur Hook-Value-Action, naming convention file industri, dan pitching argument ROI",
    mainPrompt: "Bertindaklah sebagai VISIONARY ART DIRECTOR. Rancang visual blueprint iklan komersial komprehensif dengan 3 arah seni, lighting chiaroscuro, komposisi 9:16, dan psikologi visual audiens."
  },
  {
    id: "univ-web-product-architect",
    category: "universal",
    title: "Full-Spectrum Web Product Architect",
    desc: "UI/UX, System Analyst, Aliran Data, SEO Indonesia & Backend Cepat",
    badge: "🌐 Web Product Architect",
    aiTarget: "claude",
    field1: "FULL-SPECTRUM WEB PRODUCT ARCHITECT: Senior UI/UX, System Analyst & Data Analyst Specialist",
    field2: "Merancang blueprint web produk: arsitektur informasi, psikologi perilaku (Hick's/Fitts's Law), aliran data sistem, SEO Indonesia, dan analitik konversi",
    field3: "Product Blueprint terstruktur: Konsep Psikologi Pengguna -> Wireframe & Copywriting -> Spesifikasi Sistem (Repository-Service-Controller) -> Plan Analitik GTM/WhatsApp",
    field4: "Format terstruktur dengan Markdown, pemetaan data flow lengkap, rekomendasi performa sub-200ms TTFB dan Core Web Vitals",
    mainPrompt: "Bertindaklah sebagai FULL-SPECTRUM WEB PRODUCT ARCHITECT. Dampingi saya merancang web product secara end-to-end melalui discovery 4 poin dan cetak Comprehensive Product Blueprint."
  }
  , // === VARIATIONS ===
  {
    id: "img-ecommerce-master-set",
    category: "image",
    title: "Master E-Commerce Visual Architect (6 Scene Set)",
    desc: "Ubah 1 foto produk mentah jadi 6 aset visual e-commerce standar profesional (Vogue/Apple Quality)",
    badge: "🛍️ 6-Scene E-Commerce Architect",
    aiTarget: "midjourney",
    field1: "MASTER E-COMMERCE VISUAL ARCHITECT: Spesialis Fotografi Produk & Art Director 8K Hasselblad H6D-100c",
    field2: "Transformasikan 1 foto produk mentah menjadi 6 scene: Hero Shot, Lifestyle Display, Dimension Scale, Macro Close-up, Interior View, In-Hand Action",
    field3: "8K Fotorealistik, Hasselblad H6D-100c aesthetic, 100mm f/1.4 lens, Profoto 3-point lighting, clean minimalist commercial grade",
    field4: "--no watermark, text overlay, branding, blurry, lowres, distorted anatomy, CGI look, bad hands",
    mainPrompt: "Bertindaklah sebagai MASTER E-COMMERCE VISUAL ARCHITECT. Transformasikan 1 foto produk mentah menjadi 6 aset visual e-commerce standar profesional (The Hero Shot, The Lifestyle Display, The Dimension & Scale, The Detailed Close-up, The Interior View, The In-Hand Shot) berkualitas 8K fotorealistik bebas watermark."
  },
  {
    id: "img-product-2",
    category: "image",
    title: "Visual Produk Komersial 8K",
    desc: "Sepatu sneakers hypebeast melayang dengan efek splash air neon",
    badge: "🖼️ Foto Produk 8K",
    aiTarget: "midjourney",
    field1: "Sepatu sneakers hypebeast futuristik melayang di udara dengan efek cipratan air (water splash) dramatis berlatar belakang gelap",
    field2: "High-speed photography, cyberpunk neon pink & cyan lighting, ultra-detailed textures, macro focus",
    field3: "--ar 4:5 --style raw --v 6.1 --q 2",
    field4: "--no blurry, flat lighting, text, watermark, logo",
    mainPrompt: "Buatkan master prompt Midjourney/Flux untuk foto produk sneakers melayang dengan efek splash air."
  },
  {
    id: "img-product-3",
    category: "image",
    title: "Visual Produk Komersial 8K",
    desc: "Kopi espresso panas berasap di cangkir keramik rustic",
    badge: "🖼️ Foto Produk 8K",
    aiTarget: "google-imagen",
    field1: "Secangkir kopi espresso panas dengan uap mengepul di cangkir keramik rustic, di atas meja kayu tua bertabur biji kopi",
    field2: "Cozy morning sunlight, warm moody atmosphere, food photography, hyper-realistic, rich brown color grading",
    field3: "--ar 16:9",
    field4: "--no bad anatomy, text, watermark",
    mainPrompt: "Buatkan master prompt untuk fotografi food & beverage kopi espresso rustic di pagi hari."
  },
  {
    id: "img-portrait-2",
    category: "image",
    title: "Portrait Sinematik Realistis",
    desc: "Cyberpunk street style portrait di bawah hujan gerimis",
    badge: "👤 Portrait Sinematik",
    aiTarget: "midjourney",
    field1: "Close up portrait seorang wanita dengan gaya cyberpunk street wear, berdiri di jalanan Tokyo malam hari saat gerimis",
    field2: "Neon reflections on wet skin, moody rain atmosphere, cinematic teal and orange color grading, f/1.8 bokeh",
    field3: "--ar 3:4 --style raw --v 6.1",
    field4: "--no cartoon, anime, illustration, bad eyes, text",
    mainPrompt: "Racik prompt portrait realistis cyberpunk di bawah hujan dengan pencahayaan neon."
  },
  {
    id: "creator-script-2",
    category: "creator",
    title: "Script TikTok/Reels Viral 30s",
    desc: "Trik psikologi marketing yang jarang diketahui",
    badge: "🔥 Script Viral 30s",
    aiTarget: "claude",
    field1: "Trik psikologi marketing 'Decoy Effect' yang sering dipakai Starbucks dan bioskop agar pelanggan beli yang paling mahal",
    field2: "Konten edukasi bisnis/marketing, target audiens pemilik UMKM, bahasa santai & engaging",
    field3: "Visual hook: Pegang 3 gelas kopi beda ukuran. Vibe dinamis, tempo cepat",
    field4: "Call to Action: 'Save video ini biar nggak lupa pas bikin strategi harga!'",
    mainPrompt: "Buatkan script TikTok 30 detik tentang trik psikologi marketing Decoy Effect dengan visual hook."
  },
  {
    id: "copy-sales-2",
    category: "copywriting",
    title: "Sales Page Persuasif Formula PAS",
    desc: "Penjualan tools software (SaaS) manajemen proyek",
    badge: "💰 Formula PAS",
    aiTarget: "chatgpt",
    field1: "Software (SaaS) manajemen proyek untuk tim remote agar tidak ada tugas yang terlewat",
    field2: "Manajer proyek dan founder startup yang pusing timnya sering miskomunikasi",
    field3: "Formula Problem-Agitate-Solution (PAS), tone empati namun otoritatif",
    field4: "Gunakan urgency (harga promo terbatas), CTA 'Coba Gratis 14 Hari', tanpa basa-basi",
    mainPrompt: "Buatkan naskah sales page dengan formula PAS untuk SaaS manajemen proyek tim remote."
  },
  {
    id: "web-saas-2",
    category: "website",
    title: "UI Landing Page SaaS Bento Grid",
    desc: "Dashboard analitik AI dengan gaya clean minimalis & light mode",
    badge: "💻 Landing Page SaaS",
    aiTarget: "cursor",
    field1: "Landing page SaaS Analitik AI dengan gaya Clean Light Mode, hero section dengan grafik 3D, dan Bento grid untuk highlights",
    field2: "React 18 + Tailwind CSS + Lucide React + Recharts",
    field3: "Minimalist Light Aesthetic (bg-slate-50 canvas, soft shadows, aksen emerald-500 & indigo-500)",
    field4: "Navigasi transparan, 3-column pricing card, testimonial carousel, fokus pada whitespace yang elegan",
    mainPrompt: "Buatkan master prompt arsitektur landing page SaaS analitik AI minimalis light mode dengan React dan Tailwind."
  }

  , {
    id: "img-product-5",
    category: "image",
    title: "Visual Produk Komersial 8K",
    desc: "Smartwatch futuristik hologram neon di atas kaca hitam",
    badge: "🖼️ Foto Produk 8K",
    aiTarget: "midjourney",
    field1: "Smartwatch futuristik dengan interface hologram menyala terang, diletakkan di atas permukaan kaca obsidian hitam pekat dengan pantulan sempurna",
    field2: "Macro product photography, cyberpunk neon blue and purple rim lighting, extremely detailed, 8K resolution, sleek technology vibe",
    field3: "--ar 16:9 --style raw --v 6.1 --q 2",
    field4: "--no lowres, text, watermark, messy background, plastic",
    mainPrompt: "Buatkan master prompt Midjourney untuk foto produk smartwatch futuristik dengan efek lighting neon di atas kaca gelap."
  },
  {
    id: "img-portrait-4",
    category: "image",
    title: "Portrait Sinematik Realistis",
    desc: "Atlet esports fokus menatap layar di turnamen besar",
    badge: "👤 Portrait Sinematik",
    aiTarget: "google-imagen",
    field1: "Close up portrait emosional seorang atlet esports profesional menggunakan headset gaming, fokus tajam menatap layar dengan pantulan cahaya monitor di matanya",
    field2: "Cinematic stadium lighting, dark background with blurred bokeh neon crowd lights, highly detailed skin texture, sweat drops",
    field3: "--ar 16:9",
    field4: "--no 3d render, cartoon, illustration, bad anatomy, text",
    mainPrompt: "Racik prompt portrait realistis atlet esports dengan pantulan cahaya monitor dan bokeh latar belakang turnamen."
  },
  {
    id: "img-vector-3",
    category: "image",
    title: "Desain Logo Flat Vector Minimalis",
    desc: "Logo monoline brand skincare organik (daun & air)",
    badge: "🎨 Flat Vector Logo",
    aiTarget: "recraft",
    field1: "Logo desain minimalis monoline elegan untuk brand skincare organik, menggabungkan bentuk tetesan air murni dan helai daun dengan garis yang halus",
    field2: "Flat vector style, thin delicate lines, pastel sage green and earthy tones, clean white background, minimalist luxury",
    field3: "--ar 1:1",
    field4: "--no 3d effects, gradients, shadows, realistic textures, text",
    mainPrompt: "Buatkan prompt desain logo vector minimalis untuk brand skincare organik."
  },
  {
    id: "creator-script-4",
    category: "creator",
    title: "Script TikTok/Reels Viral 30s",
    desc: "Kesalahan finansial umur 20-an yang bikin miskin",
    badge: "🔥 Script Viral 30s",
    aiTarget: "claude",
    field1: "3 Kesalahan finansial di umur 20-an yang bikin susah kaya (Paylater buat gaya, gak punya dana darurat, fomo investasi crypto tanpa riset)",
    field2: "Konten personal finance, audiens Gen-Z & Millennial awal, gaya bahasa asik, relatable, sedikit menampar (satire halus)",
    field3: "Visual hook: Pegang dompet kosong sambil geleng kepala. Vibe fast-paced, dinamis",
    field4: "Call to Action: 'Share video ini ke temen nongkrong lo biar pada melek finansial!'",
    mainPrompt: "Buatkan script TikTok edukasi finansial 30 detik yang relatable tentang kesalahan keuangan di usia 20-an."
  },
  {
    id: "creator-carousel-3",
    category: "creator",
    title: "Slide Carousel Edukatif 7 Slide",
    desc: "Cara ngatasi burnout tanpa harus resign",
    badge: "🎠 Carousel 7 Slide",
    aiTarget: "chatgpt",
    field1: "Cara praktis mengatasi mental burnout di tempat kerja tanpa perlu buru-buru resign (seperti boundary setting, teknik pomodoro, digital detox weekend)",
    field2: "Pekerja kantoran / corporate slave, gaya bahasa empati namun solutif, format tips step-by-step",
    field3: "Struktur: Slide 1 (Hook validasi emosi), Slide 2-6 (Langkah konkret), Slide 7 (Quotes penutup & CTA Save)",
    field4: "Bahasanya jangan kaku, pakai istilah-istilah kantoran (ASAP, meeting marathon, dll)",
    mainPrompt: "Buatkan naskah carousel Instagram 7 slide tentang cara mengatasi burnout untuk karyawan kantoran."
  },
  {
    id: "copy-sales-4",
    category: "copywriting",
    title: "Sales Page Persuasif Formula PAS",
    desc: "Bootcamp UI/UX jaminan disalurkan kerja",
    badge: "💰 Formula PAS",
    aiTarget: "gemini",
    field1: "Bootcamp intensif UI/UX Design selama 3 bulan dengan jaminan disalurkan kerja ke tech startup partner",
    field2: "Karyawan yang ingin switch career atau fresh graduate yang kesulitan cari kerja karena kurang portofolio",
    field3: "Formula Problem-Agitate-Solution (PAS). Tekankan pain point: 'Kirim CV ratusan kali tapi nggak pernah dipanggil interview'",
    field4: "Beri garansi refund jika tidak dapat kerja dalam 6 bulan. CTA 'Mulai Karir Impianmu'",
    mainPrompt: "Buatkan naskah sales page dengan formula PAS untuk bootcamp UI/UX bergaransi kerja."
  },
  {
    id: "copy-email-2",
    category: "copywriting",
    title: "Email Nurturing Sequence 3 Seri",
    desc: "Follow-up audiens setelah ikut webinar investasi",
    badge: "📧 3 Seri Email",
    aiTarget: "chatgpt",
    field1: "Sequence 3 email untuk audiens yang baru saja mengikuti webinar 'Cara Mulai Investasi Saham dengan Modal 100 Ribu'",
    field2: "Pemula investasi saham, tone edukatif, friendly, dan membangun rasa percaya (trust-building)",
    field3: "Email 1: Terima kasih & Ringkasan, Email 2: Mitigasi Risiko & Mindset, Email 3: Pitching (Penawaran E-course lanjutan berbayar)",
    field4: "Subjek email harus sangat clickbait (high open rate), hindari spam words. CTA di email terakhir.",
    mainPrompt: "Buatkan 3 seri email nurturing untuk follow-up peserta webinar investasi saham menuju penjualan course premium."
  },
  {
    id: "mkt-gtm-3",
    category: "marketing",
    title: "Go-To-Market (GTM) 30 Hari",
    desc: "Peluncuran brand sepatu lokal ramah lingkungan",
    badge: "🚀 GTM Strategy",
    aiTarget: "claude",
    field1: "Brand sepatu sneakers lokal yang terbuat dari daur ulang botol plastik dan limbah laut, dengan desain stylish urban",
    field2: "Anak muda urban, pecinta fashion, yang punya kesadaran tinggi terhadap lingkungan (eco-conscious)",
    field3: "Fase 1 (Pre-launch PR & Edukasi Isu), Fase 2 (Drop sepatu batch 1 terbatas / scarcity), Fase 3 (Kolaborasi Influencer & UGC)",
    field4: "Target Sold Out 500 pasang dalam 48 jam. Saluran Instagram, TikTok, dan Pop-up event di kafe hits",
    mainPrompt: "Rancang strategi Go-To-Market (GTM) 30 hari peluncuran sepatu sneakers lokal ramah lingkungan."
  },
  {
    id: "mkt-ads-3",
    category: "marketing",
    title: "Struktur Kampanye Iklan Meta / Ads",
    desc: "Kampanye promo membership gym",
    badge: "📊 Meta Ads Framework",
    aiTarget: "chatgpt",
    field1: "Kampanye Meta Ads untuk gym lokal yang mempromosikan Membership Tahunan Gratis 2 Bulan + Personal Trainer 3 sesi",
    field2: "Pria & wanita usia 20-35 tahun di radius 5km dari gym, memiliki ketertarikan pada gaya hidup sehat, diet, dan kebugaran",
    field3: "3 Creative Angles: Angle 1 (Transformasi Fisik/Resolusi), Angle 2 (Fasilitas Alat Lengkap & Mewah), Angle 3 (Testimoni Member Lelah Gagal Diet)",
    field4: "Objective: Lead Generation (Form). Format: Carousel (Fasilitas) dan Video pendek (Testimoni)",
    mainPrompt: "Susun blueprint struktur kampanye iklan Meta Ads untuk promo membership Gym lokal."
  },
  {
    id: "voice-ad-2",
    category: "voice",
    title: "Voiceover Iklan Promo Hype 15s",
    desc: "Iklan festival musik / konser EDM",
    badge: "⚡ Iklan Hype 15s",
    aiTarget: "elevenlabs",
    field1: "Voiceover iklan radio/Spotify 15 detik untuk promo tiket Presale Festival Musik EDM terbesar tahun ini",
    field2: "Pria muda, suara bass berat, sangat enerjik, hype (seperti penyiar radio acara malam), tempo sangat cepat",
    field3: "ElevenLabs, Stability: 35%, Clarity: 80%, Style Exaggeration: 45%, dinamis dan meledak-ledak",
    field4: "Gunakan tanda [pause 0.5s] sebelum drop punchline 'PRESALE DIBUKA SEKARANG!'. Jangan datar.",
    mainPrompt: "Buatkan naskah voiceover iklan festival musik EDM 15 detik dengan energi hype maksimal."
  },
  {
    id: "web-app-2",
    category: "website",
    title: "Dashboard Web App & Habit Tracker",
    desc: "Dashboard Keuangan Personal (Expense Tracker)",
    badge: "📱 Dashboard Web App",
    aiTarget: "claude",
    field1: "Dashboard aplikasi pelacak pengeluaran pribadi (Expense Tracker) dengan chart pengeluaran per kategori bulan ini",
    field2: "React 18 + Tailwind CSS + Recharts + Lucide Icons",
    field3: "Clean Minimalist Light Mode (bg-gray-50, aksen hijau untuk pemasukan, merah/oranye untuk pengeluaran)",
    field4: "Hero metric Total Balance, Pie chart distribusi pengeluaran, daftar transaksi terbaru dengan ikon kategori",
    mainPrompt: "Rancang prompt spesifikasi UI dashboard aplikasi pelacakan keuangan pribadi dengan React dan grafik chart."
  },
  {
    id: "univ-swot-3",
    category: "universal",
    title: "Riset Pasar & Analisis SWOT Kompetitif",
    desc: "Bisnis Cloud Kitchen / Ghost Kitchen Nasi Goreng",
    badge: "🔍 Riset Pasar & SWOT",
    aiTarget: "gemini",
    field1: "Business Strategist & F&B Consultant",
    field2: "Menganalisis potensi bisnis Cloud Kitchen khusus menyajikan variasi Nasi Goreng Nusantara yang hanya melayani delivery (GrabFood/GoFood)",
    field3: "Matriks SWOT, analisis kompetitor (pemain besar vs kaki lima), dan taktik strategi promo platform delivery agar cepat naik rating",
    field4: "Berikan rincian strategi optimasi foto menu dan nama menu agar mendominasi SEO aplikasi ojek online",
    mainPrompt: "Buatkan analisis SWOT dan strategi Go-To-Market untuk bisnis Cloud Kitchen nasi goreng online."
  },
  // Reference Materials Grounded Presets
  {
    id: "univ-claude-artifacts",
    category: "universal",
    title: "Claude / Opus XML & Artifacts",
    desc: "Formula prompt terstruktur XML tags & skema Artifacts standar Anthropic",
    badge: "⚡ Claude XML Artifacts",
    aiTarget: "claude",
    field1: "Senior AI Systems Architect & Anthropic Framework Specialist",
    field2: "Rancang arsitektur sistem modular berstandar Claude Artifacts dengan pemisahan tag <context>, <instructions>, <constraints>, dan <output_format>",
    field3: "Format respons dalam XML tags terisolasi, reasoning chain mendalam, dan modular artifact blocks",
    field4: "Dilarang menggunakan boilerplate intro atau fluff konvensional. Langsung hasilkan struktur siap pakai.",
    mainPrompt: "Susun master prompt Claude berstandar Anthropic XML tags dan Artifacts untuk pemecahan masalah komprehensif."
  },
  {
    id: "univ-gpt-frontier",
    category: "universal",
    title: "OpenAI Frontier Decomposed Reasoning",
    desc: "Penalaran multi-langkah rantai logika (Decomposed Chain-of-Thought)",
    badge: "🧠 OpenAI Frontier Reasoning",
    aiTarget: "chatgpt",
    field1: "Principal Problem Solver & Mathematical Logic Architect",
    field2: "Uraikan masalah kompleks menjadi sub-variabel terukur, hipotesis awal, dan matriks validasi keputusan",
    field3: "Gunakan chain-of-thought decomposed reasoning, identifikasi batasan sistemik, dan uji skenario ekstrem (stress test)",
    field4: "Berikan matriks keputusan kuantitatif dengan rekomendasi eksekusi final yang lugas.",
    mainPrompt: "Buatkan prompt penalaran berantai tingkat lanjut (Frontier Reasoning) untuk mendekomposisi masalah strategis berisiko tinggi."
  },
  {
    id: "web-openclaw-agent",
    category: "website",
    title: "OpenClaw Autonomous Agent Workflow",
    desc: "Blueprint agen otonom: loop evaluasi status, tool execution, dan trigger otomasi",
    badge: "🤖 OpenClaw Agent Loop",
    aiTarget: "openclaw",
    field1: "Spesifikasi Agen Otonom OpenClaw untuk monitoring data, otomatisasi browser, dan dispatch laporan",
    field2: "TypeScript Node ESM + Playwright/Headless Browser + Multi-Agent Execution State",
    field3: "Loop: [Event Trigger] ➔ [Context Extraction] ➔ [Tool Calling Node] ➔ [Error Recovery & Retry] ➔ [Telegram Alert]",
    field4: "Wajib sertakan error boundaries, idempotent action keys, dan rate limit safety guard.",
    mainPrompt: "Rancang arsitektur blueprint agen otonom OpenClaw dengan pipeline eksekusi tool terintegrasi dan penanganan error tangguh."
  },
  {
    id: "web-ts-runtime",
    category: "website",
    title: "TypeScript ESM Runtime Architecture",
    desc: "Pola arsitektur modular TypeScript, native ESM stripping, dan bundling bersih",
    badge: "📦 TypeScript ESM Stack",
    aiTarget: "cursor",
    field1: "Arsitektur Fullstack TypeScript modern dengan esbuild single-bundle server & Vite React frontend",
    field2: "TypeScript strict mode, native ESM type stripping, tsconfig path mapping, dan zero-redundancy runtime dependencies",
    field3: "Clean Architecture: pemisahan controller, service layer, dan shared types tanpa runtime overhead",
    field4: "Hindari circular dependency, pastikan build production standalone CommonJS/ESM berjalan tanpa runtime type mismatch.",
    mainPrompt: "Buatkan blueprint arsitektur aplikasi fullstack TypeScript dengan performa bundling kilat dan struktur modul bersih."
  },
  {
    id: "mkt-tft-meta",
    category: "marketing",
    title: "Tactical Meta Pivot & Resource Strategy",
    desc: "Framework optimasi alokasi energi/budget, sinergi multi-elemen, dan pivot adaptif",
    badge: "🎯 Tactical Meta & Synergy",
    aiTarget: "gemini",
    field1: "Chief Tactical Strategist & Resource Allocation Optimizer",
    field2: "Menganalisis alokasi budget dan energi kampanye pemasaran menggunakan mental model sinergi & threshold efisiensi (compounding ROI)",
    field3: "Fase 1: Early Economy & Resource Stacking, Fase 2: Mid-Game Synergy Stabilization, Fase 3: High-Roll Pivot & Scaling",
    field4: "Tetapkan indikator pemicu pivot (pivot trigger) jika variabel eksternal atau tren pasar berubah tiba-tiba.",
    mainPrompt: "Susun strategi alokasi sumber daya taktis dengan framework sinergi bertingkat dan rencana pivot adaptif berbasis data."
  }
];

export const DOMAINS = [
  { id: "image" as const, label: "Image/Foto/Visual", iconName: "ImageIcon", desc: "Midjourney, Flux, 3D Render, Foto 8K", defaultAi: "midjourney" },
  { id: "creator" as const, label: "Storyboard & Konten", iconName: "Video", desc: "TikTok, Reels, Script Viral & Hook 3s", defaultAi: "claude" },
  { id: "copywriting" as const, label: "Copywriting / Caption", iconName: "PenTool", desc: "Sales Letter, VSL, Email & Formula PAS", defaultAi: "chatgpt" },
  { id: "marketing" as const, label: "Marketing & Bisnis", iconName: "Megaphone", desc: "GTM Strategy, Full Funnel & Meta Ads", defaultAi: "gemini" },
  { id: "voice" as const, label: "Suara & Voice Over", iconName: "Volume2", desc: "ElevenLabs, Podcast Tone & Script", defaultAi: "elevenlabs" },
  { id: "website" as const, label: "Compositing & Web", iconName: "Globe", desc: "UI/UX Bento Grid, React & Tailwind", defaultAi: "cursor" },
  { id: "universal" as const, label: "Universal Pro", iconName: "Sparkles", desc: "CREATE Framework, Strategi & Apapun", defaultAi: "gemini" },
];

const AI_ENGINE_EN_MAP: Record<string, { tag: string; desc: string }> = {
  gemini: { tag: "Reasoning & Multimodal", desc: "Deep multimodal analysis, logical reasoning & systematic synthesis" },
  "google-imagen": { tag: "Visual & Photorealism", desc: "High-resolution visual photorealism at Google Research standards" },
  "google-veo": { tag: "Generative Video & Cinema", desc: "High-res cinematic video prompts & visual continuity" },
  "google-ai-studio": { tag: "System Prompt & JSON", desc: "System instruction tuning, temperature control & structured JSON schemas" },
  "google-nano-banana": { tag: "Flash Generation & Creativity", desc: "Google multimodal rapid generation for product visuals, promo clips & out-of-the-box ideas" },
  claude: { tag: "Natural Writing & Frontend UI", desc: "UI/UX frontend architecture, natural tone & deep narrative flow" },
  chatgpt: { tag: "Universal Problem Solver", desc: "Top generalist for practical problem solving, logic & fast execution" },
  "dall-e": { tag: "Illustration & Creative Art", desc: "Artistic concept visualization, digital illustration & unique framing" },
  midjourney: { tag: "Studio Photo & Aesthetics", desc: "Master prompt parameters (--ar, --style raw, studio lighting, Hasselblad optics)" },
  flux: { tag: "8K Texture & In-Image Text", desc: "Micro-texture precision, clean anatomy & crisp typography inside 8K visuals" },
  seedream: { tag: "Cinematic Visuals & Talent", desc: "Photorealistic talent models, Asian/local aesthetics & dynamic visual scenes" },
  "stable-diffusion": { tag: "Precision Control & LoRA", desc: "Fine-grained LoRA, checkpoint & custom style visualization controls" },
  recraft: { tag: "Vector Design & Brand Icons", desc: "Pure SVG vector graphics, product icon sets & flat digital illustration" },
  "capcut-ai": { tag: "Vertical Video & Fast Scripts", desc: "TikTok/Reels video scripts, visual transitions & rapid editing guides" },
  jasper: { tag: "Business Copy & Conversion", desc: "High-converting sales copy, consistent brand voice & business offers" },
  "copy-ai": { tag: "Headline & Ad Copy", desc: "Hook headline variations, paid ad copy & conversion microcopy" },
  perplexity: { tag: "Market Research & Live Data", desc: "Citation-backed trend research, data validation & competitor intelligence" },
  deepseek: { tag: "Math Logic & Ad Data", desc: "Logic decomposition, ad budget allocation & KPI metric optimization" },
  elevenlabs: { tag: "Human-Like Voiceover & Podcast", desc: "Natural vocal timbre, clarity %, [pause] pacing & tone modulation" },
  suno: { tag: "Music Composition & BGM", desc: "Background music arrangement prompts, genre cues, tempo & lyrics" },
  udio: { tag: "Sound Design & Audio Craft", desc: "Sound effects, genre fusion & cinematic audio transitions" },
  "murf-ai": { tag: "Corporate & Presentation VO", desc: "Formal professional voice narration for explainers & business decks" },
  cursor: { tag: "Frontend & Fullstack Code", desc: "Modern React components, strict TypeScript & Clean Architecture" },
  v0: { tag: "UI Generation & Tailwind CSS", desc: "UI layout specs, modern web components & responsive interfaces" },
  bolt: { tag: "Instant Fullstack Web App", desc: "Complete web app scaffolding, frontend integration & clean API routes" },
  openclaw: { tag: "Autonomous Agent & Workflow", desc: "Multi-agent orchestrator, tool execution & browser automation pipelines" },
  "general-ai": { tag: "My AI engine isn't listed above", desc: "Flexible universal prompt format compatible with any external AI engine/tool" },
};

export function getAiEngineList(lang: "id" | "en" = "id"): AiEngineOption[] {
  if (lang === "id") return AI_ENGINE_LIST;
  return AI_ENGINE_LIST.map((engine) => {
    const en = AI_ENGINE_EN_MAP[engine.id];
    if (!en) return engine;
    return { ...engine, tag: en.tag, desc: en.desc };
  });
}

export function getDomains(lang: "id" | "en" = "id") {
  if (lang === "id") return DOMAINS;
  const enMap: Record<string, { label: string; desc: string }> = {
    image: { label: "Image / Photo / Visual", desc: "Midjourney, Flux, 3D Render, 8K Photo" },
    creator: { label: "Storyboard & Content", desc: "TikTok, Reels, Viral Script & 3s Hook" },
    copywriting: { label: "Copywriting / Caption", desc: "Sales Letter, VSL, Email & PAS Formula" },
    marketing: { label: "Marketing & Business", desc: "GTM Strategy, Full Funnel & Meta Ads" },
    voice: { label: "Voice & Voice Over", desc: "ElevenLabs, Podcast Tone & Script" },
    website: { label: "Compositing & Web", desc: "UI/UX Bento Grid, React & Tailwind" },
    universal: { label: "Universal Pro", desc: "CREATE Framework, Strategy & Anything" },
  };
  return DOMAINS.map((d) => (enMap[d.id] ? { ...d, ...enMap[d.id] } : d));
}

const PROMPT_PRESET_EN_MAP: Record<string, Partial<PromptPreset>> = {
  "img-flux-product": {
    title: "Flux.1 Pro Product Visual & In-Image Text",
    desc: "Ultra-detailed 8K commercial photography with crisp rendered bottle typography",
    mainPrompt: "Craft a Flux.1 Pro master prompt for ultra-detailed 8K commercial product photography with razor-sharp label typography and luxury studio lighting.",
  },
  "img-seedream-talent": {
    title: "Seedream Commercial Talent Portrait",
    desc: "Natural smiling model holding your product in a soft modern studio",
    mainPrompt: "Create a Seedream AI prompt for a natural beauty commercial shot of a smiling model holding a skincare serum beside her cheek in a warm studio.",
  },
  "img-nano-banana": {
    title: "Google Nano Banana Creative Visual",
    desc: "Out-of-the-box dynamic commercial visuals full of splash and energy",
    mainPrompt: "Design a Google Nano Banana prompt for an ultra-dynamic commercial product explosion visual with floating fruit slices and crystal water splashes.",
  },
  "img-product": {
    title: "8K Commercial Product Visual",
    desc: "Artisan luxury perfume bottle on wet marble with golden-hour rim lighting",
    mainPrompt: "Create a Midjourney/Flux master prompt for a luxury artisan perfume bottle on wet black marble with 8K golden-hour rim lighting.",
  },
  "img-portrait": {
    title: "Realistic Cinematic Portrait",
    desc: "Expressive night studio portrait with soft neon ambient bokeh",
    mainPrompt: "Craft a realistic cinematic portrait prompt of a young creator focused at night with shallow depth of field and natural skin texture.",
  },
  "img-vector": {
    title: "Minimalist Flat Vector Logo Design",
    desc: "Modern monoline emblem for a specialty coffee brand",
    mainPrompt: "Generate a minimalist modern flat vector logo prompt for a specialty coffee shop with clean bold geometric lines.",
  },
  "creator-tiktok": {
    title: "30s Viral TikTok/Reels Script",
    desc: "3-second psychological hook + emotional retention + micro-CTA",
    mainPrompt: "Design a 30-second viral TikTok video script for anti-procrastination productivity tips with a 3-second visual hook and 3 sat-set action steps.",
  },
  "creator-carousel": {
    title: "7-Slide Educational Carousel",
    desc: "IG/LinkedIn educational carousel with visual roadmap & salary framework",
    mainPrompt: "Write a 7-slide educational carousel script on managing your first paycheck with slide-by-slide hooks, content, and visual directions.",
  },
  "copy-pas-sales": {
    title: "Persuasive PAS Formula Sales Page",
    desc: "High-converting Problem-Agitate-Solution landing page copy",
    mainPrompt: "Write persuasive sales page copy using the PAS (Problem-Agitate-Solution) formula for a career automation bootcamp offer.",
  },
  "copy-vsl-script": {
    title: "2-Minute Video Sales Letter (VSL)",
    desc: "Structured sales presentation script with emotional hook & social proof",
    mainPrompt: "Design a high-converting 2-minute VSL script with an emotional opening hook and clear call-to-action.",
  },
  "copy-email-sequence": {
    title: "3-Part Email Nurturing Sequence",
    desc: "Relationship-building email series (Welcome -> Case Study -> Offer)",
    mainPrompt: "Create a 3-part onboarding nurturing email sequence for a productivity SaaS from welcome email to annual upgrade offer.",
  },
  "mkt-gtm-launch": {
    title: "30-Day Go-To-Market (GTM) Plan",
    desc: "Product launch roadmap: Pre-launch teaser, Launch rush & Retention",
    mainPrompt: "Build a comprehensive 30-day Go-To-Market launch plan for a functional organic coffee brand with measurable KPIs.",
  },
  "mkt-funnel-full": {
    title: "Full-Funnel Lead Magnet Strategy",
    desc: "TOFU (Traffic) -> MOFU (Checklist/Webinar) -> BOFU (Closing)",
    mainPrompt: "Design a complete full-funnel marketing strategy from lead magnet to DM closing scripts for a digital agency.",
  },
  "mkt-ad-campaign": {
    title: "Meta / Paid Ads Campaign Blueprint",
    desc: "Copy angles, audience targeting, creative testing & ROAS matrix",
    mainPrompt: "Build a Meta Ads campaign blueprint with 3 distinct creative angles and a retargeting conversion structure.",
  },
  "voice-podcast": {
    title: "Inspiring Podcast Voiceover",
    desc: "Warm baritone delivery, natural [pause] cues & calm motivational tone",
    mainPrompt: "Design an ElevenLabs voiceover guide and calm motivational podcast narration script with natural [pause] timing markers.",
  },
  "voice-ad": {
    title: "15s High-Energy Promo Voiceover",
    desc: "Upbeat bright delivery & dynamic pacing for flash promo ads",
    mainPrompt: "Write a fast-paced, high-energy 15-second digital promo ad voiceover script and voice settings.",
  },
  "web-saas": {
    title: "Bento Grid SaaS Landing Page UI",
    desc: "Interactive Bento Grid, Tailwind dark luxury & modular React code",
    mainPrompt: "Create a master prompt for a modern Bento Grid SaaS landing page architecture with React 18, dark luxury Tailwind CSS, and TypeScript.",
  },
  "web-app": {
    title: "Web App & Habit Tracker Dashboard",
    desc: "Productivity dashboard UI with stat cards, progress bars & task list",
    mainPrompt: "Design a UI specification prompt for a daily habit tracker dashboard with stat cards, progress bars, and modular React components.",
  },
  "univ-create": {
    title: "Master Mega-Prompt (CREATE Framework)",
    desc: "Context, Role, Example, Action, Tone, Expectation for strategy & beyond",
    mainPrompt: "Use the CREATE framework to design a 14-day digital service launch plan from validation to landing your first client.",
  },
  "univ-swot": {
    title: "Market Research & Competitive SWOT",
    desc: "Identify unique selling propositions (USP) & competitor positioning",
    mainPrompt: "Create a comprehensive SWOT analysis and 3 defensible USPs for a modern mobile specialty coffee cart business.",
  },
  "univ-meta-agent-architect": {
    title: "Meta-Agent Architect (Master AI System)",
    desc: "Design world-class AI Agent System Prompts across 6 Core Pillars",
    mainPrompt: "Act as META-AGENT ARCHITECT. Build a comprehensive AI Agent System Prompt across 6 Core Pillars (Role & Identity, Core Objective & Scope, Deep Knowledge Base, SOP / Reasoning Workflow, Input/Output Standard, Edge Case Handling).",
  },
  "univ-visionary-art-director": {
    title: "Visionary Art Director (Commercial Ads)",
    desc: "9:16 mobile-first ad concepts, chiaroscuro lighting & 3 art directions",
    mainPrompt: "Act as VISIONARY ART DIRECTOR. Design a commercial ad visual blueprint with 3 art directions, chiaroscuro lighting, 9:16 composition, and viewer visual psychology.",
  },
  "univ-web-product-architect": {
    title: "Full-Spectrum Web Product Architect",
    desc: "UI/UX, System Analyst, Data Flows, SEO & high-speed backend architecture",
    mainPrompt: "Act as FULL-SPECTRUM WEB PRODUCT ARCHITECT. Guide me through a 4-point discovery to produce a Comprehensive End-to-End Web Product Blueprint.",
  },
  "img-ecommerce-master-set": {
    title: "Master E-Commerce Visual Architect (6 Scenes)",
    desc: "Turn 1 raw product photo into 6 Vogue/Apple-grade e-commerce assets",
    mainPrompt: "Act as MASTER E-COMMERCE VISUAL ARCHITECT. Transform 1 raw product photo into 6 studio-grade e-commerce visual assets (Hero Shot, Lifestyle Display, Dimension & Scale, Macro Close-up, Interior View, In-Hand Shot) in 8K photorealism without watermarks.",
  },
  "img-product-2": {
    title: "8K Commercial Product Visual",
    desc: "Levitation hypebeast sneakers with neon water splash effect",
    mainPrompt: "Create a Midjourney/Flux master prompt for levitating futuristic sneakers with high-speed neon water splash.",
  },
  "img-product-3": {
    title: "8K Commercial Product Visual",
    desc: "Steaming hot espresso in a rustic ceramic mug",
    mainPrompt: "Generate a warm rustic morning espresso food & beverage photography master prompt.",
  },
  "img-portrait-2": {
    title: "Realistic Cinematic Portrait",
    desc: "Cyberpunk street-style portrait in Tokyo rain",
    mainPrompt: "Craft a realistic cyberpunk street portrait prompt under rain with teal & orange neon reflections.",
  },
  "creator-script-2": {
    title: "30s Viral TikTok/Reels Script",
    desc: "Little-known Decoy Effect marketing psychology trick",
    mainPrompt: "Write a 30-second TikTok script explaining the Decoy Effect pricing psychology with a coffee cup visual hook.",
  },
  "copy-sales-2": {
    title: "Persuasive PAS Formula Sales Page",
    desc: "Remote team project management SaaS sales copy",
    mainPrompt: "Write a PAS-formula sales page copy for a remote team project management SaaS.",
  },
  "web-saas-2": {
    title: "Bento Grid SaaS Landing Page UI",
    desc: "Clean minimalist Light Mode AI Analytics landing page",
    mainPrompt: "Create a master prompt for a clean light-mode AI analytics SaaS landing page with React and Tailwind CSS.",
  },
  "img-product-5": {
    title: "8K Commercial Product Visual",
    desc: "Futuristic hologram smartwatch on black obsidian glass",
    mainPrompt: "Create a Midjourney master prompt for a futuristic hologram smartwatch on dark obsidian glass.",
  },
  "img-portrait-4": {
    title: "Realistic Cinematic Portrait",
    desc: "Focused esports athlete with monitor reflections at a tournament",
    mainPrompt: "Craft a cinematic esports athlete portrait prompt with monitor glow and stadium bokeh.",
  },
  "img-vector-3": {
    title: "Minimalist Flat Vector Logo Design",
    desc: "Organic skincare monoline logo (water droplet & leaf)",
    mainPrompt: "Create a minimalist monoline vector logo prompt for an organic skincare brand.",
  },
  "creator-script-4": {
    title: "30s Viral TikTok/Reels Script",
    desc: "Money mistakes in your 20s that keep you broke",
    mainPrompt: "Write a relatable 30-second personal finance TikTok script about common money mistakes in your 20s.",
  },
  "creator-carousel-3": {
    title: "7-Slide Educational Carousel",
    desc: "How to recover from work burnout without quitting",
    mainPrompt: "Write a 7-slide Instagram carousel script on beating workplace burnout practically.",
  },
  "copy-sales-4": {
    title: "Persuasive PAS Formula Sales Page",
    desc: "Job-guaranteed UI/UX Bootcamp offer page",
    mainPrompt: "Write a PAS-formula sales page copy for a job-guaranteed UI/UX design bootcamp.",
  },
  "copy-email-2": {
    title: "3-Part Email Nurturing Sequence",
    desc: "Post-webinar investing follow-up series",
    mainPrompt: "Write a 3-email follow-up nurturing sequence for stock investing webinar attendees.",
  },
  "mkt-gtm-3": {
    title: "30-Day Go-To-Market (GTM) Plan",
    desc: "Eco-friendly recycled local sneakers drop",
    mainPrompt: "Design a 30-day Go-To-Market launch plan for eco-friendly recycled urban sneakers.",
  },
  "mkt-ads-3": {
    title: "Meta / Paid Ads Campaign Blueprint",
    desc: "Local gym annual membership promo campaign",
    mainPrompt: "Build a Meta Ads campaign structure for a local gym annual membership promo.",
  },
  "voice-ad-2": {
    title: "15s High-Energy Promo Voiceover",
    desc: "EDM music festival presale spot",
    mainPrompt: "Write a maximum-hype 15-second radio/Spotify voiceover script for an EDM festival presale.",
  },
  "web-app-2": {
    title: "Web App & Habit Tracker Dashboard",
    desc: "Personal finance & monthly expense tracker dashboard",
    mainPrompt: "Design a React personal expense tracker dashboard UI prompt with category charts.",
  },
  "univ-swot-3": {
    title: "Market Research & Competitive SWOT",
    desc: "Delivery-only cloud kitchen business strategy",
    mainPrompt: "Create a competitive SWOT analysis and Go-To-Market plan for a delivery-first cloud kitchen.",
  },
  "univ-claude-artifacts": {
    title: "Claude / Opus XML & Artifacts",
    desc: "Structured XML tags & Anthropic Artifacts prompt schema",
    mainPrompt: "Design a Claude master prompt following Anthropic XML tag (<context>, <instructions>, <constraints>) and Artifacts standards.",
  },
  "univ-gpt-frontier": {
    title: "OpenAI Frontier Decomposed Reasoning",
    desc: "Multi-step Decomposed Chain-of-Thought logic architecture",
    mainPrompt: "Build an advanced Frontier Reasoning prompt to decompose high-stakes strategic problems quantitatively.",
  },
  "web-openclaw-agent": {
    title: "OpenClaw Autonomous Agent Workflow",
    desc: "Autonomous agent blueprint: evaluation loop, tool calls & alerts",
    mainPrompt: "Design an OpenClaw autonomous agent architecture blueprint with resilient tool execution pipelines.",
  },
  "web-ts-runtime": {
    title: "TypeScript ESM Runtime Architecture",
    desc: "Modular TypeScript patterns, native ESM & fast single-bundle builds",
    mainPrompt: "Create a modern fullstack TypeScript ESM architecture blueprint with clean controller-service separation.",
  },
  "mkt-tft-meta": {
    title: "Tactical Meta Pivot & Resource Strategy",
    desc: "Budget/energy allocation optimization, synergy & adaptive pivot framework",
    mainPrompt: "Design a tactical resource allocation strategy with tiered synergy thresholds and adaptive pivot triggers.",
  },
};

export function getPromptPresets(lang: "id" | "en" = "id"): PromptPreset[] {
  if (lang === "id") return PROMPT_PRESETS;
  return PROMPT_PRESETS.map((p) => {
    const en = PROMPT_PRESET_EN_MAP[p.id];
    if (!en) return p;
    return { ...p, ...en };
  });
}
