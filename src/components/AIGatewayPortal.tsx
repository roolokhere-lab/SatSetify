import { useState } from "react";
import { 
  Network, 
  Copy, 
  Check, 
  Terminal, 
  ShieldCheck, 
  Sparkles, 
  Cpu, 
  Key, 
  Activity, 
  Clock, 
  BarChart3, 
  Plus, 
  Trash2, 
  HelpCircle,
  CheckCircle2,
  Plug,
  Laptop
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface AIGatewayPortalProps {
  onToast?: (msg: string) => void;
  userEmail?: string;
  theme?: "light" | "dark";
  isModal?: boolean;
}

interface VirtualKey {
  id: string;
  name: string;
  key: string;
  created: string;
  lastUsed: string;
  totalCalls: number;
}

export default function AIGatewayPortal({ onToast, userEmail, theme = "dark", isModal = false }: AIGatewayPortalProps) {
  const { t } = useLanguage();
  const isLight = theme === "light";

  // Virtual API Keys state
  const [virtualKeys, setVirtualKeys] = useState<VirtualKey[]>(() => {
    try {
      const saved = localStorage.getItem("satset_virtual_keys");
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "key-default",
        name: "Default Key",
        key: "sk-satset-live-7f8849b291a8e4",
        created: "Today",
        lastUsed: "Active",
        totalCalls: 142
      }
    ];
  });

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isCreatingKey, setIsCreatingKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [activeIntegrationTab, setActiveIntegrationTab] = useState<"cursor" | "claude_code" | "cline" | "python" | "curl">("cursor");

  // Simple clean OpenAI-compatible Base URL
  const baseUrl = "https://satsetify.my.id/v1";
  const primaryApiKey = virtualKeys[0]?.key || "sk-satset-live-7f8849b291a8e4";

  const handleCopy = async (text: string, label: string) => {
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        throw new Error("Clipboard API unavailable");
      }
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      } catch (e) {
        console.warn("Copy fallback failed:", e);
      }
    }
    setCopiedKey(label);
    if (onToast) onToast(t(`${label} berhasil disalin!`, `${label} copied!`));
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleGenerateNewKey = () => {
    const name = newKeyName.trim() || t(`Kunci Akses #${virtualKeys.length + 1}`, `Access Key #${virtualKeys.length + 1}`);
    const randomHex = Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    const newKey: VirtualKey = {
      id: `key-${Date.now()}`,
      name,
      key: `sk-satset-live-${randomHex}`,
      created: t("Baru saja", "Just now"),
      lastUsed: t("Belum dipakai", "Not used yet"),
      totalCalls: 0
    };

    const updated = [newKey, ...virtualKeys];
    setVirtualKeys(updated);
    localStorage.setItem("satset_virtual_keys", JSON.stringify(updated));
    setNewKeyName("");
    setIsCreatingKey(false);
    if (onToast) onToast(t("Kunci akses baru berhasil dibuat!", "New access key created!"));
  };

  const handleDeleteKey = (id: string) => {
    if (virtualKeys.length <= 1) {
      if (onToast) onToast(t("Minimal satu kunci akses harus tetap ada.", "At least one access key must remain."));
      return;
    }
    const updated = virtualKeys.filter((k) => k.id !== id);
    setVirtualKeys(updated);
    localStorage.setItem("satset_virtual_keys", JSON.stringify(updated));
    if (onToast) onToast(t("Kunci akses dihapus.", "Access key deleted."));
  };

  return (
    <div className={`w-full space-y-5 text-left ${isLight ? "no-invert text-slate-800" : "text-slate-100"}`}>
      
      {/* Header Banner - SatSet Smart Gateway */}
      <div className={`relative overflow-hidden rounded-3xl ${
        isLight 
          ? "bg-gradient-to-br from-slate-100 via-emerald-50/50 to-teal-50 border border-emerald-200 shadow-sm" 
          : "bg-gradient-to-br from-slate-900 via-teal-950/30 to-slate-900 border border-teal-500/30 shadow-xl"
      } p-5 sm:p-7`}>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="space-y-2.5 max-w-2xl">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${
              isLight ? "bg-emerald-100 border border-emerald-300 text-emerald-800" : "bg-teal-500/20 border border-teal-400/40 text-teal-300"
            } text-xs font-mono font-bold tracking-wide`}>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              SATSET SMART GATEWAY
            </div>
            <h2 className={`text-xl sm:text-2xl md:text-3xl font-display font-extrabold ${isLight ? "text-slate-900" : "text-white"} tracking-tight`}>
              {t("Pintu Gerbang Koneksi Praktis ke", "Practical Connection Gateway to")} <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 via-emerald-500 to-indigo-500">{t("Berbagai Model & Tools Kerja", "Multiple AI Models & Work Tools")}</span>
            </h2>
            <p className={`text-xs sm:text-sm ${isLight ? "text-slate-600" : "text-slate-300"} leading-relaxed`}>
              {t("Hubungkan software atau aplikasi kerjamu (seperti Cursor IDE, Claude Code, Cline VS Code, atau aplikasi kustom) langsung ke SatSetify. Cukup gunakan satu alamat dan satu kunci akses, semuanya otomatis terhubung tanpa ribet.", "Connect your coding software or apps (such as Cursor IDE, Claude Code, Cline VS Code, or custom apps) directly to SatSetify. Use one base URL and one key—everything connects effortlessly.")}
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 gap-2.5 w-full md:w-auto shrink-0">
            <div className={`px-3.5 py-2.5 rounded-2xl ${isLight ? "bg-white border border-slate-200" : "bg-slate-950/80 border border-slate-800"} backdrop-blur-sm`}>
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-mono mb-0.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                Uptime SLA
              </div>
              <p className="text-base font-bold font-mono text-emerald-400">99.98%</p>
            </div>
            <div className={`px-3.5 py-2.5 rounded-2xl ${isLight ? "bg-white border border-slate-200" : "bg-slate-950/80 border border-slate-800"} backdrop-blur-sm`}>
              <div className="flex items-center gap-1.5 text-slate-400 text-[11px] font-mono mb-0.5">
                <Clock className="w-3.5 h-3.5 text-teal-400" />
                Avg Latency
              </div>
              <p className="text-base font-bold font-mono text-teal-400">115ms</p>
            </div>
          </div>
        </div>
      </div>

      {/* Friendly Layman Explanation */}
      <div className={`p-4 sm:p-5 rounded-2xl ${
        isLight 
          ? "bg-emerald-50/70 border border-emerald-200/90 text-slate-800" 
          : "bg-emerald-950/20 border border-emerald-500/25 text-slate-200"
      } space-y-3`}>
        <div className="flex items-center gap-2 text-emerald-500 font-bold text-sm">
          <Plug className="w-4 h-4 shrink-0" />
          <span>{t("Cara Sederhana Memahami SatSet Gateway", "How SatSet Gateway Works Simply")}</span>
        </div>
        <p className="text-xs sm:text-[13px] leading-relaxed">
          {t("Bayangkan SatSet Gateway seperti colokan universal. Di luar sana ada banyak model kecerdasan dan software kerja yang berbeda-beda. Alih-alih membuat akun satu per satu dan membayar langganan terpisah yang membingungkan, kamu cukup menyambungkan aplikasi favoritmu ke SatSet Gateway lewat 3 langkah kilat di bawah ini:", "Think of SatSet Gateway as a universal power adapter. Instead of managing dozens of separate AI accounts and confusing subscriptions, connect your favorite work apps to SatSet Gateway in 3 quick steps:")}
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs">
          <div className={`p-3 rounded-xl ${isLight ? "bg-white border border-emerald-200" : "bg-slate-900/90 border border-slate-800"} space-y-1`}>
            <div className="flex items-center gap-1.5 font-bold text-emerald-500">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center text-[11px]">1</span>
              <span>{t("Salin Alamat", "Copy URL")}</span>
            </div>
            <p className={isLight ? "text-slate-600" : "text-slate-400"}>
              {t("Salin Base URL yang sudah disediakan di bawah ini.", "Copy the Base URL provided below.")}
            </p>
          </div>
          <div className={`p-3 rounded-xl ${isLight ? "bg-white border border-emerald-200" : "bg-slate-900/90 border border-slate-800"} space-y-1`}>
            <div className="flex items-center gap-1.5 font-bold text-teal-500">
              <span className="w-5 h-5 rounded-full bg-teal-500/20 flex items-center justify-center text-[11px]">2</span>
              <span>{t("Salin Kunci", "Copy Key")}</span>
            </div>
            <p className={isLight ? "text-slate-600" : "text-slate-400"}>
              {t("Salin Kunci Akses unik kamu yang sudah aktif dan siap pakai.", "Copy your active unique Access Key ready for use.")}
            </p>
          </div>
          <div className={`p-3 rounded-xl ${isLight ? "bg-white border border-emerald-200" : "bg-slate-900/90 border border-slate-800"} space-y-1`}>
            <div className="flex items-center gap-1.5 font-bold text-indigo-500">
              <span className="w-5 h-5 rounded-full bg-indigo-500/20 flex items-center justify-center text-[11px]">3</span>
              <span>{t("Tempel & Pakai", "Paste & Go")}</span>
            </div>
            <p className={isLight ? "text-slate-600" : "text-slate-400"}>
              {t("Tempel di pengaturan tools kerjamu (seperti Cursor). Langsung aktif!", "Paste into your tool settings (like Cursor). Active immediately!")}
            </p>
          </div>
        </div>
      </div>

      {/* Main Grid: Credentials & Setup Guides */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Left Column (Col 1-6): Base URL & Virtual API Key */}
        <div className="lg:col-span-6 space-y-4">
          <div className={`p-5 rounded-2xl ${
            isLight ? "bg-white border border-slate-200 shadow-sm" : "bg-slate-900/80 border border-slate-800 shadow-lg"
          } space-y-4`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/40">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
                  <Key className="w-4 h-4" />
                </div>
                <div>
                  <h3 className={`text-sm sm:text-base font-bold ${isLight ? "text-slate-900" : "text-white"} font-display`}>
                    {t("Data Koneksi & Kunci Akses", "Connection Details & Access Keys")}
                  </h3>
                  <p className="text-xs text-slate-400">{t("Gunakan dua data ini untuk menyambungkan software apa saja.", "Use these two credentials to connect any compatible software.")}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCreatingKey(!isCreatingKey)}
                className="px-2.5 py-1.5 rounded-xl bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 text-teal-400 text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t("Buat Baru", "Create New")}</span>
              </button>
            </div>

            {isCreatingKey && (
              <div className={`p-3 rounded-xl ${isLight ? "bg-slate-50 border border-slate-200" : "bg-slate-950/80 border border-teal-500/40"} flex flex-col sm:flex-row items-center gap-2`}>
                <input
                  type="text"
                  placeholder={t("Nama kunci (misal: Laptop Kerja)...", "Key name (e.g., Work Laptop)...")}
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  className={`w-full sm:flex-1 ${isLight ? "bg-white border-slate-300 text-slate-900" : "bg-slate-900 border-slate-700 text-white"} border rounded-lg px-3 py-1.5 text-xs focus:outline-none`}
                />
                <button
                  type="button"
                  onClick={handleGenerateNewKey}
                  className="w-full sm:w-auto px-3.5 py-1.5 bg-teal-600 hover:bg-teal-500 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer shrink-0"
                >
                  {t("Simpan Kunci", "Save Key")}
                </button>
              </div>
            )}

            {/* Base URL Box */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>{t("ALAMAT KONEKSI (BASE URL)", "CONNECTION ADDRESS (BASE URL)")}</span>
                <span className="text-emerald-400 text-[11px]">{t("Protokol Standar API", "Standard API Protocol")}</span>
              </div>
              <div className={`flex items-center justify-between gap-2 p-2.5 rounded-xl ${isLight ? "bg-slate-100 border-slate-200" : "bg-slate-950/90 border-slate-800"} font-mono text-xs`}>
                <code className="truncate text-teal-400 font-semibold">{baseUrl}</code>
                <button
                  type="button"
                  onClick={() => handleCopy(baseUrl, "Base URL")}
                  className={`p-1.5 rounded-lg ${isLight ? "bg-white hover:bg-slate-200 text-slate-700" : "bg-slate-800 hover:bg-slate-700 text-slate-200"} transition-colors cursor-pointer shrink-0`}
                  title={t("Salin Alamat", "Copy Address")}
                >
                  {copiedKey === "Base URL" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className={`p-2.5 rounded-xl ${isLight ? "bg-amber-50 border-amber-200 text-amber-900" : "bg-amber-950/20 border-amber-500/20 text-amber-300"} border text-[11px] leading-relaxed space-y-1`}>
                <div className="font-semibold flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{t("Untuk apakah alamat ini & mengapa tidak bisa dibuka di browser?", "What is this address for & why doesn't it open in a browser?")}</span>
                </div>
                <p className={isLight ? "text-amber-800" : "text-amber-200/80"}>
                  {t("Alamat ini adalah jalur koneksi API untuk software coding (seperti Cursor, VS Code, atau script Python), bukan halaman website untuk dibaca manusia. Cara pakainya adalah dengan menyalin alamat ini lalu menempelkannya ke kolom pengaturan tools kerja kamu.", "This address is an API endpoint for coding tools (like Cursor, VS Code, or Python scripts), not a human-readable webpage. Copy and paste it directly into your tool's settings panel.")}
                </p>
              </div>
            </div>

            {/* Virtual API Keys List */}
            <div className="space-y-2">
              <div className="text-xs text-slate-400 font-mono flex items-center justify-between">
                <span>{t("KUNCI AKSES (KEY)", "ACCESS KEYS")}</span>
                <span className="text-slate-500 text-[11px]">{virtualKeys.length} {t("Kunci Aktif", "Active Keys")}</span>
              </div>
              {virtualKeys.map((vk) => (
                <div key={vk.id} className={`p-2.5 rounded-xl ${isLight ? "bg-slate-100 border-slate-200" : "bg-slate-950/90 border-slate-800"} border flex items-center justify-between gap-2`}>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`text-xs font-semibold ${isLight ? "text-slate-900" : "text-slate-200"} truncate`}>{vk.name}</span>
                      <span className="text-[10px] font-mono text-slate-500">• {vk.totalCalls} {t("panggilan", "calls")}</span>
                    </div>
                    <code className="text-xs font-mono text-purple-400 truncate block">{vk.key}</code>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(vk.key, `API Key (${vk.name})`)}
                      className={`p-1.5 rounded-lg ${isLight ? "bg-white hover:bg-slate-200 text-slate-700" : "bg-slate-800 hover:bg-slate-700 text-slate-200"} transition-colors cursor-pointer`}
                      title={t("Salin Kunci", "Copy Key")}
                    >
                      {copiedKey === `API Key (${vk.name})` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    {virtualKeys.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteKey(vk.id)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer"
                        title={t("Hapus Kunci", "Delete Key")}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Col 7-12): 1-Click Tool Setup Guides */}
        <div className="lg:col-span-6 space-y-4">
          <div className={`p-5 rounded-2xl ${
            isLight ? "bg-white border border-slate-200 shadow-sm" : "bg-slate-900/80 border border-slate-800 shadow-lg"
          } space-y-4`}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/40">
              <div className="flex items-center gap-2">
                <Laptop className="w-4 h-4 text-teal-400" />
                <h3 className={`text-sm sm:text-base font-bold ${isLight ? "text-slate-900" : "text-white"} font-display`}>
                  {t("Contoh Pengaturan di Software Kerja", "Setup Examples for Work Tools")}
                </h3>
              </div>
            </div>

            {/* Integration Tool Tabs */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
              {[
                { id: "cursor", label: "Cursor IDE" },
                { id: "cline", label: "Cline (VS Code)" },
                { id: "claude_code", label: "Claude Code CLI" },
                { id: "python", label: "Python" },
                { id: "curl", label: "Terminal / cURL" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveIntegrationTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    activeIntegrationTab === tab.id
                      ? "bg-teal-600 text-white shadow-sm"
                      : isLight
                        ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        : "bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Guide Details according to selected tab */}
            <div className={`p-4 rounded-xl ${isLight ? "bg-slate-50 border-slate-200 text-slate-700" : "bg-slate-950/90 border-slate-800 text-slate-300"} border font-mono text-xs space-y-3`}>
              {activeIntegrationTab === "cursor" && (
                <div className="space-y-2.5">
                  <p className="font-sans text-xs text-slate-400">
                    {t("Buka menu Settings > Models di Cursor:", "Open Settings > Models inside Cursor:")}
                  </p>
                  <div className={`p-2.5 rounded-lg ${isLight ? "bg-white border-slate-200" : "bg-slate-900 border-slate-800"} border text-[11px] space-y-1.5`}>
                    <div className="text-slate-400">1. {t("Kolom", "Field")} <strong>Base URL</strong>:</div>
                    <div className="text-teal-400 font-bold">{baseUrl}</div>
                    <div className="text-slate-400 pt-1">2. {t("Kolom", "Field")} <strong>API Key</strong>:</div>
                    <div className="text-purple-400 font-bold truncate">{primaryApiKey}</div>
                    <div className="text-slate-400 pt-1">3. {t("Model ID (pilih salah satu):", "Model ID (pick one):")}</div>
                    <div className="text-amber-400 font-bold">satset-auto, gemini, claude, deepseek</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(`OPENAI_BASE_URL="${baseUrl}"\nOPENAI_API_KEY="${primaryApiKey}"\nDEFAULT_MODEL="satset-auto"`, t("Konfigurasi Cursor", "Cursor Config"))}
                    className="w-full py-2 rounded-lg bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/40 text-teal-300 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer font-sans"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {t("Salin Pengaturan Cursor", "Copy Cursor Settings")}
                  </button>
                </div>
              )}

              {activeIntegrationTab === "cline" && (
                <div className="space-y-2.5">
                  <p className="font-sans text-xs text-slate-400">
                    {t("Di ekstensi Cline (VS Code), pilih provider OpenAI Compatible:", "In Cline (VS Code), select OpenAI Compatible provider:")}
                  </p>
                  <div className={`p-2.5 rounded-lg ${isLight ? "bg-white border-slate-200" : "bg-slate-900 border-slate-800"} border text-[11px] space-y-1`}>
                    <div>Base URL: <span className="text-teal-400 font-bold">{baseUrl}</span></div>
                    <div>API Key: <span className="text-purple-400 font-bold truncate">{primaryApiKey}</span></div>
                    <div>Model ID: <span className="text-amber-400 font-bold">satset-auto</span></div>
                  </div>
                </div>
              )}

              {activeIntegrationTab === "claude_code" && (
                <div className="space-y-2.5">
                  <p className="font-sans text-xs text-slate-400">
                    {t("Jalankan baris ini di terminal komputer kamu:", "Run these commands in your terminal:")}
                  </p>
                  <div className={`p-2.5 rounded-lg ${isLight ? "bg-white border-slate-200" : "bg-slate-900 border-slate-800"} border text-[11px] overflow-x-auto`}>
                    <code className="text-teal-400">
                      export ANTHROPIC_BASE_URL="{baseUrl}"<br />
                      export ANTHROPIC_API_KEY="{primaryApiKey}"<br />
                      claude --model satset-auto
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(`export ANTHROPIC_BASE_URL="${baseUrl}"\nexport ANTHROPIC_API_KEY="${primaryApiKey}"\nclaude --model satset-auto`, t("Perintah Claude Code", "Claude Code Command"))}
                    className="w-full py-2 rounded-lg bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/40 text-teal-300 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer font-sans"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {t("Salin Perintah Terminal", "Copy Terminal Command")}
                  </button>
                </div>
              )}

              {activeIntegrationTab === "python" && (
                <div className="space-y-2.5">
                  <div className={`p-2.5 rounded-lg ${isLight ? "bg-white border-slate-200" : "bg-slate-900 border-slate-800"} border text-[11px] overflow-x-auto`}>
                    <pre className="text-emerald-400">
{`from openai import OpenAI

client = OpenAI(
    base_url="${baseUrl}",
    api_key="${primaryApiKey}"
)

response = client.chat.completions.create(
    model="satset-auto",
    messages=[{"role": "user", "content": "Hello SatSet Gateway!"}]
)
print(response.choices[0].message.content)`}
                    </pre>
                  </div>
                </div>
              )}

              {activeIntegrationTab === "curl" && (
                <div className="space-y-2.5">
                  <div className={`p-2.5 rounded-lg ${isLight ? "bg-white border-slate-200" : "bg-slate-900 border-slate-800"} border text-[11px] overflow-x-auto`}>
                    <pre className="text-sky-400">
{`curl -X POST ${baseUrl}/chat/completions \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${primaryApiKey}" \\
  -d '{"model": "satset-auto", "messages": [{"role": "user", "content": "Connection test!"}]}'`}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
