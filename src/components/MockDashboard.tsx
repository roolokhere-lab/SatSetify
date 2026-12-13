import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { collection, doc, setDoc, onSnapshot, query, limit } from "firebase/firestore";
import { 
  LayoutDashboard, 
  FileCode, 
  Zap, 
  MessageSquareText, 
  Heart,
  Sparkles, 
  Check, 
  Clock, 
  ArrowUpRight,
  ShieldCheck,
  ChevronRight,
  Play,
  FileSpreadsheet
} from "lucide-react";
import GoogleWorkspaceIntegration from "./GoogleWorkspaceIntegration";
import { useLanguage } from "../context/LanguageContext";

export default function MockDashboard() {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"tasks" | "prompts" | "automations" | "workspace">("prompts");
  const [firestoreError, setFirestoreError] = useState<string | null>(null);
  const [tasks, setTasks] = useState([
    { id: "1", title: "Buat outline konten Instagram Reels", category: "Marketing", priority: "High", done: false, createdAt: new Date().toISOString() },
    { id: "2", title: "Riset market fit kompetitor lokal", category: "Business", priority: "Medium", done: true, createdAt: new Date().toISOString() },
    { id: "3", title: "Rancang prompt automasi email client", category: "Prompting", priority: "High", done: false, createdAt: new Date().toISOString() },
    { id: "4", title: "Bikin template balasan chat pelanggan gercep", category: "Ops", priority: "Low", done: false, createdAt: new Date().toISOString() },
  ]);

  useEffect(() => {
    if (!user) {
      setTasks(prev => {
        const defaultsEn = [
          "Create Instagram Reels content outline",
          "Research local competitor market fit",
          "Design client email automation prompt",
          "Create quick customer chat reply templates"
        ];
        const defaultsId = [
          "Buat outline konten Instagram Reels",
          "Riset market fit kompetitor lokal",
          "Rancang prompt automasi email client",
          "Bikin template balasan chat pelanggan gercep"
        ];
        return prev.map((tk, i) => {
          const isDefault = defaultsId.includes(tk.title) || defaultsEn.includes(tk.title);
          if (!isDefault) return tk;
          return { ...tk, title: lang === "en" ? defaultsEn[i] : defaultsId[i] };
        });
      });
    }
  }, [lang, user]);

  useEffect(() => {
    if (!user) {
      setFirestoreError(null);
      return;
    }
    const tasksRef = query(collection(db, "users", user.uid, "tasks"), limit(50));
    const unsubscribe = onSnapshot(
      tasksRef,
      (snapshot) => {
        setFirestoreError(null);
        if (!snapshot.empty) {
          const loadedTasks = snapshot.docs.map((docSnap) => {
            const data = docSnap.data();
            return {
              id: data.id || docSnap.id,
              title: data.title,
              category: data.category,
              priority: data.priority,
              done: data.done,
              createdAt: data.createdAt || new Date().toISOString(),
            };
          });
          setTasks(loadedTasks);
        } else {
          // Initialize default tasks in Firestore if empty
          const initialTasks = [
            { id: "1", title: "Buat outline konten Instagram Reels", category: "Marketing", priority: "High", done: false, createdAt: new Date().toISOString() },
            { id: "2", title: "Riset market fit kompetitor lokal", category: "Business", priority: "Medium", done: true, createdAt: new Date().toISOString() },
            { id: "3", title: "Rancang prompt automasi email client", category: "Prompting", priority: "High", done: false, createdAt: new Date().toISOString() },
            { id: "4", title: "Bikin template balasan chat pelanggan gercep", category: "Ops", priority: "Low", done: false, createdAt: new Date().toISOString() },
          ];
          initialTasks.forEach(async (tk) => {
            try {
              await setDoc(doc(db, "users", user.uid, "tasks", tk.id), { ...tk, userId: user.uid });
            } catch (e) {
              try {
                handleFirestoreError(e, OperationType.WRITE, `users/${user.uid}/tasks/${tk.id}`);
              } catch {
                setFirestoreError(t("Gagal menyinkronkan tugas awal ke cloud. Mode lokal tetap aktif.", "Failed syncing initial tasks to cloud. Local mode remains active."));
              }
            }
          });
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, `users/${user.uid}/tasks`);
        } catch {
          setFirestoreError(t("Sinkronisasi cloud tertunda. Perubahan tetap berjalan di sesi lokal.", "Cloud sync paused. Changes still work in local session."));
        }
      }
    );

    return () => unsubscribe();
  }, [user]);

  const [promptSelection, setPromptSelection] = useState<number>(0);
  const promptScenarios = [
    {
      title: t("💕 Hubungan Asmara & Personal", "💕 Love & Personal Life"),
      prompt: t(
        "Aku lagi merasa ganjel dan beda paham sama doi... Boleh bantu aku menata pikiran biar lebih jernih, tulus, dan dingin kepala?",
        "I'm feeling a bit uneasy after a misunderstanding with my partner... Could you help me sort out my thoughts with clarity, sincerity, and a cool head?"
      ),
      response: lang === "en"
        ? `YOURSATSET:

🌸 Quote YourSatSet:
"The warmest communication comes from a calm mind and an open heart, not from trying to win an argument."

📌 What's Going On: Hey there! You're feeling uneasy over a difference of opinion with your partner and want a calm, clear, and sincere perspective.

❓ Quick Question:
1. What is the main point weighing on your heart right now?
2. Did yesterday's conversation happen when both of you were already exhausted?

💡 Options for You:
- Option A: Ask for a Short Cool-Down Pause (1–2 Hours)
- Option B: Open a Chat with a "Us vs. the Problem" Mindset (Not You vs. Me)

⚖️ Pros & Cons:
- Option A: Prevents heated words, just send a warm heads-up so your partner doesn't feel ignored.
- Option B: Builds empathy & lowers ego, though it takes courage to start gently.

💎 Plus Value: Communication led with a cool head always opens the door to harmony.

🚀 Let's Take Action:
1. Take a deep breath and settle your thoughts.
2. Send a warm bridge message: "Hey, let's have a relaxed chat once we both have a quiet moment."
3. Share how you feel without blaming one another.

📄 Real Example:
"Hey, I felt a bit uneasy earlier. I care about us and want us to understand each other. When you're free later, want to talk it through together?"

⚠️ Keep in Mind!: Focus on solving it together, not winning the debate.`
        : `YOURSATSET:

🌸 Quote YourSatSet:
"Komunikasi yang paling hangat lahir dari pikiran yang adem dan hati yang lapang, bukan dari keinginan memenangkan perdebatan."

📌 Gimana Ceritanya: Halo Kak! Kamu lagi merasa kurang nyaman dan ada perbedaan pandangan sama doi, dan ingin mencari sudut pandang yang dingin, jernih, serta tulus.

❓ Nanya Dikit Ya:
1. Apa poin utama yang bikin hatimu ganjel saat ini?
2. Apakah momen ngobrol kemarin dilakukan saat kondisi sama-sama capek?

💡 Opsi Buat Kamu:
- Opsi A: Minta Waktu Jeda Saling Mendinginkan Kepala (Cooldown 1-2 Jam)
- Opsi B: Ajak Obrol dengan Mindset "Kita vs Masalah" (Bukan Kamu vs Aku)

⚖️ Plus Minus-nya:
- Opsi A: Mencegah emosi meluap, tapi pastikan beri kabar hangat agar doi tidak merasa diabaikan.
- Opsi B: Membuka ruang empati & menurunkan ego, butuh keberanian memulai dengan nada lembut.

💎 Nilai Plus-nya: Komunikasi yang diawali dengan kepala adem selalu menghasilkan jalan keluar yang harmonis.

🚀 Gaskeun Aksinya:
1. Tarik napas dalam-dalam dan tenangkan pikiran.
2. Kirim pesan singkat penyambung kehangatan: "Halo, yuk nanti pas udah selengang kita ngobrol santai yaa."
3. Sampaikan perasaanmu tanpa menyalahkan satu sama lain.

📄 Contoh Nyatanya:
"Halo, tadi aku sempet ngerasa ganjel. Tapi aku sayang sama kamu dan mau kita saling ngertiin. Pas senggang nanti, obrolin bareng yuk?"

⚠️ Inget Ya!: Fokus pada pemecahan masalah bersama, bukan memenangkan perdebatan.`
    },
    {
      title: t("💼 Curhat Kerja & Task Sat-Set", "💼 Work Vent & Sat-Set Tasks"),
      prompt: t(
        "Pekerjaan kantor numpuk dan sering keteteran deadline, tolong bantu susun urutan prioritas & aksinya kak...",
        "Work keeps piling up and I'm falling behind on deadlines—could you help me structure my priorities & action steps?"
      ),
      response: lang === "en"
        ? `YOURSATSET:

💡 Quote YourSatSet:
"True productivity isn't doing everything at once—it's choosing with clarity what drives the biggest impact."

📌 What's Going On: Hey there! You're feeling overwhelmed by stacked office tasks and worried about missing key deadlines.

❓ Quick Question:
1. Is the workload too heavy or are priority flows still unclear?
2. Which single task eats up most of your day?

💡 Options for You:
- Option A: Eisenhower Matrix (Urgent vs Important)
- Option B: Time-Blocking (25-minute deep focus sprints)

⚖️ Pros & Cons:
- Option A: Cuts mental clutter fast, requires firm triage.
- Option B: Doubles output speed, requires silencing phone notifications.

💎 Plus Value: Combining A & B gives you full control of your schedule without burnout.

🚀 Let's Take Action:
1. Write down 3 Must-Do Top Tasks for Today.
2. Reserve 2 distraction-free morning hours for deep work.
3. Delegate or defer low-impact tasks.

📄 Real Example:
Update message to manager:
"Hi! Here is my priority order today: 1) Main Report, 2) Client Presentation Draft. I will tackle the poster revisions first thing tomorrow morning for top quality. Thanks!"

⚠️ Keep in Mind!: Consistency and open communication with your team make this stick.`
        : `YOURSATSET:

💡 Quote YourSatSet:
"Produktivitas sejati bukan tentang mengerjakan banyak hal sekaligus, melainkan seberapa jernih kamu memilih hal yang paling berdampak."

📌 Gimana Ceritanya: Halo Kak! Kamu merasa overwhelmed dengan tumpukan tugas kantor & khawatir terlewat deadline penting.

❓ Nanya Dikit Ya:
1. Apakah beban kerja terlalu banyak atau alur prioritas belum jelas?
2. Tugas mana yang paling menyita waktu harianmu?

💡 Opsi Buat Kamu:
- Opsi A: Matriks Eisenhower (Urgent vs Important)
- Opsi B: Time-Blocking (Fokus 25 menit per sesi kerja)

⚖️ Plus Minus-nya:
- Opsi A: Memangkas beban mental, tapi butuh ketegasan memilah tugas.
- Opsi B: Produktivitas naik 2x lipat, tapi butuh disiplin matikan notifikasi HP.

💎 Nilai Plus-nya: Kombinasi A & B memberikan kontrol penuh atas waktu kerja tanpa stres.

🚀 Gaskeun Aksinya:
1. Tulis 3 tugas Wajib Kelar Hari Ini (Must-Do Top 3).
2. Alokasikan 2 jam fokus tanpa gangguan di pagi hari.
3. Delegasikan atau tunda tugas kategori rendah.

📄 Contoh Nyatanya:
Template Komunikasi ke Atasan:
"Halo Pak/Bu, urutan prioritas saya hari ini: 1) Laporan Utama, 2) Draft Presentasi. Untuk revisi poster akan saya kerjakan besok pagi agar hasil maksimal. Terima kasih!"

⚠️ Inget Ya!: Metode ini butuh konsistensi harian & komunikasi terbuka dengan tim.`
    },
    {
      title: t("🚀 Automasi & Ide Kreatif", "🚀 Automation & Creative Ideas"),
      prompt: t(
        "Bantu racik strategi promosi karya/produk & automasi alur promosi dengan cara kasual & hemat waktu...",
        "Help me craft a product promo strategy & automated workflow that feels casual and saves time..."
      ),
      response: lang === "en"
        ? `YOURSATSET:

🚀 Quote YourSatSet:
"Creativity thrives when repetitive chores are automated, leaving your mind free to build great work."

📌 What's Going On: Hey there! You want to promote your product or creative work in a friendly, relatable, and automated way without burning your daily hours.

❓ Quick Question:
1. What is the standout strength of the product or work you're sharing?
2. Which channel do your buyers check most (Instagram, TikTok, WhatsApp)?

💡 Options for You:
- Option A: Behind-the-Scenes Storytelling (The Craft Process)
- Option B: Automated Promo Workflow via Email / Google Sheets

⚖️ Pros & Cons:
- Option A: Builds deep organic trust & emotional connection.
- Option B: Saves up to 80% of daily repetitive outreach work.

💎 Plus Value: Honest storytelling paired with smart automation keeps growth effortless.

🚀 Let's Take Action:
1. Share a 15-second clip showing the craft behind your product.
2. Connect lead rows in Google Sheets to your automated dispatch flow.
3. Add a warm, no-pressure invite to try it out.

📄 Real Example:
"Not just selling a product—here's the real story behind every detail we crafted. Curious to try it? We set aside a special treat for you this week!"

⚠️ Keep in Mind!: Always prioritize quality, authenticity, and an effortless buyer journey.`
        : `YOURSATSET:

🚀 Quote YourSatSet:
"Kreativitas berkembang saat tugas rutin diotomasi, menyisa ruang bagi pikiranmu untuk melahirkan karya-karya besar."

📌 Gimana Ceritanya: Halo Kak! Kamu ingin mempromosikan karya/produkmu dengan cara yang ramah, relatable, dan terotomasi tanpa menyita banyak waktu harian.

❓ Nanya Dikit Ya:
1. Apa keunikan utama produk atau karya yang ingin kamu tunjukkan?
2. Platform mana yang paling sering diakses calon peminatmu (Instagram, TikTok, WhatsApp)?

💡 Opsi Buat Kamu:
- Opsi A: Storytelling Story Behind the Scenes (Proses Pembuatan)
- Opsi B: Automasi Workflow Kirim Promo via Email/Google Sheets

⚖️ Plus Minus-nya:
- Opsi A: Membangun trust organik tinggi & kedekatan emosional.
- Opsi B: Menghemat waktu hingga 80% pengerjaan rutin harian.

💎 Nilai Plus-nya: Cerita jujur yang dipadu automasi pintar bikin bisnis jalan efisien.

🚀 Gaskeun Aksinya:
1. Bagikan video singkat 15 detik tentang cerita di balik produkmu.
2. Hubungkan data peminat di Google Sheets dengan bot pemroses otomatis.
3. Sertakan ajakan santai untuk mencoba produk.

📄 Contoh Nyatanya:
"Bukan cuma sekadar jualan, tapi ini cerita tentang proses panjang di balik setiap detailnya. Penasaran mau coba? Ada penawaran khusus minggu ini buat kamu!"

⚠️ Inget Ya!: Selalu utamakan kualitas, keaslian cerita, dan kemudahan bagi pembeli.`
    }
  ];

  const [isTyping, setIsTyping] = useState(false);
  const [typedResponse, setTypedResponse] = useState("");

  useEffect(() => {
    setIsTyping(true);
    setTypedResponse("");
    let i = 0;
    const text = promptScenarios[promptSelection].response;
    const interval = setInterval(() => {
      if (i < text.length) {
        setTypedResponse((prev) => prev + text.charAt(i));
        i++;
      } else {
        setIsTyping(false);
        clearInterval(interval);
      }
    }, 5);
    return () => clearInterval(interval);
  }, [promptSelection, lang]);

  const toggleTask = async (id: string | number) => {
    const stringId = String(id);
    const targetTask = tasks.find(t => String(t.id) === stringId);
    if (!targetTask) return;
    const updatedDone = !targetTask.done;

    setTasks(tasks.map(t => String(t.id) === stringId ? { ...t, done: updatedDone } : t));

    if (user) {
      try {
        await setDoc(doc(db, "users", user.uid, "tasks", stringId), {
          id: stringId.slice(0, 128),
          userId: user.uid,
          title: targetTask.title.slice(0, 256),
          category: targetTask.category.slice(0, 64),
          priority: targetTask.priority,
          done: updatedDone,
          createdAt: (targetTask.createdAt || new Date().toISOString()).slice(0, 64)
        });
      } catch (e) {
        try {
          handleFirestoreError(e, OperationType.UPDATE, `users/${user.uid}/tasks/${stringId}`);
        } catch {
          setFirestoreError(t("Gagal menyimpan pembaruan tugas ke cloud.", "Failed saving task update to cloud."));
        }
      }
    }
  };

  return (
    <div id="mockup-os-dashboard" className="w-full max-w-5xl mx-auto rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl shadow-2xl overflow-hidden text-left font-sans">
      {/* OS Titlebar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-950/80 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500/80 block"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500/80 block"></span>
            <span className="w-3 h-3 rounded-full bg-green-500/80 block"></span>
          </div>
          <span className="text-xs text-slate-400 font-mono ml-2 font-medium">SatSetify Platform // Interactive Workspace & Demo</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-mono border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            {t("SYSTEM ONLINE (Sekali Beli • Akses Permanen)", "SYSTEM ONLINE (One-Time • Lifetime Access)")}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 min-h-[420px]">
        {/* Sidebar */}
        <div className="p-4 bg-slate-950/40 border-r border-slate-800/80 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 px-2 py-1">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              <span className="font-display font-bold tracking-tight text-slate-100">SatSetify</span>
            </div>
            
            <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              <button 
                onClick={() => setActiveTab("prompts")}
                className={`flex items-center gap-2 sm:gap-3 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all min-h-[38px] ${
                  activeTab === "prompts" 
                    ? "bg-slate-800 text-slate-100 border-l-2 md:border-l-2 border-pink-400" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <Heart className="w-4 h-4 text-pink-400 shrink-0 fill-pink-400/30" />
                <span>YourSatSet</span>
              </button>

              <button 
                onClick={() => setActiveTab("tasks")}
                className={`flex items-center gap-2 sm:gap-3 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all min-h-[38px] ${
                  activeTab === "tasks" 
                    ? "bg-slate-800 text-slate-100 border-l-2 md:border-l-2 border-emerald-400" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Task Set Hub</span>
              </button>
              
              <button 
                onClick={() => setActiveTab("automations")}
                className={`flex items-center gap-2 sm:gap-3 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all min-h-[38px] ${
                  activeTab === "automations" 
                    ? "bg-slate-800 text-slate-100 border-l-2 md:border-l-2 border-emerald-400" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{t("Workflow Otomasi", "Automation Workflow")}</span>
              </button>

              <button 
                onClick={() => setActiveTab("workspace")}
                className={`flex items-center gap-2 sm:gap-3 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all min-h-[38px] ${
                  activeTab === "workspace" 
                    ? "bg-slate-800 text-slate-100 border-l-2 md:border-l-2 border-emerald-400" 
                    : "text-slate-400 hover:text-slate-200 hover:bg-slate-900"
                }`}
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Google Sheets & Gmail</span>
              </button>
            </nav>
          </div>

          {/* Savings Calculator Widget */}
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-bold tracking-wide uppercase">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t("Akses Permanen", "Lifetime Access")}</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-tight">{t("Sekali bayar, tanpa biaya langganan bulanan. Bebas perpanjangan!", "Pay once, zero monthly subscription fees. No renewals!")}</p>
            <div className="pt-1.5 text-xs font-mono font-bold text-emerald-300">{t("Hemat Rp 6.2Jt/Tahun", "Save Rp 6.2M/Year")}</div>
          </div>
        </div>

        {/* Workspace Display */}
        <div className="md:col-span-3 p-6 flex flex-col justify-between">
          <div>
            {/* Tab: Tasks */}
            {activeTab === "tasks" && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <div>
                    <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                      <LayoutDashboard className="w-4 h-4 text-emerald-400" />
                      {t("Sistem Manajemen Tugas (Notion Integration)", "Task Management System (Notion Integration)")}
                    </h4>
                    <p className="text-xs text-slate-400">{t("Atur semua tugas harian dengan prioritas otomatis.", "Organize all daily tasks with automatic priorities.")}</p>
                  </div>
                  <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-300 font-mono">
                    {t("Selesai:", "Done:")} {tasks.filter(t => t.done).length}/{tasks.length}
                  </span>
                </div>

                {firestoreError && (
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[11px] flex items-center justify-between gap-2">
                    <span>{firestoreError}</span>
                    <button
                      type="button"
                      onClick={() => setFirestoreError(null)}
                      className="text-amber-200 hover:text-white underline text-[10px] shrink-0 cursor-pointer"
                    >
                      {t("Tutup", "Dismiss")}
                    </button>
                  </div>
                )}

                <div className="space-y-2">
                  {tasks.map((task) => (
                    <div 
                      key={task.id}
                      onClick={() => toggleTask(task.id)}
                      className={`flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer ${
                        task.done 
                          ? "bg-slate-950/40 border-slate-900/60 text-slate-500 line-through" 
                          : "bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-200"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                          task.done 
                            ? "bg-emerald-500/20 border-emerald-500 text-emerald-400" 
                            : "border-slate-700"
                        }`}>
                          {task.done && <Check className="w-3 h-3" />}
                        </div>
                        <span className="text-xs">{task.title}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-400 border border-slate-700/50">
                          {task.category}
                        </span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${
                          task.priority === "High" 
                            ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                            : task.priority === "Medium"
                            ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                            : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                        }`}>
                          {task.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Prompts */}
            {activeTab === "prompts" && (
              <div className="space-y-4 animate-fade-in">
                <div className="pb-2 border-b border-slate-800">
                  <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    {t("Contoh Quote & Respon YourSatSet", "YourSatSet Quote & Response Preview")}
                  </h4>
                  <p className="text-xs text-slate-400">{t("Pilih skenario diskusi di bawah untuk melihat contoh quote inspiratif, cara pikir jernih, dan langkah aksi nyata dari YourSatSet.", "Select a discussion scenario below to see inspiring quotes, clear thinking, and real action steps from YourSatSet.")}</p>
                </div>

                {/* Scenario Selector */}
                <div className="grid grid-cols-3 gap-2">
                  {promptScenarios.map((scen, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPromptSelection(idx)}
                      className={`p-2 rounded text-left text-[11px] font-medium border transition-all ${
                        promptSelection === idx 
                          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300" 
                          : "bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-400"
                      }`}
                    >
                      {scen.title}
                    </button>
                  ))}
                </div>

                {/* Prompt & Output Frame */}
                <div className="space-y-2">
                  <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                    <div className="text-[10px] text-slate-500 font-mono mb-1">PROMPT SELECTION:</div>
                    <p className="text-xs text-slate-300 font-mono">"{promptScenarios[promptSelection].prompt}"</p>
                  </div>
                  
                  <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800/80 min-h-[120px] relative">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                        <span className={`w-1.5 h-1.5 rounded-full bg-emerald-400 ${isTyping ? 'animate-ping' : ''}`}></span>
                        OUTPUT RESPONSE
                      </span>
                      {isTyping && <Clock className="w-3.5 h-3.5 text-slate-500 animate-spin" />}
                    </div>
                    <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed">
                      {typedResponse}
                      {isTyping && <span className="inline-block w-1.5 h-3.5 bg-emerald-400 ml-0.5 animate-pulse"></span>}
                    </pre>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Automations */}
            {activeTab === "automations" && (
              <div className="space-y-4 animate-fade-in">
                <div className="pb-2 border-b border-slate-800">
                  <h4 className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-emerald-400" />
                    {t("Workflow Otomasi Kerja", "Work Automation Workflow")}
                  </h4>
                  <p className="text-xs text-slate-400">{t("Visualisasi diagram memotong proses manual harian tanpa coding.", "Visual diagram eliminating daily manual work without coding.")}</p>
                </div>

                <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-xl space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 font-mono text-[11px] text-center">
                    <div className="p-2.5 rounded bg-slate-900 border border-slate-800 text-slate-300 w-full sm:w-auto">
                      {t("Input Data Harian", "Daily Data Input")}
                    </div>
                    <ChevronRight className="w-4 h-4 text-emerald-500 hidden sm:block rotate-90 sm:rotate-0" />
                    <div className="p-2.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 w-full sm:w-auto flex items-center justify-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      SatSetify AI filter
                    </div>
                    <ChevronRight className="w-4 h-4 text-emerald-500 hidden sm:block rotate-90 sm:rotate-0" />
                    <div className="p-2.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300 w-full sm:w-auto">
                      Auto-Publish / Email
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 bg-slate-900/60 p-3 rounded-lg border border-slate-800 leading-relaxed">
                    {lang === "en" ? (
                      <><strong>Real Case Study:</strong> This flow cuts a SatSetify client's weekly newsletter prep from <strong>4 hours</strong> down to <strong>5 minutes</strong>. Data is pulled from Google Sheets, processed by the SatSetify AI platform, and automatically sent to thousands of subscribers.</>
                    ) : (
                      <><strong>Real Case Study:</strong> Alur ini memotong pengerjaan newsletter mingguan klien SatSetify dari <strong>4 jam</strong> menjadi <strong>5 menit saja</strong>. Sistem menarik data dari Google Sheets, diproses oleh platform SatSetify AI, dan langsung dikirim ke ribuan subscribers secara otomatis.</>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Google Workspace (Sheets & Chat) */}
            {activeTab === "workspace" && (
              <div className="space-y-4 animate-fade-in">
                <GoogleWorkspaceIntegration 
                  currentAiOutput={typedResponse} 
                  activeModuleName={promptScenarios[promptSelection].title} 
                />
              </div>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="mt-6 pt-4 border-t border-slate-800 grid grid-cols-3 gap-2 font-mono text-[10px] text-slate-400">
            <div>
              <span className="block text-slate-500">SPEED CORE:</span>
              <span className="font-bold text-slate-200">0.8s (Sat-set)</span>
            </div>
            <div>
              <span className="block text-slate-500">PROMPTS ACTIVE:</span>
              <span className="font-bold text-emerald-400">Formula Built-in</span>
            </div>
            <div>
              <span className="block text-slate-500">WORKFLOW SAVING:</span>
              <span className="font-bold text-blue-400">{t("Hingga 80% Waktu", "Up to 80% Time Saved")}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
