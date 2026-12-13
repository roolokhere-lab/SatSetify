import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Mail, 
  Send, 
  ExternalLink, 
  AlertCircle, 
  RefreshCw, 
  Sparkles, 
  LogOut, 
  ShieldCheck, 
  ListPlus,
  Table,
  CheckCircle2,
  Inbox
} from 'lucide-react';
import { 
  signInWithGoogleWorkspace, 
  signOutGoogleWorkspace, 
  getCachedAccessToken, 
  getCachedUser, 
  createGoogleSheet, 
  sendGmailEmail 
} from '../lib/googleWorkspace';
import { User } from 'firebase/auth';
import { useLanguage } from '../context/LanguageContext';

interface GoogleWorkspaceIntegrationProps {
  currentAiOutput?: string;
  activeModuleName?: string;
}

export default function GoogleWorkspaceIntegration({ 
  currentAiOutput, 
  activeModuleName = "Konsultasi SatSetify" 
}: GoogleWorkspaceIntegrationProps) {
  const { lang, t } = useLanguage();
  const [user, setUser] = useState<User | null>(getCachedUser());
  const [token, setToken] = useState<string | null>(getCachedAccessToken());
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Active Tab: 'sheets' | 'gmail'
  const [activeTab, setActiveTab] = useState<'sheets' | 'gmail'>('sheets');

  // Sheets State
  const [sheetTitle, setSheetTitle] = useState(`satsetify - ${activeModuleName}`);
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);
  const [createdSheetUrl, setCreatedSheetUrl] = useState<string | null>(null);
  const [sheetStatusMsg, setSheetStatusMsg] = useState<string | null>(null);

  // Gmail State
  const [emailTo, setEmailTo] = useState<string>('');
  const [emailSubject, setEmailSubject] = useState<string>('');
  const [emailBody, setEmailBody] = useState<string>('');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [gmailStatusMsg, setGmailStatusMsg] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Synchronize user email when logged in
  useEffect(() => {
    if (user?.email && !emailTo) {
      setEmailTo(user.email);
    }
  }, [user]);

  // Update email content default when AI output or active module changes
  useEffect(() => {
    setEmailSubject(`[SatSetify AI Report] ${activeModuleName}`);
    setSheetTitle(`satsetify - ${activeModuleName}`);
    if (currentAiOutput) {
      setEmailBody(
        lang === 'en'
          ? `Hello,\n\nHere are the analysis results and output from SatSetify (${activeModuleName}):\n\n${currentAiOutput}\n\n---\nAutomatically sent via SatSetify Workspace Hub.`
          : `Halo,\n\nBerikut adalah hasil analisis dan output dari SatSetify (${activeModuleName}):\n\n${currentAiOutput}\n\n---\nDikirim otomatis melalui SatSetify Workspace Hub.`
      );
    } else {
      setEmailBody(
        lang === 'en'
          ? `Hello,\n\nSatSetify AI is ready to assist your workflow and task efficiency today.\n\n---\nSent via SatSetify.`
          : `Halo,\n\nSistem SatSetify AI telah siap membantu pengerjaan dan efisiensi tugas Anda hari ini.\n\n---\nDikirim via SatSetify.`
      );
    }
  }, [currentAiOutput, activeModuleName, lang]);

  const handleSignIn = async () => {
    setIsLoadingAuth(true);
    setAuthError(null);
    try {
      const res = await signInWithGoogleWorkspace();
      setUser(res.user);
      setToken(res.accessToken);
      if (res.user?.email) {
        setEmailTo(res.user.email);
      }
    } catch (err: any) {
      setAuthError(err.message || t('Gagal login dengan Google Workspace.', 'Failed to sign in with Google Workspace.'));
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogleWorkspace();
    setUser(null);
    setToken(null);
    setCreatedSheetUrl(null);
    setSheetStatusMsg(null);
    setGmailStatusMsg(null);
  };

  // Export to Google Sheets
  const handleExportToSheet = async (presetType: 'ai_output' | 'task_schedule') => {
    if (!token) {
      setAuthError(t('Silakan hubungkan Google Workspace terlebih dahulu.', 'Please connect Google Workspace first.'));
      return;
    }

    setIsCreatingSheet(true);
    setSheetStatusMsg(null);
    setCreatedSheetUrl(null);

    try {
      const todayStr = new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      let finalTitle = sheetTitle.trim() || `SatSetify Export (${todayStr})`;
      let headers: string[] = [];
      let rows: string[][] = [];

      if (presetType === 'ai_output') {
        headers =
          lang === 'en'
            ? ['Export Time', 'Sat-Set Service / Feature', 'SatSetify AI Summary & Output', 'Status']
            : ['Waktu Export', 'Layanan / Fitur Sat-Set', 'Ringkasan & Output SatSetify AI', 'Status'];
        const cleanOutput = currentAiOutput || t("SatSetify AI siap memproses tugas Anda secara otomatis.", "SatSetify AI is ready to process your tasks automatically.");
        rows = [
          [todayStr, activeModuleName, cleanOutput, t('Selesai ✓', 'Completed ✓')]
        ];
      } else {
        finalTitle = `${finalTitle} - ${t('Jadwal Prioritas', 'Priority Schedule')}`;
        headers =
          lang === 'en'
            ? ['No', 'Date', 'Main Activity / Task', 'Priority Category', 'Progress Status', 'AI Notes']
            : ['No', 'Tanggal', 'Aktivitas / Tugas Utama', 'Kategori Prioritas', 'Status Pengerjaan', 'Catatan AI'];
        rows =
          lang === 'en'
            ? [
                ['1', todayStr, 'Review Team Weekly Report', 'High (Eisenhower Quadrant 1)', 'In Progress', 'Finish before 12:00 PM'],
                ['2', todayStr, 'Send Client Invoice & Follow-Up', 'High (Eisenhower Quadrant 1)', 'Pending', 'Use SatSetify email template'],
                ['3', todayStr, 'Brainstorm TikTok Content Ideas', 'Medium (Eisenhower Quadrant 2)', 'Pending', 'Consult with AI Chatbot'],
                ['4', todayStr, 'Update Client Database Spreadsheet', 'Low (Eisenhower Quadrant 3)', 'Completed', 'Successfully synced!']
              ]
            : [
                ['1', todayStr, 'Review Laporan Mingguan Tim', 'Tinggi (Eisenhower Quadrant 1)', 'In Progress', 'Bereskan sebelum jam 12:00'],
                ['2', todayStr, 'Kirim Invoice & Follow-Up Client', 'Tinggi (Eisenhower Quadrant 1)', 'Pending', 'Gunakan template email SatSetify'],
                ['3', todayStr, 'Brainstorming Ide Konten TikTok', 'Sedang (Eisenhower Quadrant 2)', 'Pending', 'Konsultasi dengan Chatbot AI'],
                ['4', todayStr, 'Update Spreadsheet Database Client', 'Rendah (Eisenhower Quadrant 3)', 'Completed', 'Berhasil ter-sync!']
              ];
      }

      const res = await createGoogleSheet(finalTitle, headers, rows, token);
      setCreatedSheetUrl(res.spreadsheetUrl);
      setSheetStatusMsg(
        lang === 'en'
          ? `Spreadsheet "${finalTitle}" was created and saved directly to your Google Drive!`
          : `Spreadsheet "${finalTitle}" berhasil dibuat dan disimpan langsung di Google Drive Anda!`
      );
    } catch (err: any) {
      setSheetStatusMsg(`Error: ${err.message || t('Gagal mengeksport data ke Google Sheets.', 'Failed to export data to Google Sheets.')}`);
    } finally {
      setIsCreatingSheet(false);
    }
  };

  // Trigger Email Confirmation Modal
  const handleInitiateEmailSend = () => {
    if (!token) {
      setAuthError(t('Silakan hubungkan Google Workspace terlebih dahulu.', 'Please connect Google Workspace first.'));
      return;
    }
    if (!emailTo.trim()) {
      setGmailStatusMsg(t('Error: Mohon masukkan alamat email penerima.', 'Error: Please enter the recipient email address.'));
      return;
    }
    setShowConfirmModal(true);
  };

  // Confirm and Send Email via Gmail API
  const handleConfirmSendEmail = async () => {
    setShowConfirmModal(false);
    if (!token) return;

    setIsSendingEmail(true);
    setGmailStatusMsg(null);

    try {
      await sendGmailEmail(emailTo, emailSubject, emailBody, token);
      setGmailStatusMsg(
        lang === 'en'
          ? `Email sent successfully via Gmail API to ${emailTo}! ✓`
          : `Email berhasil dikirim via Gmail API ke ${emailTo}! ✓`
      );
    } catch (err: any) {
      setGmailStatusMsg(`Error: ${err.message || t('Gagal mengirim email via Gmail.', 'Failed to send email via Gmail.')}`);
    } finally {
      setIsSendingEmail(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 md:p-7 bg-slate-900/95 border-2 border-emerald-500/30 rounded-2xl shadow-2xl space-y-5 sm:space-y-6 relative overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Integration Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-800 relative z-10">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] sm:text-[11px] font-mono font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>GOOGLE WORKSPACE SUITE INTEGRATION</span>
          </div>
          <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-100 flex items-center gap-2">
            <span>Google Sheets &amp; Gmail OS Sync</span>
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed max-w-xl">
            {t(
              "Eksport otomatis hasil analisis & jadwal prioritas ke Google Sheets, serta kirim laporan kerja secara instan via Gmail.",
              "Automatically export analysis results & priority schedules to Google Sheets, and send work reports instantly via Gmail."
            )}
          </p>
        </div>

        {/* User Auth Controls */}
        <div className="w-full md:w-auto flex justify-start md:justify-end shrink-0 pt-1 md:pt-0">
          {!user ? (
            <button
              onClick={handleSignIn}
              disabled={isLoadingAuth}
              className="w-full sm:w-auto text-xs py-2.5 px-4 rounded-xl bg-white text-slate-900 font-bold hover:bg-slate-100 transition-all flex items-center justify-center gap-2.5 shadow-md cursor-pointer disabled:opacity-50 active:scale-98"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
              </svg>
              <span>{isLoadingAuth ? t('Menghubungkan...', 'Connecting...') : t('Hubungkan Google Workspace', 'Connect Google Workspace')}</span>
            </button>
          ) : (
            <div className="w-full sm:w-auto p-2 sm:p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between sm:justify-end gap-3 shadow-inner">
              <div className="text-left sm:text-right">
                <div className="text-xs font-extrabold text-slate-100 truncate max-w-[180px] sm:max-w-[220px]">
                  {user.displayName || user.email}
                </div>
                <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1 font-bold">
                  <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>Google Connected</span>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                title={t("Keluar Google Workspace", "Disconnect Google Workspace")}
                className="p-2 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-rose-400 transition-all cursor-pointer border border-slate-750 shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {authError && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{authError}</span>
        </div>
      )}

      {/* Segmented Navigation Tabs: Google Sheets vs Gmail */}
      <div className="p-1 bg-slate-950 rounded-2xl border border-slate-800/80 grid grid-cols-2 gap-1 relative z-10">
        <button
          onClick={() => setActiveTab('sheets')}
          className={`py-2.5 px-3 rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'sheets'
              ? 'bg-slate-900 text-emerald-400 border border-emerald-500/30 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">Google Sheets Integration</span>
        </button>

        <button
          onClick={() => setActiveTab('gmail')}
          className={`py-2.5 px-3 rounded-xl font-display font-extrabold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeTab === 'gmail'
              ? 'bg-slate-900 text-rose-400 border border-rose-500/30 shadow-md'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <Mail className="w-4 h-4 text-rose-400 shrink-0" />
          <span className="truncate">Gmail Integration</span>
        </button>
      </div>

      {/* TAB 1: GOOGLE SHEETS WORKFLOW */}
      {activeTab === 'sheets' && (
        <div className="space-y-4 animate-fade-in relative z-10">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-slate-850 space-y-4">
            
            {/* Title Customizer Row */}
            <div className="space-y-1.5">
              <label className="text-xs font-extrabold text-slate-200 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Table className="w-4 h-4 text-emerald-400" />
                  <span>{t("Nama Title Spreadsheet Google Sheets:", "Google Sheets Spreadsheet Title:")}</span>
                </span>
                <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">Sheets API v4</span>
              </label>
              <input
                type="text"
                value={sheetTitle}
                onChange={(e) => setSheetTitle(e.target.value)}
                placeholder={t("Judul spreadsheet...", "Spreadsheet title...")}
                className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500/50"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {/* Preset 1: AI Output Export */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/40 transition-all space-y-3 flex flex-col justify-between group shadow-sm">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{t("Eksport Output AI Saat Ini", "Export Current AI Output")}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {lang === 'en' ? (
                      <>Export the full analysis &amp; response from <strong className="text-slate-200">{activeModuleName}</strong> cleanly into Google Sheets.</>
                    ) : (
                      <>Eksport seluruh teks jawaban/analisis dari layanan <strong className="text-slate-200">{activeModuleName}</strong> secara rapi ke Google Sheet.</>
                    )}
                  </p>
                </div>

                <button
                  onClick={() => handleExportToSheet('ai_output')}
                  disabled={isCreatingSheet || !user}
                  className="w-full py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 active:scale-98 shadow-md"
                >
                  {isCreatingSheet ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileSpreadsheet className="w-4 h-4" />
                  )}
                  <span>{t("Buat Google Sheet Output AI", "Create AI Output Google Sheet")}</span>
                </button>
              </div>

              {/* Preset 2: Task Schedule Export */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/40 transition-all space-y-3 flex flex-col justify-between group shadow-sm">
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <ListPlus className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{t("Eksport Jadwal Tugas Prioritas", "Export Priority Task Schedule")}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {t(
                      "Eksport matriks Eisenhower & tabel jadwal prioritas lengkap ke Google Sheet terstruktur.",
                      "Export full Eisenhower matrix & priority schedule table into a structured Google Sheet."
                    )}
                  </p>
                </div>

                <button
                  onClick={() => handleExportToSheet('task_schedule')}
                  disabled={isCreatingSheet || !user}
                  className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 active:scale-98 shadow-md"
                >
                  {isCreatingSheet ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Table className="w-4 h-4" />
                  )}
                  <span>{t("Buat Google Sheet Jadwal Task", "Create Task Schedule Google Sheet")}</span>
                </button>
              </div>
            </div>

            {/* Sheet Creation Result Banner */}
            {sheetStatusMsg && (
              <div className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 ${
                sheetStatusMsg.startsWith('Error') 
                  ? 'bg-red-500/10 border-red-500/30 text-red-300' 
                  : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              }`}>
                {sheetStatusMsg.startsWith('Error') ? (
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                )}
                <div className="space-y-2 flex-1">
                  <div className="font-semibold">{sheetStatusMsg}</div>
                  {createdSheetUrl && (
                    <a
                      href={createdSheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 font-extrabold text-emerald-300 hover:text-white bg-emerald-950 hover:bg-emerald-900 px-3.5 py-2 rounded-xl border border-emerald-500/40 shadow-sm transition-all text-xs"
                    >
                      <span>{t("Buka Spreadsheet Di Google Sheets Tab Baru", "Open Spreadsheet in New Google Sheets Tab")}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: GMAIL WORKFLOW */}
      {activeTab === 'gmail' && (
        <div className="space-y-4 animate-fade-in relative z-10">
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/80 border border-slate-850 space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-slate-850">
              <div className="text-xs font-extrabold text-slate-200 flex items-center gap-2">
                <Mail className="w-4 h-4 text-rose-400" />
                <span>{t("Kirim Email Laporan & Ringkasan via Gmail:", "Send Report & Summary Email via Gmail:")}</span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono">Gmail API v1</span>
            </div>

            {/* Email Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-300">{t("Penerima Email (To):", "Recipient Email (To):")}</label>
                  {user?.email && (
                    <button
                      type="button"
                      onClick={() => setEmailTo(user.email || '')}
                      className="text-[10px] text-rose-400 hover:underline font-mono cursor-pointer"
                    >
                      {t("+ Gunakan Email Saya", "+ Use My Email")}
                    </button>
                  )}
                </div>
                <input
                  type="email"
                  placeholder={t("contoh: email@domain.com", "example: name@domain.com")}
                  value={emailTo}
                  onChange={(e) => setEmailTo(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500/50 font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-300">{t("Subjek Email:", "Email Subject:")}</label>
                <input
                  type="text"
                  placeholder={t("Subjek email...", "Email subject...")}
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500/50 font-mono text-xs"
                />
              </div>
            </div>

            {/* Body TextArea */}
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-300">{t("Isi Email (Body Text):", "Email Body:")}</label>
              <textarea
                rows={5}
                value={emailBody}
                onChange={(e) => setEmailBody(e.target.value)}
                placeholder={t("Tuliskan isi email yang ingin dikirim...", "Write your email message here...")}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-600 focus:outline-none focus:border-rose-500/50 font-mono text-xs leading-relaxed"
              />
            </div>

            <button
              onClick={handleInitiateEmailSend}
              disabled={isSendingEmail || !user || !emailTo.trim() || !emailBody.trim()}
              className="w-full py-3 px-4 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-slate-950 font-extrabold text-xs sm:text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 active:scale-98"
            >
              {isSendingEmail ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              <span>{t("Kirim Email Sekarang via Gmail API", "Send Email Now via Gmail API")}</span>
            </button>

            {gmailStatusMsg && (
              <div className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-center gap-2.5 ${
                gmailStatusMsg.startsWith('Error')
                  ? 'bg-red-500/10 border-red-500/30 text-red-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}>
                {gmailStatusMsg.startsWith('Error') ? (
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-rose-400" />
                )}
                <span className="font-semibold">{gmailStatusMsg}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* USER CONFIRMATION DIALOG FOR SENDING GMAIL EMAILS */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 max-w-md w-full shadow-2xl space-y-4 animate-slide-up relative">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
              <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-base text-slate-100">{t("Konfirmasi Kirim Email", "Confirm Email Send")}</h4>
                <p className="text-xs text-slate-400 font-mono">Gmail API Send Request</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <p>
                {t(
                  "Apakah Anda yakin ingin mengirimkan email berikut menggunakan akun Gmail Anda?",
                  "Are you sure you want to send the following email using your Gmail account?"
                )}
              </p>
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px] space-y-1.5 text-slate-300">
                <div><strong className="text-slate-400">{t("Ke:", "To:")}</strong> {emailTo}</div>
                <div><strong className="text-slate-400">{t("Subjek:", "Subject:")}</strong> {emailSubject}</div>
                <div className="pt-1 border-t border-slate-850 max-h-24 overflow-y-auto text-slate-400">
                  {emailBody}
                </div>
              </div>
              <p className="text-[10px] text-slate-500">
                {lang === 'en' ? (
                  <>This email will be officially sent on behalf of your Google account: <strong>{user?.email}</strong>.</>
                ) : (
                  <>Email ini akan dikirim secara resmi atas nama akun Google Anda: <strong>{user?.email}</strong>.</>
                )}
              </p>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
              >
                {t("Batal", "Cancel")}
              </button>
              <button
                onClick={handleConfirmSendEmail}
                className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 text-xs font-extrabold transition-all cursor-pointer shadow-lg shadow-rose-500/20 flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t("Ya, Kirim Email", "Yes, Send Email")}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
