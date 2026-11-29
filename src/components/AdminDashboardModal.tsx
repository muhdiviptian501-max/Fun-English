import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  ShieldCheck,
  Lock,
  RefreshCw,
  FileSpreadsheet,
  ImageDown,
  Upload,
  Download,
  Trash2,
  Search,
  Users,
  Trophy,
  Star,
  CheckCircle2,
  Eye,
  LogOut,
  KeyRound,
  Server,
  Link2,
  Check,
} from 'lucide-react';
import type { AdminStatusResponse, StudentActivityRecord } from '../types/activity';
import { SchoolCrest } from './SchoolCrest';
import { soundEngine } from '../utils/audio';
import {
  clearAllAdminSubmissions,
  clearSavedAdminToken,
  deleteAdminSubmission,
  fetchAllAdminSubmissions,
  getAdminStatus,
  getSavedAdminToken,
  importAdminSubmissions,
  loginAdmin,
  setupAdminPasscode,
} from '../utils/activitySync';
import {
  downloadAllActivitiesCsv,
  downloadAllActivitiesPng,
  downloadCertificatePng,
  downloadSubmissionsJson,
} from '../utils/exportVisuals';

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  customLogoUrl: string | null;
}

const GAME_NAMES = [
  '1. Verb Match',
  '2. Reg/Irreg',
  '3. Fill Blank',
  '4. Time Clue',
  '5. Sentence Build',
];

export const AdminDashboardModal: React.FC<AdminDashboardModalProps> = ({
  isOpen,
  onClose,
  customLogoUrl,
}) => {
  const [status, setStatus] = useState<AdminStatusResponse | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [adminEmailInput, setAdminEmailInput] = useState('muhdiviptian501@guru.smp.belajar.id');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [records, setRecords] = useState<StudentActivityRecord[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'quiz_done' | 'in_progress'>('all');
  const [selectedStudent, setSelectedStudent] = useState<StudentActivityRecord | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [showChangePasscode, setShowChangePasscode] = useState(false);
  const [newPasscode, setNewPasscode] = useState('');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [linkCopied, setLinkCopied] = useState(false);

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const loadData = async () => {
    setLoadingRecords(true);
    const res = await fetchAllAdminSubmissions();
    setLoadingRecords(false);
    if (res.unauthorized) {
      setIsAuthenticated(false);
      return;
    }
    if (res.ok) {
      setRecords(res.records);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setAuthError(null);
    setStatusBanner(null);
    setConfirmClearAll(false);

    (async () => {
      const st = await getAdminStatus();
      if (!active) return;
      setStatus(st);
      setAdminEmailInput(st.adminEmail);

      const savedToken = getSavedAdminToken();
      if (savedToken && st.configured) {
        const res = await fetchAllAdminSubmissions();
        if (!active) return;
        if (res.ok) {
          setIsAuthenticated(true);
          setRecords(res.records);
          return;
        }
      }
      setIsAuthenticated(false);
    })();

    return () => {
      active = false;
    };
  }, [isOpen]);

  // Auto-refresh live student submissions every 5s while Admin Dashboard is open in server mode
  useEffect(() => {
    if (!isOpen || !isAuthenticated || status?.mode !== 'server') return;
    const timer = window.setInterval(async () => {
      const res = await fetchAllAdminSubmissions();
      if (res.ok) setRecords(res.records);
    }, 5000);
    return () => clearInterval(timer);
  }, [isOpen, isAuthenticated, status?.mode]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (filterMode === 'quiz_done' && rec.finalQuizScore === null) return false;
      if (filterMode === 'in_progress' && rec.finalQuizScore !== null) return false;
      if (!q) return true;
      return (
        rec.studentName.toLowerCase().includes(q) ||
        rec.studentClass.toLowerCase().includes(q) ||
        (rec.awardTier || '').toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, filterMode]);

  const stats = useMemo(() => {
    const total = records.length;
    const quizCompletedList = records.filter((r) => r.finalQuizScore !== null);
    const avgQuiz =
      quizCompletedList.length > 0
        ? Math.round(
            quizCompletedList.reduce((sum, r) => sum + (r.finalQuizScore ?? 0), 0) /
              quizCompletedList.length
          )
        : 0;
    const avgStars =
      total > 0
        ? (records.reduce((sum, r) => sum + r.totalGameStars, 0) / total).toFixed(1)
        : '0.0';
    const completionPct =
      total > 0 ? Math.round((quizCompletedList.length / total) * 100) : 0;
    return {
      total,
      quizCompletedCount: quizCompletedList.length,
      avgQuiz,
      avgStars,
      completionPct,
    };
  }, [records]);

  if (!isOpen) return null;

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcodeInput.trim().length < 4) {
      setAuthError('Passcode must be at least 4 characters.');
      return;
    }
    if (passcodeInput !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthLoading(true);
    const res = await setupAdminPasscode(passcodeInput, adminEmailInput);
    setAuthLoading(false);
    if (!res.ok) {
      setAuthError(res.error || 'Failed to configure Admin Passcode.');
      return;
    }
    soundEngine.playCorrect();
    setPasscodeInput('');
    setConfirmPasscode('');
    setIsAuthenticated(true);
    const nextStatus = await getAdminStatus();
    setStatus(nextStatus);
    await loadData();
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcodeInput.trim()) {
      setAuthError('Please enter your Admin Passcode.');
      return;
    }
    setAuthLoading(true);
    const res = await loginAdmin(passcodeInput);
    setAuthLoading(false);
    if (!res.ok) {
      soundEngine.playWrong();
      setAuthError(res.error || 'Invalid Admin Passcode.');
      return;
    }
    soundEngine.playCorrect();
    setPasscodeInput('');
    setIsAuthenticated(true);
    await loadData();
  };

  const handleLogout = () => {
    soundEngine.playClick();
    clearSavedAdminToken();
    setIsAuthenticated(false);
    setSelectedStudent(null);
  };

  const handleDeleteRow = async (id: string) => {
    soundEngine.playClick();
    const updated = await deleteAdminSubmission(id);
    setRecords(updated);
    if (selectedStudent?.id === id) setSelectedStudent(null);
  };

  const handleClearAll = async () => {
    soundEngine.playClick();
    const updated = await clearAllAdminSubmissions();
    setRecords(updated);
    setConfirmClearAll(false);
    setSelectedStudent(null);
    setStatusBanner('All student records have been cleared.');
  };

  const handleImportJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const list = Array.isArray(parsed) ? parsed : [parsed];
        const updated = await importAdminSubmissions(list);
        setRecords(updated);
        soundEngine.playCorrect();
        setStatusBanner(`Successfully imported ${list.length} student record(s).`);
      } catch {
        soundEngine.playWrong();
        setStatusBanner('Invalid JSON file. Please select a valid student result JSON export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleUpdatePasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPasscode.trim().length < 4) {
      setStatusBanner('New passcode must be at least 4 characters.');
      return;
    }
    const res = await setupAdminPasscode(newPasscode, status?.adminEmail || adminEmailInput);
    if (res.ok) {
      soundEngine.playCorrect();
      setNewPasscode('');
      setShowChangePasscode(false);
      setStatusBanner('Admin passcode updated successfully.');
    } else {
      setStatusBanner(res.error || 'Could not update passcode.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
    >
      <div className="card-3d rounded-3xl max-w-6xl w-full max-h-[92vh] overflow-y-auto p-5 sm:p-7 animate-pop-in space-y-5">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-sky-200 pb-4">
          <div className="flex items-center gap-3">
            <SchoolCrest customLogoUrl={customLogoUrl} size="md" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-900 text-amber-300 text-[11px] font-bold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  TEACHER ADMIN PORTAL
                </span>
                {status && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${
                      status.mode === 'server'
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    <Server className="w-3 h-3" />
                    {status.mode === 'server'
                      ? 'Live Server Collector'
                      : 'Local Browser Mode'}
                  </span>
                )}
              </div>
              <h2 id="admin-modal-title" className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
                Student Activities &amp; Score Collector
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAuthenticated && (
              <>
                <button
                  type="button"
                  onClick={async () => {
                    soundEngine.playClick();
                    try {
                      await navigator.clipboard.writeText(window.location.origin);
                      setLinkCopied(true);
                      window.setTimeout(() => setLinkCopied(false), 2500);
                    } catch {
                      // Ignore clipboard errors
                    }
                  }}
                  className="btn-3d btn-3d-gold px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  title="Copy app link to share with your students"
                >
                  {linkCopied ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                  <span>{linkCopied ? 'Link Copied!' : 'Copy Student Link'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    loadData();
                  }}
                  className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingRecords ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
                {!status?.usesEnvPasscode && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setShowChangePasscode((p) => !p);
                    }}
                    className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 text-sky-700" />
                    <span>Passcode</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer text-slate-700"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onClose();
              }}
              className="btn-3d btn-3d-white p-2 rounded-xl cursor-pointer"
              aria-label="Close Admin Portal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!isAuthenticated ? (
          <div className="max-w-md mx-auto py-4">
            <div className="panel-navy-3d rounded-3xl p-6 text-white space-y-5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                  <Lock className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-amber-300">
                    {status?.configured
                      ? 'Teacher Admin Sign In'
                      : 'First-Time Teacher Admin Setup'}
                  </h3>
                  <p className="text-xs text-sky-200">
                    {status?.adminEmail || 'muhdiviptian501@guru.smp.belajar.id'}
                  </p>
                </div>
              </div>

              {status && !status.configured ? (
                <form onSubmit={handleSetupSubmit} className="space-y-3">
                  <p className="text-xs text-sky-100 leading-relaxed">
                    Create your private Admin Passcode to unlock the Student Activity &amp; Score
                    Collector. You only need to set this once.
                  </p>
                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      Teacher Email
                    </label>
                    <input
                      type="email"
                      value={adminEmailInput}
                      onChange={(e) => setAdminEmailInput(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      Create Admin Passcode (min. 4 characters)
                    </label>
                    <input
                      type="password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="Enter new passcode"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      Confirm Passcode
                    </label>
                    <input
                      type="password"
                      value={confirmPasscode}
                      onChange={(e) => setConfirmPasscode(e.target.value)}
                      placeholder="Re-enter passcode"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold focus:outline-none"
                    />
                  </div>
                  {authError && (
                    <p className="text-xs font-bold text-red-300 bg-red-950/50 border border-red-400/40 rounded-xl px-3 py-2">
                      {authError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="btn-3d btn-3d-gold w-full py-3 rounded-xl text-sm font-bold cursor-pointer"
                  >
                    {authLoading ? 'Saving...' : 'Create Passcode & Open Dashboard'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <p className="text-xs text-sky-100 leading-relaxed">
                    Enter your Teacher Admin Passcode to collect, inspect, and download all student
                    game &amp; final quiz scores.
                  </p>
                  <div>
                    <label className="block text-xs font-bold text-sky-200 mb-1">
                      Admin Passcode
                    </label>
                    <input
                      type="password"
                      value={passcodeInput}
                      onChange={(e) => setPasscodeInput(e.target.value)}
                      placeholder="Enter Admin Passcode"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold focus:outline-none"
                    />
                  </div>
                  {authError && (
                    <p className="text-xs font-bold text-red-300 bg-red-950/50 border border-red-400/40 rounded-xl px-3 py-2">
                      {authError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={authLoading}
                    className="btn-3d btn-3d-orange w-full py-3 rounded-xl text-sm font-bold cursor-pointer"
                  >
                    {authLoading ? 'Signing In...' : 'Sign In as Teacher Admin'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* Authenticated Dashboard */
          <div className="space-y-5">
            {statusBanner && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-300 px-4 py-2.5 text-xs sm:text-sm font-semibold text-emerald-900 flex items-center justify-between gap-2">
                <span>{statusBanner}</span>
                <button
                  type="button"
                  onClick={() => setStatusBanner(null)}
                  className="text-xs font-bold underline cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            {showChangePasscode && (
              <form
                onSubmit={handleUpdatePasscode}
                className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-4 flex flex-wrap items-end gap-3"
              >
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    New Admin Passcode (min. 4 characters)
                  </label>
                  <input
                    type="password"
                    value={newPasscode}
                    onChange={(e) => setNewPasscode(e.target.value)}
                    placeholder="Enter new passcode"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-sky-300 text-sm font-semibold"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-3d btn-3d-blue px-4 py-2 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Save New Passcode
                </button>
              </form>
            )}

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-4">
                <div className="flex items-center justify-between text-sky-700 text-xs font-bold">
                  <span>TOTAL STUDENTS</span>
                  <Users className="w-4 h-4" />
                </div>
                <p className="font-mono-num text-3xl font-bold text-slate-900 mt-1">
                  {stats.total}
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Tracked across all sessions
                </p>
              </div>

              <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 p-4">
                <div className="flex items-center justify-between text-emerald-700 text-xs font-bold">
                  <span>QUIZ COMPLETED</span>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="font-mono-num text-3xl font-bold text-emerald-900 mt-1">
                  {stats.quizCompletedCount}
                  <span className="text-sm font-normal text-emerald-700 ml-1">
                    ({stats.completionPct}%)
                  </span>
                </p>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  Finished 20-question quiz
                </p>
              </div>

              <div className="rounded-2xl bg-orange-50 border-2 border-orange-200 p-4">
                <div className="flex items-center justify-between text-orange-700 text-xs font-bold">
                  <span>AVG QUIZ SCORE</span>
                  <Trophy className="w-4 h-4" />
                </div>
                <p className="font-mono-num text-3xl font-bold text-orange-700 mt-1">
                  {stats.avgQuiz}
                  <span className="text-sm text-orange-600">/100</span>
                </p>
                <p className="text-[11px] text-orange-800 mt-0.5">
                  Across completed quizzes
                </p>
              </div>

              <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 p-4">
                <div className="flex items-center justify-between text-amber-800 text-xs font-bold">
                  <span>AVG GAME STARS</span>
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                </div>
                <p className="font-mono-num text-3xl font-bold text-amber-900 mt-1">
                  {stats.avgStars}
                  <span className="text-sm text-amber-700">/15</span>
                </p>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  From 5 Game Zone missions
                </p>
              </div>
            </div>

            {/* Search, Filter & Download Bar */}
            <div className="rounded-2xl bg-sky-50/80 border border-sky-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
                <div className="relative flex-1 min-w-[180px] max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search student or class..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-white border border-sky-200 text-xs sm:text-sm font-medium focus:outline-none focus:border-sky-500"
                  />
                </div>
                <select
                  value={filterMode}
                  onChange={(e) =>
                    setFilterMode(e.target.value as 'all' | 'quiz_done' | 'in_progress')
                  }
                  className="px-3 py-2 rounded-xl bg-white border border-sky-200 text-xs font-bold text-slate-700 focus:outline-none"
                >
                  <option value="all">All Students ({records.length})</option>
                  <option value="quiz_done">Final Quiz Done ({stats.quizCompletedCount})</option>
                  <option value="in_progress">
                    In Progress ({records.length - stats.quizCompletedCount})
                  </option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={filteredRecords.length === 0}
                  onClick={() => {
                    soundEngine.playPop();
                    downloadAllActivitiesCsv(filteredRecords);
                  }}
                  className="btn-3d btn-3d-green px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Download All (.CSV)</span>
                </button>
                <button
                  type="button"
                  disabled={filteredRecords.length === 0}
                  onClick={() => {
                    soundEngine.playPop();
                    downloadAllActivitiesPng(filteredRecords, customLogoUrl);
                  }}
                  className="btn-3d btn-3d-blue px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
                >
                  <ImageDown className="w-4 h-4" />
                  <span>Score Sheet (.PNG)</span>
                </button>
                <button
                  type="button"
                  disabled={records.length === 0}
                  onClick={() => {
                    soundEngine.playClick();
                    downloadSubmissionsJson(records);
                  }}
                  className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-sky-700" />
                  <span>Backup (.JSON)</span>
                </button>
                <input
                  ref={importInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportJsonFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    importInputRef.current?.click();
                  }}
                  className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-sky-700" />
                  <span>Import (.JSON)</span>
                </button>
                {records.length > 0 && !confirmClearAll && (
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(true)}
                    className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 text-red-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </button>
                )}
                {confirmClearAll && (
                  <div className="inline-flex items-center gap-1.5 bg-red-50 border border-red-300 px-2.5 py-1 rounded-xl">
                    <span className="text-[11px] font-bold text-red-700">Confirm?</span>
                    <button
                      type="button"
                      onClick={handleClearAll}
                      className="px-2 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Yes, Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(false)}
                      className="px-2 py-1 rounded-lg bg-white text-slate-700 text-[11px] font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Detail Drawer for Selected Student */}
            {selectedStudent && (
              <div className="panel-navy-3d rounded-2xl p-5 text-white space-y-4 animate-pop-in">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-amber-300 uppercase">
                      Detailed Student Activity Report
                    </p>
                    <h3 className="text-xl font-bold">
                      {selectedStudent.studentName}{' '}
                      {selectedStudent.studentClass && selectedStudent.studentClass !== '-' && (
                        <span className="text-sm font-semibold text-sky-200">
                          (Class {selectedStudent.studentClass})
                        </span>
                      )}
                    </h3>
                    <p className="text-xs text-sky-200 mt-0.5">
                      Last Updated: {selectedStudent.updatedAt} · Pages Visited:{' '}
                      {selectedStudent.completedPages.length}/10
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(null)}
                    className="btn-3d btn-3d-white px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Close Detail
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {GAME_NAMES.map((label, idx) => {
                    const g = selectedStudent.games?.[idx + 1];
                    return (
                      <div
                        key={label}
                        className="rounded-xl bg-slate-950/50 border border-sky-400/30 p-3"
                      >
                        <p className="text-[11px] font-bold text-sky-200">{label}</p>
                        {g?.completed ? (
                          <p className="font-mono-num text-base font-bold text-amber-300 mt-1">
                            {g.score} pts · {g.stars}★
                          </p>
                        ) : (
                          <p className="text-xs text-slate-400 mt-1">Not played</p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-950/40 border border-sky-400/25 p-3 space-y-1">
                    <p className="font-bold text-amber-300">Final Quiz Topic Breakdown</p>
                    <p className="text-sky-100 leading-relaxed">
                      {selectedStudent.topicSummary || 'Final Quiz not completed yet.'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/40 border border-sky-400/25 p-3 space-y-1">
                    <p className="font-bold text-amber-300">
                      Reflection ({selectedStudent.reflectionsCount}/4) &amp; Past Story Task
                    </p>
                    <p className="text-sky-100 italic leading-relaxed">
                      {selectedStudent.pastStory
                        ? `"${selectedStudent.pastStory}"`
                        : 'No past story submitted yet.'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Complete Student Activity Table */}
            {filteredRecords.length === 0 ? (
              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-8 text-center text-sm text-slate-600">
                {records.length === 0
                  ? 'No student activities recorded yet. As students play the 5 games or finish the Final Quiz, their scores will appear here automatically.'
                  : 'No students match your current search/filter.'}
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-sky-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-900 text-white whitespace-nowrap">
                      <th className="py-3 px-3 font-bold">#</th>
                      <th className="py-3 px-3 font-bold">Student Name</th>
                      <th className="py-3 px-3 font-bold">Class</th>
                      <th className="py-3 px-3 font-bold">Pages</th>
                      <th className="py-3 px-3 font-bold">G1</th>
                      <th className="py-3 px-3 font-bold">G2</th>
                      <th className="py-3 px-3 font-bold">G3</th>
                      <th className="py-3 px-3 font-bold">G4</th>
                      <th className="py-3 px-3 font-bold">G5</th>
                      <th className="py-3 px-3 font-bold">Stars</th>
                      <th className="py-3 px-3 font-bold">Final Quiz</th>
                      <th className="py-3 px-3 font-bold">Updated</th>
                      <th className="py-3 px-3 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-100 bg-white">
                    {filteredRecords.map((rec, idx) => (
                      <tr key={rec.id} className="hover:bg-sky-50/70 whitespace-nowrap">
                        <td className="py-2.5 px-3 font-mono-num font-bold text-slate-500">
                          {idx + 1}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-slate-900 max-w-[180px] truncate">
                          {rec.studentName}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-600">
                          {rec.studentClass || '-'}
                        </td>
                        <td className="py-2.5 px-3 font-mono-num text-slate-700">
                          {rec.completedPages?.length ?? 1}/10
                        </td>
                        {[1, 2, 3, 4, 5].map((gid) => {
                          const g = rec.games?.[gid];
                          return (
                            <td key={gid} className="py-2.5 px-3 font-mono-num">
                              {g?.completed ? (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold">
                                  {g.score}
                                  <span className="text-amber-600">{g.stars}★</span>
                                </span>
                              ) : (
                                <span className="text-slate-300">-</span>
                              )}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-3 font-mono-num font-bold text-amber-700">
                          {rec.totalGameStars}/15
                        </td>
                        <td className="py-2.5 px-3 font-mono-num font-bold">
                          {rec.finalQuizScore !== null ? (
                            <span
                              className={
                                rec.finalQuizScore >= 70 ? 'text-emerald-700' : 'text-orange-600'
                              }
                            >
                              {rec.finalQuizScore}/100 ({rec.finalQuizCorrect}/20)
                            </span>
                          ) : (
                            <span className="text-slate-400 font-normal">In Progress</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500">{rec.updatedAt}</td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                soundEngine.playClick();
                                setSelectedStudent(rec);
                              }}
                              className="p-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-900 cursor-pointer"
                              title="View full details & story"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {rec.finalQuizScore !== null && (
                              <button
                                type="button"
                                onClick={() => {
                                  soundEngine.playPop();
                                  downloadCertificatePng({
                                    studentName: rec.studentName,
                                    score: rec.finalQuizScore ?? 0,
                                    correctCount: rec.finalQuizCorrect ?? 0,
                                    totalQuestions: rec.finalQuizTotal || 20,
                                    completedAt: rec.completedAt || rec.updatedAt,
                                    customLogoUrl,
                                  });
                                }}
                                className="px-2 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold cursor-pointer"
                                title="Download student certificate PNG"
                              >
                                PNG
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(rec.id)}
                              className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                              title="Delete student record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
