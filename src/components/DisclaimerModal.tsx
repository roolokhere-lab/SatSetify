import React from "react";
import { ShieldCheck, X, Lock, Cpu, Sparkles, Network, BrainCircuit, Workflow } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div 
        className="bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-slide-up relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-950/90 flex items-center justify-between gap-4 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-slate-100">
                {t("Fungsi Layanan & Batas Penggunaan SatSetify", "SatSetify Service Scope & Usage Terms")}
              </h3>
              <p className="text-xs text-emerald-400 font-medium">
                {t("Deskripsi Arsitektur Engine & Ketentuan Operasional Layanan", "Engine Architecture Overview & Operational Terms")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={t("Tutup", "Close")}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
          
          {/* Section 1: Fungsi Layanan SatSetify */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-2.5">
            <h4 className="font-bold text-emerald-400 text-sm flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t("Fungsi Layanan SatSetify", "SatSetify Core Purpose")}</span>
            </h4>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              {t(
                "SatSetify adalah ekosistem essentials yang dirancang untuk membantu kamu menyelesaikan tugas, merapikan ide bisnis atau pekerjaan, serta mengurai masalah personal secara terarah, cepat, dan mandiri tanpa beban langganan bulanan yang membingungkan.",
                "SatSetify is an essentials ecosystem built to help you finish tasks, structure work and business ideas, and untangle personal challenges with clarity, speed, and independence — with zero confusing monthly subscriptions."
              )}
            </p>
          </div>

          {/* Section 2: Informasi Arsitektur & Kapabilitas Engine */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2">
              <Cpu className="w-4 h-4 text-emerald-400 shrink-0" />
              <h4 className="font-bold text-slate-100 text-sm">
                {t("Deskripsi Informasi Arsitektur & Engine", "Architecture & Engine Specifications")}
              </h4>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              {/* Point 1: Multi-Model Gateway & Developer Protocol */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/90 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-400 font-bold">
                  <Network className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("Orkestrasi Multi-Model & SatSet AI Gateway", "Multi-Model Orchestration & SatSet AI Gateway")}</span>
                </div>
                <p className="text-slate-300">
                  {t(
                    "Sistem mengintegrasikan model kecerdasan komputasi terkemuka (Gemini, Claude, OpenAI, dan DeepSeek) melalui SatSet AI Gateway berstandar OpenAI Protocol /v1. Dilengkapi jaminan keandalan Zero Failover SLA dan konektivitas mulus untuk developer melalui Cursor & Cline Proxy.",
                    "Integrates leading compute intelligence models (Gemini, Claude, OpenAI, and DeepSeek) through the OpenAI Protocol /v1-compliant SatSet AI Gateway. Backed by Zero Failover SLA reliability and seamless developer connectivity via Cursor & Cline Proxy."
                  )}
                </p>
              </div>

              {/* Point 2: Neural Empathy & Persona Engine */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/90 space-y-1.5">
                <div className="flex items-center gap-2 text-pink-400 font-bold">
                  <BrainCircuit className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("Neural Empathy v2.5 & Persona Spesialis YourSatSet", "Neural Empathy v2.5 & YourSatSet Specialist Personas")}</span>
                </div>
                <p className="text-slate-300">
                  {t(
                    "Ditenagai oleh Neural Empathy v2.5 untuk merespons dinamika emosional dan kognitif pengguna secara hangat, realistis, dan bijak. Didukung 5 engine persona terspesialisasi: HeartSync™ (hubungan asmara & komunikasi asertif), MindfulCalm™ (dekompresi stres & pereda overthinking), SocialHarmony™ (penengah konflik keluarga & relasi sosial), CozyWorkspace™ (strategi pertumbuhan bisnis UMKM), serta SHAPPP!™ Reality Engine (tamparan realita tanpa filter pemacu mental juara).",
                    "Powered by Neural Empathy v2.5 to respond to emotional and cognitive dynamics with warmth, realism, and wisdom. Backed by 5 specialized persona engines: HeartSync™ (relationships & assertive communication), MindfulCalm™ (stress decompression & overthinking relief), SocialHarmony™ (family & social conflict mediator), CozyWorkspace™ (SME business growth strategy), and SHAPPP!™ Reality Engine (unfiltered reality checks to reignite winning focus)."
                  )}
                </p>
              </div>

              {/* Point 3: Creative Suite & Autonomous Automation */}
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800/90 space-y-1.5">
                <div className="flex items-center gap-2 text-purple-400 font-bold">
                  <Workflow className="w-3.5 h-3.5 shrink-0" />
                  <span>{t("Studio Kreatif, Otomasi Latar Belakang, & Akses Mandiri", "Creative Studio, Background Automation, & Independent Access")}</span>
                </div>
                <p className="text-slate-300">
                  {t(
                    "Menyediakan Creator Lab Studio v2.5 dan kalibrasi estetika Dual-Pole Polarity untuk formulasi prompt konten visual komersial, didampingi Autopilot Agent Core dan Task Set Hub untuk orkestrasi tugas produktivitas, Magic Set dan Otomasi Set untuk efisiensi visual & alur kerja tanpa kode, serta Ur Mind-Tra Set untuk kartu refleksi ketenangan pikiran. Seluruh ekosistem dibangun atas prinsip kemandirian penuh dengan Zero Monthly Subscription seumur hidup.",
                    "Features Creator Lab Studio v2.5 and Dual-Pole Polarity aesthetic calibration for commercial visual prompting, paired with Autopilot Agent Core and Task Set Hub for productivity orchestration, Magic Set and Otomasi Set for no-code visuals and workflows, plus Ur Mind-Tra Set for calm reflection cards. Built entirely around full independence with lifetime Zero Monthly Subscription."
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Tanggung Jawab & Privasi */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-2 flex items-start gap-3">
            <Lock className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5 text-xs">
              <h4 className="font-bold text-slate-100 text-sm">{t("Tanggung Jawab & Privasi", "Responsibility & Privacy")}</h4>
              <p className="text-slate-300 leading-relaxed">
                {t(
                  "Keputusan akhir dan tindakan sepenuhnya menjadi tanggung jawab kamu. SatSetify tidak menyimpan atau mengumpulkan data pribadi; semua catatan pribadimu aman download untuk dapat tersimpan di perangkatmu sebelum 7 Hari.",
                  "All final decisions and actions remain solely your responsibility. SatSetify does not collect or store private personal records; you can safely download all personal notes directly to your device within 7 days."
                )}
              </p>
            </div>
          </div>

          {/* Bottom Statement */}
          <p className="text-center text-xs text-slate-400 italic pt-1 border-t border-slate-800">
            {t(
              "Dengan melanjutkan penggunaan SatSetify, kamu memahami dan menyetujui batas penggunaan di atas.",
              "By continuing to use SatSetify, you acknowledge and agree to the usage terms outlined above."
            )}
          </p>

          {/* Sign-off */}
          <div className="border border-slate-800/80 bg-slate-950/80 rounded-2xl py-3 px-4 flex items-center justify-center text-center shadow-inner">
            <h4 className="font-bold text-emerald-400 text-xs sm:text-sm flex items-center justify-center gap-2">
              <span>{t("Selamat ber SIT.SAT.SET.", "Enjoy your SIT.SAT.SET.")}</span>
            </h4>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/20 active:scale-95"
          >
            {t("Saya Mengerti & Setuju", "I Understand & Agree")}
          </button>
        </div>
      </div>
    </div>
  );
};
