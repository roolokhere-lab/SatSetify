import { SatSetifyTemplate, FAQItem, Testimonial } from "./types";
import type { AppLanguage } from "./context/LanguageContext";

export const getFaqItems = (lang: AppLanguage): FAQItem[] =>
  lang === "en"
    ? [
        {
          question: "Hey, is this suitable if I'm still a complete beginner?",
          answer:
            "Totally! This platform is designed in a relaxed, easy-to-follow tone free of complicated jargon, plus step-by-step guidance so you can jump right in with zero headaches!",
        },
        {
          question: "Do I need a paid AI subscription on top of this?",
          answer:
            "Not at all! All workflows, frameworks, and prompt templates on this platform work seamlessly even with free AI accounts (like free ChatGPT, Claude, or other free AI tools). Super cost-effective, right?",
        },
        {
          question: "How do I get platform access after paying?",
          answer:
            "As soon as your payment is confirmed, this web portal unlocks automatically right away! Access links and digital files are ready to download immediately. Super practical and totally sat-set!",
        },
        {
          question: "If new templates are added later, will I have to pay again?",
          answer:
            "Never! Pay once today and you automatically get all future Formula Prompt updates, framework refinements, and bonus templates FREE forever with zero renewal fees!",
        },
      ]
    : FAQ_ITEMS;

export const FAQ_ITEMS: FAQItem[] = [
  {
    question: "Kak, apakah ini cocok buat aku yang masih pemula?",
    answer: "Cocok banget dong! Platform ini dirancang dengan bahasa santai yang gampang dipahami, bebas istilah rumit, plus ada panduan langkah demi langkah biar kamu bisa langsung pakai tanpa pusing!",
  },
  {
    question: "Perlu langganan AI berbayar lagi gak sih, Kak?",
    answer: "Gak perlu sama sekali, Kak! Seluruh sistem kerja, framework, dan template prompt di platform ini bisa kamu terapkan secara maksimal pakai akun AI gratisan (seperti ChatGPT gratis, Claude, atau AI gratisan lainnya). Hemat kan?",
  },
  {
    question: "Gimana cara dapet akses platform setelah bayar, Min?",
    answer: "Begitu pembayaran kamu terkonfirmasi, portal web ini akan langsung terbuka otomatis detik itu juga! Link akses dan berkas digitalnya juga langsung siap diunduh. Praktis dan sat-set banget!",
  },
  {
    question: "Kalau nanti ada template baru, aku bayar lagi gak?",
    answer: "Sama sekali enggak, Kak! Cukup sekali bayar hari ini, kamu berhak dapetin semua update formula prompt baru, penyesuaian framework, dan bonus template di masa depan secara GRATIS selamanya tanpa biaya perpanjangan!",
  },
];

export const getTemplates = (lang: AppLanguage): SatSetifyTemplate[] =>
  lang === "en"
    ? [
        {
          id: "personal-coach",
          name: "YourSatSet",
          icon: "Heart",
          description:
            "Your smart confidant & close companion (YourSatSet) ready to listen to your stories, untangle messy thoughts, find practical paths out of daily problems, and bring calm back to your heart.",
          samplePrompt:
            "Hi YourSatSet! My mind feels heavy and I'm overthinking a lot right now... Could you keep me company so I feel lighter, calmer, and ready to let go? 🌸✨",
          promptPlaceholder:
            "Write what's on your mind, worries, or questions here... YourSatSet is ready to listen and help you feel at ease...",
          systemContext: "Choose Your Chat & Discussion Companion",
        },
        {
          id: "prompting",
          name: "Formula Prompt Set",
          icon: "Code2",
          description:
            "Master Formula Prompt Set Pro to craft any multimedia creation: AI Images & Visuals, Creator Content & Viral Scripts, Website & App Architecture, Voiceover & Audio, up to Business Analysis.",
          samplePrompt:
            "Craft a Midjourney v6/Flux master prompt for a photorealistic cinematic artisan coffee poster with golden hour lighting and 16:9 composition.",
          promptPlaceholder:
            "Describe the creation topic you want to craft (image, video script, landing page, voiceover, or universal pro formula)...",
          systemContext: "Master Prompt Generator",
        },
        {
          id: "product-studio",
          name: "Creator Lab Set",
          icon: "Pencil",
          description:
            "Creative visual platform integrated with Gemini Canvas to craft 4K visuals, product shots, and high-converting commercial promotional assets.",
          samplePrompt:
            "Create persuasive 4K product photography and commercial promo visuals for my product.",
          promptPlaceholder: "Describe the promotional visual concept you want for your product...",
          systemContext: "Visual Image Studio",
        },
        {
          id: "dashboard",
          name: "Task Set Hub",
          icon: "LayoutDashboard",
          description:
            "Your sat-set task organizer & execution hub integrated with Google Sheets, Google Calendar, Browser Reminder, Notion, and AI Formula Prompt Set.",
          samplePrompt:
            "Please help me build a weekly priority schedule for these 3 projects: 1) Blog article 2) Social media content design 3) Learning to code. Group them by urgency.",
          promptPlaceholder:
            "List piling tasks or projects here to organize them in a sat-set & structured way...",
          systemContext: "Management & Priorities",
        },
        {
          id: "automation",
          name: "Otomasi Set",
          icon: "Zap",
          description:
            "Practical blueprint to connect AI with free tools and cut repetitive manual work by up to 80% with zero coding required.",
          samplePrompt:
            "Design a free automation workflow to send daily news summaries from an RSS feed straight to my Telegram group.",
          promptPlaceholder:
            "Describe any repetitive manual task you want to automate...",
          systemContext: "No-Code Automation",
        },
        {
          id: "bg-remover",
          name: "Magic Set",
          icon: "Contrast",
          description: "Background Remover. Erase image backgrounds instantly.",
          samplePrompt: "",
          promptPlaceholder: "",
          systemContext: "Image Processing",
        },
        {
          id: "ecommerce-set",
          name: "e-commerce set",
          icon: "ShoppingBag",
          description:
            "Access the Master E-Commerce Visual Architect in official Gemini Canvas to generate 6 studio-grade product visuals.",
          samplePrompt: "",
          promptPlaceholder: "",
          systemContext: "Master E-Commerce Visual Architect",
        },
        {
          id: "autonomous-agent",
          name: "Autopilot Agent Core",
          icon: "Cpu",
          description:
            "Autonomous Agent system running 24/7 in the background to dissect trends, refine prompt formulas, and keep your Creator Powerhouse productivity at its peak.",
          samplePrompt: "",
          promptPlaceholder: "",
          systemContext: "Evolutionary Agent",
        },
      ]
    : TEMPLATES;

export const TEMPLATES: SatSetifyTemplate[] = [
  {
    id: "personal-coach",
    name: "YourSatSet",
    icon: "Heart",
    description: "Teman ngobrol & sahabat karib pintar (YourSatSet) yang siap nemenin kamu curhat, urai pikiran yang kusut, cari jalan keluar masalah harian, sampai bikin hati adem dan plong.",
    samplePrompt: "Halo YourSatSet! Perasaanku lagi ganjel dan overthinking banget nih... Boleh temenin ngobrol biar hati lebih enteng, tenang, dan bisa let go? 🌸✨",
    promptPlaceholder: "Tuliskan curhatan, unek-unek yang ganjel, atau pertanyaanmu di sini... YourSatSet siap dengerin dan nemenin sampai plong...",
    systemContext: "Pilih Teman Curhat & Diskusi",
  },
  {
    id: "prompting",
    name: "Formula Prompt Set",
    icon: "Code2",
    description: "Master Formula Prompt Set Pro untuk meracik segala kebutuhan kreasi multimedia: Gambar & Visual AI, Konten Kreator & Script Viral, Arsitektur Website & App, Voiceover & Suara, hingga Analisis Bisnis.",
    samplePrompt: "Racik master prompt Midjourney v6/Flux untuk visual photorealistic cinematic poster kopi artisan dengan pencahayaan golden hour dan komposisi rasio 16:9.",
    promptPlaceholder: "Tuliskan topik kreasi yang ingin diracik (gambar, script video, landing page, voiceover, atau formula universal pro)...",
    systemContext: "Master Prompt Generator",
  },
  {
    id: "product-studio",
    name: "Creator Lab Set",
    icon: "Pencil",
    description: "Platform visual kreatif terintegrasi Gemini Canvas untuk meracik visual 4K, foto produk, dan aset promosi komersial tingkat tinggi.",
    samplePrompt: "Buatkan asset promosi visual foto produk 4K dan visual komersial yang persuasif untuk produk saya.",
    promptPlaceholder: "Tuliskan konsep visual promosi produk yang diinginkan...",
    systemContext: "Visual Image Studio",
  },
  {
    id: "dashboard",
    name: "Task Set Hub",
    icon: "LayoutDashboard",
    description: "Pusat pengatur & eksekusi tugas sat-set terintegrasi ke Google Sheets, Google Calendar, Browser Reminder, Notion, dan Formula Prompt Set AI.",
    samplePrompt: "Tolong bantu saya buat jadwal prioritas mingguan untuk 3 projek ini: 1) Artikel blog 2) Desain konten sosmed 3) Belajar coding. Kelompokkan berdasarkan tingkat urgensi.",
    promptPlaceholder: "Tuliskan tugas atau projek yang menumpuk di sini untuk dijadwalkan secara sat-set & terstruktur...",
    systemContext: "Manajemen & Prioritas",
  },
  {
    id: "automation",
    name: "Otomasi Set",
    icon: "Zap",
    description: "Panduan praktis mengintegrasikan AI dengan tools gratis untuk memotong waktu kerja manual berulang kamu hingga 80% tanpa perlu bisa koding.",
    samplePrompt: "Berikan rancangan workflow otomatisasi gratis untuk mengirimkan ringkasan artikel berita harian dari RSS feed ke grup Telegram saya.",
    promptPlaceholder: "Tuliskan pekerjaan manual berulang yang ingin kamu jadwalkan otomatis...",
    systemContext: "Otomasi Bebas Koding",
  },
  {
    id: "bg-remover",
    name: "Magic Set",
    icon: "Contrast",
    description: "Background Remover. Hapus background gambar secara instan.",
    samplePrompt: "",
    promptPlaceholder: "",
    systemContext: "Image Processing",
  },
  {
    id: "ecommerce-set",
    name: "e-commerce set",
    icon: "ShoppingBag",
    description: "Akses Master E-Commerce Visual Architect di Gemini Canvas resmi untuk menghasilkan 6 aset visual produk standar profesional.",
    samplePrompt: "",
    promptPlaceholder: "",
    systemContext: "Master E-Commerce Visual Architect",
  },
  {
    id: "autonomous-agent",
    name: "Autopilot Agent Core",
    icon: "Cpu",
    description: "Sistem Agent Otonom yang berjalan 24/7 di background untuk membedah tren, menyempurnakan formula prompt, dan menjamin produktivitas Powerhouse Kreator Anda tetap puncak.",
    samplePrompt: "",
    promptPlaceholder: "",
    systemContext: "Evolutionary Agent",
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Rian Prasetya",
    role: "Freelance Content Creator",
    avatarUrl: "https://picsum.photos/seed/rian/100/100",
    quote: "Gila sih, template prompting-nya langsung kepakai buat riset konten sebulan penuh cuma dalam waktu 2 jam. Biasanya butuh 3 hari suntuk!",
    rating: 5,
  },
  {
    name: "R & R",
    role: "Pasangan Hubungan Asmara",
    avatarUrl: "https://picsum.photos/seed/hd/100/100",
    quote: "Pas lagi ganjel dan beda paham sama doi, fitur YourSatSet beneran ngebantu banget. Kayak sahabat yang mau dengerin tanpa nge-judge, bikin pikiran jernih, saling ngertiin tanpa ego, dan hubungan dengan doi jadi adem & hangat lagi! 💕✨",
    rating: 5,
  },
  {
    name: "Juneed",
    role: "Designer & Digital Marketing Agency Owner",
    avatarUrl: "https://picsum.photos/seed/juneed/100/100",
    quote: "Platform ini ngebantu workflow agency saya hemat cost puluhan juta. Nggak perlu langganan asisten mahal, platform SatSetify ini udah lebih dari cukup.",
    rating: 4,
  },
  {
    name: "Sarah Amanda",
    role: "Mahasiswa Tingkat Akhir",
    avatarUrl: "https://picsum.photos/seed/sarah/100/100",
    quote: "YourSatSet ngebantu banget pas pusing urai benang kusut ide skripsi. Tapi tetep ya, SatSetify ini cuma alat bantu pemikiran & penyusun struktur—kendali penuh dan keputusan analisis akhir tetep murni di tangan kita! 🎓✨",
    rating: 3,
  }
];
