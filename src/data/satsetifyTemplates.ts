export interface SatSetifySceneTemplate {
  frameNumber: number;
  timing: string;
  durationSec: number;
  title: string;
  shotType: string;
  cameraMovement: string;
  description: string;
  scriptLine: string;
  onScreenText: string;
  audioSFX: string;
  imagePromptKeyword: string;
}

export interface SatSetifyTemplate {
  id: string;
  name: string;
  badge: string;
  tagline: string;
  durationSec: number;
  defaultAspectRatio: "9:16" | "16:9" | "1:1";
  category: "TIKTOK_REELS" | "UGC_REVIEW" | "CINEMATIC_PAS" | "TRANSFORMATION" | "EDUCATIONAL" | "LUXURY_BRAND";
  description: string;
  formula: string[];
  scenes: SatSetifySceneTemplate[];
}

export const SATSETIFY_TEMPLATES: SatSetifyTemplate[] = [
  {
    id: "satsetify-viral-hook",
    name: "⚡ SatSetify Viral Hook (15s)",
    badge: "TikTok & Reels Favorit",
    tagline: "Format viral 15 detik dengan 3-second pattern interrupt dan CTA kuat.",
    durationSec: 15,
    defaultAspectRatio: "9:16",
    category: "TIKTOK_REELS",
    description: "Formula iklan pendek berkecepatan tinggi yang dirancang untuk menghentikan jempol penonton dalam 3 detik pertama dan mendorong checkout instan.",
    formula: ["Visual Hook 3s", "Problem Agitate 4s", "Solution Demo 5s", "Hard CTA 3s"],
    scenes: [
      {
        frameNumber: 1,
        timing: "00:00 - 00:03 (3s)",
        durationSec: 3,
        title: "Visual Hook & Pattern Interrupt",
        shotType: "Extreme Close-Up 85mm",
        cameraMovement: "Fast Push-In 50mm",
        description: "Talent menghentikan aktivitas mendadak, tatapan kaget / ekspresi terkejut melihat masalah relatable yang mengundang rasa penasaran audiens.",
        scriptLine: "Stop scrolling! Kalau kamu masih ngalamin masalah kayak gini tiap hari, dengerin baik-baik!",
        onScreenText: "JANGAN SCROLL DULU! 🚨",
        audioSFX: "Fast Whoosh Transition + Sub-bass Thump",
        imagePromptKeyword: "shocked relatable talent, extreme close up, intense eye contact, dramatic modern apartment background, 8k commercial photography"
      },
      {
        frameNumber: 2,
        timing: "00:03 - 00:07 (4s)",
        durationSec: 4,
        title: "Relatable Problem Agitation",
        shotType: "Medium Close-Up 50mm",
        cameraMovement: "Subtle handheld natural shake",
        description: "Visualisasi kerepotan audiens saat menggunakan cara atau produk lama yang lambat, ribet, dan sering gagal.",
        scriptLine: "Capek kan harus ngulang berkali-kali tapi hasilnya tetap bikin kesel dan buang-buang waktu?",
        onScreenText: "Bikin Capek & Boros Waktu! 😩",
        audioSFX: "Tense ticking clock + muffled frustration drone",
        imagePromptKeyword: "frustrated person struggling with messy everyday task, moody lighting, realistic cinematic 35mm"
      },
      {
        frameNumber: 3,
        timing: "00:07 - 00:12 (5s)",
        durationSec: 5,
        title: "Hero Solution & Live Demo",
        shotType: "Macro Product Reveal & Action",
        cameraMovement: "Slow orbital 360 with smooth glide",
        description: "Kemasan produk muncul elegan dengan pencahayaan studio 5600K dan rim light. Produk langsung diuji dan memberikan hasil instan memuaskan.",
        scriptLine: "Untung sekarang ketemu produk ini! Tinggal pakai sekali, hasilnya langsung kelihatan dalam hitungan menit.",
        onScreenText: "SOLUSI SAT-SET TERBAIK! ✨",
        audioSFX: "Heavenly shimmer chime + uplifting modern lo-fi pop beat",
        imagePromptKeyword: "premium product in action, studio lighting 5600K, sparkling clean, macro 85mm f/1.4, raytraced reflection"
      },
      {
        frameNumber: 4,
        timing: "00:12 - 00:15 (3s)",
        durationSec: 3,
        title: "Urgency Call to Action",
        shotType: "Hero Product Staging & Offer",
        cameraMovement: "Static crisp locked-off shot",
        description: "Tampilan kemasan produk lengkap dengan callout promo diskon terbatas dan jari talent menunjuk ke arah tombol keranjang kuning.",
        scriptLine: "Lagi ada promo potongan khusus hari ini! Klik keranjang kuning di bawah sebelum promonya hangus!",
        onScreenText: "KLIK KERANJANG KUNING SEKARANG! 🛒🔥",
        audioSFX: "Cash register 'ching' bell + energetic upbeat outro riser",
        imagePromptKeyword: "hero commercial packaging layout, bold sale discount badge, high contrast clean studio backdrop, 8k sharp"
      }
    ]
  },
  {
    id: "satsetify-ugc-unboxing",
    name: "📦 SatSetify UGC Unboxing Review (30s)",
    badge: "Affiliate & Shop Juara",
    tagline: "Format autentik unboxing, eksplorasi tekstur, hingga ulasan jujur berdaya pikat tinggi.",
    durationSec: 30,
    defaultAspectRatio: "9:16",
    category: "UGC_REVIEW",
    description: "Gaya User Generated Content (UGC) yang sangat natural, tidak terasa seperti iklan paksaan, dan membangun kredibilitas instan.",
    formula: ["Paket Datang 5s", "Unboxing 6s", "Tekstur & Detail 7s", "Live Testing 7s", "Verdict & CTA 5s"],
    scenes: [
      {
        frameNumber: 1,
        timing: "00:00 - 00:05 (5s)",
        durationSec: 5,
        title: "Paket Datang & Curiosity Hook",
        shotType: "Point of View (POV) 35mm",
        cameraMovement: "Quick camera pan to doorstep/desk",
        description: "POV tangan talent menerima atau membuka kotak paket pengiriman dengan stiker ekspedisi yang baru mendarat di meja.",
        scriptLine: "Akhirnya paket yang aku tunggu-tunggu semingguan ini datang juga! Katanya produk ini lagi rame banget dibahas.",
        onScreenText: "AKHIRNYA SAMPAI JUGA! 📦👀",
        audioSFX: "Doorbell chime + tape cutter ripping sound",
        imagePromptKeyword: "pov hands unboxing a delivery box on wooden desk, realistic natural room sunlight, cozy authentic UGC style"
      },
      {
        frameNumber: 2,
        timing: "00:05 - 00:11 (6s)",
        durationSec: 6,
        title: "Unboxing & First Impression",
        shotType: "Medium Close-Up 50mm",
        cameraMovement: "Smooth tilting down to box interior",
        description: "Talent membuka lapisan bubble wrap dan memperlihatkan kemasan asli produk yang mewah dan rapi. Ekspresi kagum tulus.",
        scriptLine: "Pas pertama kali pegang, packaging-nya berasa kokoh dan mewah banget, beda sama brand lain yang pernah kucoba.",
        onScreenText: "First Impression: 10/10! 💯",
        audioSFX: "Crisp bubble wrap pop + subtle acoustic background guitar",
        imagePromptKeyword: "unboxing product reveal, talent genuine smiling expression, clean packaging, warm soft room daylight"
      },
      {
        frameNumber: 3,
        timing: "00:11 - 00:18 (7s)",
        durationSec: 7,
        title: "Tekstur, Material & Detail Produk",
        shotType: "Macro 100mm Detail Shot",
        cameraMovement: "Slow rack focus from background to product",
        description: "Kamera menyorot jarak dekat tekstur, material, formula, atau komponen detail produk saat disentuh atau diaplikasikan.",
        scriptLine: "Lihat deh teksturnya, beneran seringan itu dan wanginya/kualitasnya soft banget, gak bikin lengket atau kasar sama sekali.",
        onScreenText: "Teksturnya Ringan & Nyaman Banget! ✨",
        audioSFX: "Sensory ASMR sound (soft click/pump/touch) + cheerful acoustic rhythm",
        imagePromptKeyword: "extreme macro shot of product texture, smooth consistency, studio lighting, depth of field, 8k crisp details"
      },
      {
        frameNumber: 4,
        timing: "00:18 - 00:25 (7s)",
        durationSec: 7,
        title: "Live Testing & Bukti Pemakaian",
        shotType: "Split-Screen / Before-After Action",
        cameraMovement: "Dynamic zoom-in to test results",
        description: "Talent mendemonstrasikan cara pemakaian langsung di depan kamera. Memperlihatkan hasil nyata dalam beberapa detik.",
        scriptLine: "Dan pas dites langsung... wah gila, hasilnya kelihatan instan! Pantesan aja banyak yang repurchased berkali-kali.",
        onScreenText: "HASILNYA NYATA BANGET! 🤯",
        audioSFX: "Magic sparkle synth + upbeat drum rhythm",
        imagePromptKeyword: "talent happily showing instant result of product, glowing confidence, natural lighting, high resolution"
      },
      {
        frameNumber: 5,
        timing: "00:25 - 00:30 (5s)",
        durationSec: 5,
        title: "Verdict & Diskon Eksklusif",
        shotType: "Hero Product Staging with Talent",
        cameraMovement: "Gentle push-in with logo end card",
        description: "Talent memegang produk sambil tersenyum puas, menampilkan kode kupon atau info gratis ongkir di pojok layar.",
        scriptLine: "Jujur ini worth it banget. Mumpung ada promo flash sale + gratis ongkir, langsung checkout di keranjang kuning ya!",
        onScreenText: "VOUCHER + FREE ONGKIR HARI INI! 🎁",
        audioSFX: "Cash register ring + cheerful outro fade",
        imagePromptKeyword: "happy talent holding product, commercial advertising photo, warm studio light, promotional callout"
      }
    ]
  },
  {
    id: "satsetify-pas-cinematic",
    name: "🔥 SatSetify Problem-Agitate-Solve (20s)",
    badge: "Meta & Ads Konversi",
    tagline: "Struktur psikologis iklan persuasif: Relatable Pain ➔ Agitasi Emosi ➔ Solusi Mutlak.",
    durationSec: 20,
    defaultAspectRatio: "9:16",
    category: "CINEMATIC_PAS",
    description: "Pendekatan narasi komersial berbobot psikologis tinggi yang mengeksploitasi titik sakit audiens lalu menyajikan produk sebagai penyelamat mutlak.",
    formula: ["Relatable Problem 4s", "Agitate Risk 5s", "SatSetify Solution 6s", "Final Irresistible Offer 5s"],
    scenes: [
      {
        frameNumber: 1,
        timing: "00:00 - 00:04 (4s)",
        durationSec: 4,
        title: "Relatable Pain Point",
        shotType: "Medium Shot 35mm",
        cameraMovement: "Slow dolly forward",
        description: "Talent menghadapi kendala sehari-hari dengan ekspresi lelah dan frustrasi di setting ruangan kerja atau rumah.",
        scriptLine: "Setiap hari harus berurusan sama masalah ini terus, bikin fokus berantakan dan energi habis percuma.",
        onScreenText: "Capek Hadapi Masalah Ini Terus? 😞",
        audioSFX: "Low ambient rumble + dull heartbeat tone",
        imagePromptKeyword: "exhausted professional sitting at modern desk, dramatic cinematic lighting, mood of struggle, realistic"
      },
      {
        frameNumber: 2,
        timing: "00:04 - 00:09 (5s)",
        durationSec: 5,
        title: "Emotional Agitation & Risk",
        shotType: "Close-Up 50mm High Contrast",
        cameraMovement: "Sudden rack focus and quick snap",
        description: "Visualisasi dampak buruk jika masalah dibiarkan: stres menumpuk, peluang hilang, atau kerugian materi.",
        scriptLine: "Kalau dibiarin, bukan cuma buang waktu, tapi juga bikin hasil kerjaanmu gak pernah maksimal.",
        onScreenText: "Jangan Sampai Bikin Rugi Lebih Besar! ⚠️",
        audioSFX: "Tense riser building suspense + bass frequency drop",
        imagePromptKeyword: "high contrast dramatic lighting on stressed expression, shadows and red-tint accent, cinematic movie look"
      },
      {
        frameNumber: 3,
        timing: "00:09 - 00:15 (6s)",
        durationSec: 6,
        title: "The SatSetify Breakthrough Solution",
        shotType: "Hero Product Cinematic Reveal 85mm",
        cameraMovement: "Low angle pedestal up with lighting sweep",
        description: "Cahaya studio 5600K menyinari produk secara dramatis. Masalah langsung terselesaikan dengan elegan dan rapi.",
        scriptLine: "Ubah semuanya dengan produk ini! Dirancang khusus agar semua urusanmu jadi serba sat-set, efisien, dan tuntas sempurna.",
        onScreenText: "SOLUSI TUNTAS & SAT-SET! ⚡",
        audioSFX: "Deep cinematic impact hit + triumphant brass & synth",
        imagePromptKeyword: "hero product bathed in golden studio rim light, dramatic beam of light, sleek modern pedestal, 8k octane render"
      },
      {
        frameNumber: 4,
        timing: "00:15 - 00:20 (5s)",
        durationSec: 5,
        title: "Final Conversion Offer",
        shotType: "Clean Product Staging & Action Prompt",
        cameraMovement: "Smooth orbital pan into locked logo",
        description: "Produk dipadukan dengan garansi uang kembali / penawaran bonus eksklusif bagi 100 pembeli tercepat.",
        scriptLine: "Waktunya beralih ke cara cerdas. Ambil penawaran spesialmu hari ini sebelum kuota diskon ditutup!",
        onScreenText: "AMBIL DISKON SPESIAL SEKARANG! 🎯",
        audioSFX: "Confident rhythmic electronic beat + callout chime",
        imagePromptKeyword: "product with premium warranty badge, modern commercial typography, clean gradient backdrop, ultra sharp"
      }
    ]
  },
  {
    id: "satsetify-before-after",
    name: "✨ SatSetify Before vs After (15s)",
    badge: "Visual Shock & Awe",
    tagline: "Perbandingan visual dramatis Sebelum vs Sesudah yang langsung membuktikan khasiat.",
    durationSec: 15,
    defaultAspectRatio: "9:16",
    category: "TRANSFORMATION",
    description: "Sangat efektif untuk produk kecantikan, perawatan, perapian barang, kebersihan, suplemen, atau produktivitas visual.",
    formula: ["The 'Before' 3s", "The Discovery 3s", "Mindblowing 'After' 6s", "Grab Yours CTA 3s"],
    scenes: [
      {
        frameNumber: 1,
        timing: "00:00 - 00:03 (3s)",
        durationSec: 3,
        title: "The Frustrating 'Before'",
        shotType: "Split screen or desaturated close-up",
        cameraMovement: "Quick camera zoom-in",
        description: "Tampilan visual kondisi 'Sebelum' yang kusam, berantakan, lambat, atau kurang menarik dengan grading warna agak dingin/desaturasi.",
        scriptLine: "Dulu sebelum nemu ini, kondisinya beneran separah ini dan bikin gak percaya diri.",
        onScreenText: "SEBELUM: BIKIN GAK PD! ❌",
        audioSFX: "Record scratch + sad trombone muted chord",
        imagePromptKeyword: "desaturated dull everyday scene showing imperfection, unorganized or problem state, candid photo"
      },
      {
        frameNumber: 2,
        timing: "00:03 - 00:06 (3s)",
        durationSec: 3,
        title: "The Discovery & Quick Action",
        shotType: "Macro Action Shot 85mm",
        cameraMovement: "Dynamic speed ramp into product",
        description: "Transisi kilat saat produk diaplikasikan atau digunakan pertama kali dengan sentuhan ringan.",
        scriptLine: "Sampai akhirnya aku cobain rutin produk ini cuma dalam beberapa hari...",
        onScreenText: "CUMA DENGAN 1 LANGKAH INI... 💡",
        audioSFX: "Fast whoosh sweep + rising shimmer",
        imagePromptKeyword: "close up hands holding innovative sleek product, golden morning sun flare, sharp focus 85mm"
      },
      {
        frameNumber: 3,
        timing: "00:06 - 00:12 (6s)",
        durationSec: 6,
        title: "Mindblowing 'After' Reveal",
        shotType: "Bright High-Key Commercial Glow",
        cameraMovement: "Slow motion glide with sparkling lighting",
        description: "Transformasi total! Visual 'Sesudah' yang berkilau, glowing, rapi, atau kinclong dengan pencahayaan hangat dan senyum bahagia.",
        scriptLine: "Dan hasilnya... BOOM! Beneran seberubah ini! Jauh lebih glowing, rapi, dan bikin semua orang nanya rahasianya!",
        onScreenText: "SESUDAH: GLOW UP MAKSIMAL! ✅✨",
        audioSFX: "Sparkling magical crescendo + upbeat dance pop music",
        imagePromptKeyword: "glowing radiant transformation result, flawless bright lighting, genuine beaming smile, vibrant magazine quality"
      },
      {
        frameNumber: 4,
        timing: "00:12 - 00:15 (3s)",
        durationSec: 3,
        title: "Grab Yours CTA",
        shotType: "Hero Packshot with Limited Batch Notice",
        cameraMovement: "Static lock-off with dynamic graphic pop",
        description: "Produk bersanding dengan stiker 'Best Seller 2026' dan ajakan klik keranjang sekarang juga.",
        scriptLine: "Mau hasil yang sama? Langsung amankan stokmu di keranjang kuning sekarang!",
        onScreenText: "COBAIN SEKARANG JUGA! 🛒",
        audioSFX: "Upbeat double kick + chime finish",
        imagePromptKeyword: "commercial product photo with best seller ribbon badge, vibrant clean luxury backdrop"
      }
    ]
  },
  {
    id: "satsetify-3hack-tips",
    name: "💡 SatSetify 3-Hack Secret Tips (25s)",
    badge: "Edukasi & Viral Share",
    tagline: "3 tips rahasia praktis bernilai tinggi yang memicu penonton untuk Save dan Share.",
    durationSec: 25,
    defaultAspectRatio: "9:16",
    category: "EDUCATIONAL",
    description: "Format konten bernilai edukatif tinggi (high value content) yang sangat disukai algoritma platform karena tingginya tingkat penyimpanan (save) dan bagikan (share).",
    formula: ["Stop Scrolling Hook 3s", "Rahasia #1 6s", "Rahasia #2 6s", "Rahasia #3 (Game Changer) 6s", "Save & Share CTA 4s"],
    scenes: [
      {
        frameNumber: 1,
        timing: "00:00 - 00:03 (3s)",
        durationSec: 3,
        title: "Stop Scrolling Hook",
        shotType: "Medium Close-Up 50mm",
        cameraMovement: "Fast push-in with text pop",
        description: "Talent menatap kamera dengan gestur 'rahasia' (jari di bibir atau menunjuk kamera) di studio aesthetic.",
        scriptLine: "Save video ini! Ini dia 3 rahasia yang jarang orang tahu biar urusanmu 10x lebih sat-set!",
        onScreenText: "SAVE DULU! 3 RAHASIA SAT-SET 🤫",
        audioSFX: "Notification ding + punchy fast beat",
        imagePromptKeyword: "engaging creator gesturing to camera, modern creator studio background, neon rim lights, sharp 4k"
      },
      {
        frameNumber: 2,
        timing: "00:03 - 00:09 (6s)",
        durationSec: 6,
        title: "Rahasia #1: Fondasi Dasar",
        shotType: "Over-the-shoulder action shot",
        cameraMovement: "Smooth pan across workspace",
        description: "Peragaan tip pertama: hindari kesalahan umum nomor satu yang sering dilakukan pemula.",
        scriptLine: "Pertama, jangan pernah lakukan cara lama ini karena cuma buang waktu dan bikin hasil berantakan.",
        onScreenText: "TIPS #1: HINDARI KESALAHAN INI ❌",
        audioSFX: "Pop sound effect + rhythmic electronic melody",
        imagePromptKeyword: "hands demonstrating practical workflow tip, clean minimalist table, natural warm light"
      },
      {
        frameNumber: 3,
        timing: "00:09 - 00:15 (6s)",
        durationSec: 6,
        title: "Rahasia #2: Trik Efisiensi",
        shotType: "Macro demonstration 85mm",
        cameraMovement: "Fast pan & quick zoom",
        description: "Peragaan tip kedua: shortcut praktis yang memangkas waktu kerja menjadi setengahnya.",
        scriptLine: "Kedua, pakai teknik simpel ini biar prosesnya otomatis jalan 2 kali lebih cepat.",
        onScreenText: "TIPS #2: PANGKAS WAKTU 50%! ⏱️",
        audioSFX: "Speed whoosh + uplifting synth arp",
        imagePromptKeyword: "macro shot showing efficient smart tool usage, sharp detail, modern product design"
      },
      {
        frameNumber: 4,
        timing: "00:15 - 00:21 (6s)",
        durationSec: 6,
        title: "Rahasia #3: The Ultimate Game Changer",
        shotType: "Hero Product Staging in Action",
        cameraMovement: "Dynamic 360 rotation around product",
        description: "Tip ketiga: gunakan produk andalan sebagai katalisator utama untuk hasil sempurna tanpa pusing.",
        scriptLine: "Dan yang paling penting yang ketiga: serahkan ke produk ini. Semua langsung beres otomatis tanpa ribet!",
        onScreenText: "TIPS #3: KUNCINYA ADA DI SINI! 🔑",
        audioSFX: "Triumphant impact sound + energetic bassline",
        imagePromptKeyword: "hero product illuminated by studio light, premium clean backdrop, ultra sharp focus"
      },
      {
        frameNumber: 5,
        timing: "00:21 - 00:25 (4s)",
        durationSec: 4,
        title: "Save & Share CTA",
        shotType: "Talent with Product on screen",
        cameraMovement: "Static lock-off with save icon animation",
        description: "Talent tersenyum ramah sambil menunjuk tombol save / bookmark dan link keranjang di bawah.",
        scriptLine: "Follow akun ini buat tips sat-set lainnya, dan cek produknya sekarang di keranjang kuning ya!",
        onScreenText: "SAVE & CEK KERANJANG SEKARANG! 📌🛒",
        audioSFX: "Bookmark click sound + upbeat cheerful outro",
        imagePromptKeyword: "happy content creator holding product, studio background with soft bokeh lights, commercial finish"
      }
    ]
  },
  {
    id: "satsetify-luxury-commercial",
    name: "💎 SatSetify Luxury Brand Commercial (30s)",
    badge: "TVC & YouTube 16:9 / 9:16",
    tagline: "Sinematik kelas atas ala iklan parfum/fashion global dengan lighting dramatis.",
    durationSec: 30,
    defaultAspectRatio: "16:9",
    category: "LUXURY_BRAND",
    description: "Estetika sinematik premium berstandar agensi global dengan pergerakan kamera halus, kedalaman bidang tajam, dan color grading DaVinci Resolve.",
    formula: ["Atmospheric Intro 6s", "Silhouette Reveal 6s", "Macro Craftsmanship 7s", "Lifestyle Glamour 6s", "Signature Logo 5s"],
    scenes: [
      {
        frameNumber: 1,
        timing: "00:00 - 00:06 (6s)",
        durationSec: 6,
        title: "Atmospheric Cinematic Establishing",
        shotType: "Wide Cinematic Establishing Shot 24mm",
        cameraMovement: "Slow cinematic drone descent or dolly",
        description: "Lansekap arsitektur modern minimalis atau studio gelap dengan partikel debu emas melayang di udara di bawah sorotan lampu lembut.",
        scriptLine: "Di dunia yang serba bising, kesempurnaan sejati hadir dalam keheningan yang penuh makna.",
        onScreenText: "THE ART OF PERFECTION",
        audioSFX: "Deep atmospheric sub-bass drone + gentle ambient wind chime",
        imagePromptKeyword: "minimalist luxury modern architecture, volumetric lighting beam, gold dust particles, cinematic 8k wide shot"
      },
      {
        frameNumber: 2,
        timing: "00:06 - 00:12 (6s)",
        durationSec: 6,
        title: "Silhouette & Dramatic Light Reveal",
        shotType: "Low-Angle Medium Shot 50mm",
        cameraMovement: "Slow 60fps tracking shot around pedestal",
        description: "Siluet produk perlahan tersorot lampu rim light keemasan 5600K di atas podium marmer hitam berefleksi tajam.",
        scriptLine: "Diciptakan bukan sekadar untuk memenuhi kebutuhan, melainkan untuk menegaskan standar tertinggi Anda.",
        onScreenText: "DEFINING ELEGANCE",
        audioSFX: "Subtle cello resonance + soft piano chord",
        imagePromptKeyword: "silhouette of luxury product on black marble pedestal, golden rim lighting, reflections, high fashion cinematic"
      },
      {
        frameNumber: 3,
        timing: "00:12 - 00:19 (7s)",
        durationSec: 7,
        title: "Macro Craftsmanship & Precision",
        shotType: "Extreme Macro 100mm f/2.8",
        cameraMovement: "Ultra-smooth motorized slider push-in",
        description: "Kamera menyorot material premium, ukiran logo detail, tekstur permukaan eksklusif, dan keaslian buatan tangan berkualitas tinggi.",
        scriptLine: "Setiap detail dirancang dengan presisi tanpa kompromi, menghadirkan kemewahan yang tak lekang oleh waktu.",
        onScreenText: "CRAFTED WITHOUT COMPROMISE",
        audioSFX: "Crisp delicate mechanical click or liquid droplet + orchestral swell",
        imagePromptKeyword: "extreme macro of luxury product textures, fine metallic engraving, pristine glass reflection, Hasselblad detail"
      },
      {
        frameNumber: 4,
        timing: "00:19 - 00:25 (6s)",
        durationSec: 6,
        title: "Lifestyle Glamour in Motion",
        shotType: "Medium Glamour Shot 85mm f/1.4",
        cameraMovement: "Graceful handheld glide with bokeh background",
        description: "Model elegan menggunakan produk dalam suasana gaya hidup metropolitan kelas atas dengan pencahayaan golden hour senja.",
        scriptLine: "Sebuah perwujudan prestise dan rasa percaya diri dalam setiap langkah kehidupan Anda.",
        onScreenText: "ELEVATE YOUR PRESENCE",
        audioSFX: "Full symphonic swell with emotional string melody",
        imagePromptKeyword: "high fashion model in luxury evening wear interacting with product, golden hour sunset reflections, shallow depth of field"
      },
      {
        frameNumber: 5,
        timing: "00:25 - 00:30 (5s)",
        durationSec: 5,
        title: "Iconic Signature & Call to Action",
        shotType: "Clean Hero Packshot with Signature Slate",
        cameraMovement: "Slow breathing zoom-out to centered lock-off",
        description: "Kemasan produk berdiri anggun di tengah layar dengan tipografi nama brand yang elegan dan tautan butik resmi.",
        scriptLine: "Miliki sekarang juga. Rasakan kemewahan tak tertandingi di butik resmi dan website kami.",
        onScreenText: "DISCOVER THE COLLECTION • SATSETIFY EXCLUSIVE",
        audioSFX: "Sustained warm piano note + delicate fade out",
        imagePromptKeyword: "iconic luxury product staging, centered composition, softbox studio lighting, minimal editorial typography"
      }
    ]
  }
];
