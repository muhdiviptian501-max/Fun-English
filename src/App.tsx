import React, { useEffect, useState } from 'react';
import {
  Home,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Music,
  Info,
  Map,
  ShieldCheck,
} from 'lucide-react';
import { JOURNEY_STOPS } from './data/mpiData';
import { SchoolCrest } from './components/SchoolCrest';
import { AboutModal } from './components/AboutModal';
import { AdminDashboardModal } from './components/AdminDashboardModal';
import { Page01Opening } from './components/pages/Page01Opening';
import { Page02Objectives } from './components/pages/Page02Objectives';
import { Page03Apperception } from './components/pages/Page03Apperception';
import { Page04Definition } from './components/pages/Page04Definition';
import { Page05GrammarForm } from './components/pages/Page05GrammarForm';
import { Page06VerbAdventure } from './components/pages/Page06VerbAdventure';
import { Page07TimeExpressions } from './components/pages/Page07TimeExpressions';
import { Page08NegativeQuestion } from './components/pages/Page08NegativeQuestion';
import { Page09GameZone, GameResult } from './components/pages/Page09GameZone';
import { Page10Evaluation } from './components/pages/Page10Evaluation';
import { soundEngine } from './utils/audio';
import {
  getOrCreateStudentSessionId,
  rotateStudentSessionId,
  syncStudentActivity,
} from './utils/activitySync';
import { getAwardTier } from './utils/exportVisuals';

const STORAGE_KEY = 'english_is_fun_mpi_session_v1';
const LOGO_STORAGE_KEY = 'english_is_fun_custom_logo_v1';

export default function App() {
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [completedPages, setCompletedPages] = useState<number[]>([1]);
  const [studentSessionId, setStudentSessionId] = useState<string>(getOrCreateStudentSessionId);
  const [studentName, setStudentName] = useState<string>('');
  const [studentClass, setStudentClass] = useState<string>('');
  const [sfxOn, setSfxOn] = useState<boolean>(true);
  const [musicOn, setMusicOn] = useState<boolean>(false);
  const [aboutOpen, setAboutOpen] = useState<boolean>(false);
  const [adminOpen, setAdminOpen] = useState<boolean>(false);
  const [mapDrawerOpen, setMapDrawerOpen] = useState<boolean>(false);
  const [syncBadge, setSyncBadge] = useState<'idle' | 'server' | 'local'>('idle');
  const [gameResults, setGameResults] = useState<Record<number, GameResult>>({});
  const [evalScore, setEvalScore] = useState<number | null>(null);
  const [evalCorrect, setEvalCorrect] = useState<number | null>(null);
  const [topicSummary, setTopicSummary] = useState<string | undefined>(undefined);
  const [evalCompletedAt, setEvalCompletedAt] = useState<string | null>(null);
  const [reflectionsCount, setReflectionsCount] = useState<number>(0);
  const [pastStory, setPastStory] = useState<string>('');
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem(LOGO_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.currentPage === 'number') setCurrentPage(parsed.currentPage);
        if (Array.isArray(parsed.completedPages)) setCompletedPages(parsed.completedPages);
        if (typeof parsed.studentName === 'string') setStudentName(parsed.studentName);
        if (typeof parsed.studentClass === 'string') setStudentClass(parsed.studentClass);
        if (parsed.gameResults && typeof parsed.gameResults === 'object') {
          setGameResults(parsed.gameResults);
        }
        if (typeof parsed.evalScore === 'number') setEvalScore(parsed.evalScore);
        if (typeof parsed.evalCorrect === 'number') setEvalCorrect(parsed.evalCorrect);
        if (typeof parsed.topicSummary === 'string') setTopicSummary(parsed.topicSummary);
        if (typeof parsed.evalCompletedAt === 'string') setEvalCompletedAt(parsed.evalCompletedAt);
        if (typeof parsed.reflectionsCount === 'number') {
          setReflectionsCount(parsed.reflectionsCount);
        }
        if (typeof parsed.pastStory === 'string') setPastStory(parsed.pastStory);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentPage,
          completedPages,
          studentName,
          studentClass,
          gameResults,
          evalScore,
          evalCorrect,
          topicSummary,
          evalCompletedAt,
          reflectionsCount,
          pastStory,
        })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [
    currentPage,
    completedPages,
    studentName,
    studentClass,
    gameResults,
    evalScore,
    evalCorrect,
    topicSummary,
    evalCompletedAt,
    reflectionsCount,
    pastStory,
  ]);

  // Sync student activity results to the Teacher Admin collector whenever meaningful activity occurs
  useEffect(() => {
    const gamesCompleted = Object.values(gameResults).filter((r) => r.completed).length;
    const totalGameStars = Object.values(gameResults).reduce((sum, r) => sum + r.stars, 0);
    const hasActivity =
      studentName.trim().length > 0 ||
      gamesCompleted > 0 ||
      evalScore !== null ||
      completedPages.length > 1 ||
      pastStory.trim().length > 0;
    if (!hasActivity) return;

    const timer = window.setTimeout(async () => {
      const now = new Date();
      const destination = await syncStudentActivity({
        id: studentSessionId,
        studentName: studentName.trim() || 'Time Explorer (Grade 8 Student)',
        studentClass: studentClass.trim() || '-',
        completedPages,
        games: gameResults,
        gamesCompleted,
        totalGameStars,
        finalQuizScore: evalScore,
        finalQuizCorrect:
          evalCorrect !== null
            ? evalCorrect
            : evalScore !== null
              ? Math.round((evalScore / 100) * 20)
              : null,
        finalQuizTotal: 20,
        awardTier: evalScore !== null ? getAwardTier(evalScore) : null,
        topicSummary,
        reflectionsCount,
        pastStory,
        completedAt: evalCompletedAt,
        updatedAt: now.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        updatedAtIso: now.toISOString(),
      });
      setSyncBadge(destination);
    }, 350);

    return () => clearTimeout(timer);
  }, [
    studentSessionId,
    studentName,
    studentClass,
    completedPages,
    gameResults,
    evalScore,
    evalCorrect,
    topicSummary,
    evalCompletedAt,
    reflectionsCount,
    pastStory,
  ]);

  useEffect(() => {
    soundEngine.setSfxEnabled(sfxOn);
  }, [sfxOn]);

  useEffect(() => {
    soundEngine.setMusicEnabled(musicOn);
  }, [musicOn]);

  const handleUpdateLogo = (url: string | null) => {
    setCustomLogoUrl(url);
    try {
      if (url) localStorage.setItem(LOGO_STORAGE_KEY, url);
      else localStorage.removeItem(LOGO_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const navigateTo = (pageId: number) => {
    const clamped = Math.max(1, Math.min(10, pageId));
    setCurrentPage(clamped);
    setCompletedPages((prev) => (prev.includes(clamped) ? prev : [...prev, clamped]));
    setMapDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveGameResult = (gameId: number, score: number, stars: number) => {
    setGameResults((prev) => {
      const existing = prev[gameId];
      return {
        ...prev,
        [gameId]: {
          completed: true,
          score: existing ? Math.max(existing.score, score) : score,
          stars: existing ? Math.max(existing.stars, stars) : stars,
        },
      };
    });
  };

  const handleResetSession = () => {
    setStudentSessionId(rotateStudentSessionId());
    setCurrentPage(1);
    setCompletedPages([1]);
    setStudentName('');
    setStudentClass('');
    setGameResults({});
    setEvalScore(null);
    setEvalCorrect(null);
    setTopicSummary(undefined);
    setEvalCompletedAt(null);
    setReflectionsCount(0);
    setPastStory('');
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const progressPercent = Math.round((completedPages.length / 10) * 100);
  const currentStop = JOURNEY_STOPS.find((s) => s.id === currentPage) ?? JOURNEY_STOPS[0];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top 3-Zone Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b-2 border-sky-200 shadow-sm no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              navigateTo(1);
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap shrink-0"
          >
            <SchoolCrest customLogoUrl={customLogoUrl} size="sm" />
            <span className="font-display text-lg sm:text-xl font-bold text-slate-900">
              ENGLISH IS FUN
            </span>
          </button>

          {/* Zone 2: Concise Single-Line Stage Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-slate-600">
            {[
              { label: 'Welcome', page: 1 },
              { label: 'Explore', page: 3 },
              { label: 'Grammar', page: 5 },
              { label: 'Verbs', page: 6 },
              { label: 'Games', page: 9 },
            ].map((link) => (
              <button
                key={link.page}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  navigateTo(link.page);
                }}
                className={`whitespace-nowrap shrink-0 cursor-pointer pb-0.5 transition-colors ${
                  currentPage === link.page
                    ? 'text-orange-600 border-b-2 border-orange-500 font-bold'
                    : 'hover:text-slate-900'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action & Teacher Admin */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setAdminOpen(true);
              }}
              className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              title="Teacher Admin Results Collector"
            >
              <ShieldCheck className="w-4 h-4 text-sky-700" />
              <span className="hidden sm:inline">Admin</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                navigateTo(10);
              }}
              className="btn-3d btn-3d-orange px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Final Quiz
            </button>
          </div>
        </div>

        {/* Workspace Progress & Audio Sub-Toolbar */}
        <div className="bg-sky-50/90 border-t border-sky-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-[200px]">
              <span className="font-mono-num text-xs font-bold text-sky-900 whitespace-nowrap">
                Page {currentStop.code}/10 · {currentStop.title}
              </span>
              <div className="flex-1 max-w-xs h-2.5 rounded-full bg-sky-200 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="font-mono-num text-xs font-bold text-slate-600 whitespace-nowrap">
                {progressPercent}%
              </span>
              {syncBadge === 'server' && (
                <span className="hidden sm:inline-block text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-lg whitespace-nowrap">
                  Synced ✓
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setMapDrawerOpen((prev) => !prev);
                }}
                className="btn-3d btn-3d-white px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Map className="w-3.5 h-3.5 text-sky-700" />
                <span>Map</span>
              </button>
              <button
                type="button"
                onClick={() => setSfxOn((s) => !s)}
                className={`btn-3d px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  sfxOn ? 'btn-3d-blue' : 'btn-3d-white'
                }`}
                title="Sound Effects On/Off"
              >
                {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                <span>SFX {sfxOn ? 'ON' : 'OFF'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMusicOn((m) => !m)}
                className={`btn-3d px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                  musicOn ? 'btn-3d-gold' : 'btn-3d-white'
                }`}
                title="Background Music On/Off"
              >
                <Music className="w-3.5 h-3.5" />
                <span>Music {musicOn ? 'ON' : 'OFF'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setAboutOpen(true);
                }}
                className="btn-3d btn-3d-white px-2.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                title="About & Download ZIP"
              >
                <Info className="w-3.5 h-3.5 text-sky-700" />
                <span>About</span>
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible 10-Page Quick Map Drawer */}
        {mapDrawerOpen && (
          <div className="bg-white border-t border-sky-200 shadow-lg">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
              {JOURNEY_STOPS.map((stop) => (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    navigateTo(stop.id);
                  }}
                  className={`p-2 rounded-xl text-left text-xs font-bold cursor-pointer transition-colors ${
                    currentPage === stop.id
                      ? 'bg-orange-500 text-white'
                      : completedPages.includes(stop.id)
                        ? 'bg-emerald-100 text-emerald-900 hover:bg-emerald-200'
                        : 'bg-sky-50 text-slate-700 hover:bg-sky-100'
                  }`}
                >
                  <div className="font-mono-num text-[10px] opacity-80">{stop.code}</div>
                  <div className="truncate">{stop.title}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Main 16:9 Friendly Learning Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {currentPage === 1 && (
          <Page01Opening
            studentName={studentName}
            onChangeStudentName={setStudentName}
            studentClass={studentClass}
            onChangeStudentClass={setStudentClass}
            onStart={() => navigateTo(2)}
            onOpenAbout={() => setAboutOpen(true)}
            onResetSession={handleResetSession}
            customLogoUrl={customLogoUrl}
          />
        )}
        {currentPage === 2 && (
          <Page02Objectives
            completedPages={completedPages}
            onNavigatePage={navigateTo}
            onNext={() => navigateTo(3)}
          />
        )}
        {currentPage === 3 && <Page03Apperception onNext={() => navigateTo(4)} />}
        {currentPage === 4 && <Page04Definition onNext={() => navigateTo(5)} />}
        {currentPage === 5 && <Page05GrammarForm onNext={() => navigateTo(6)} />}
        {currentPage === 6 && <Page06VerbAdventure onNext={() => navigateTo(7)} />}
        {currentPage === 7 && <Page07TimeExpressions onNext={() => navigateTo(8)} />}
        {currentPage === 8 && <Page08NegativeQuestion onNext={() => navigateTo(9)} />}
        {currentPage === 9 && (
          <Page09GameZone
            studentName={studentName}
            onChangeStudentName={setStudentName}
            studentClass={studentClass}
            onChangeStudentClass={setStudentClass}
            gameResults={gameResults}
            onSaveGameResult={handleSaveGameResult}
            onNext={() => navigateTo(10)}
          />
        )}
        {currentPage === 10 && (
          <Page10Evaluation
            studentName={studentName}
            onChangeStudentName={setStudentName}
            studentClass={studentClass}
            onChangeStudentClass={setStudentClass}
            gameResults={gameResults}
            customLogoUrl={customLogoUrl}
            evalScore={evalScore}
            onSaveEvalScore={setEvalScore}
            onSaveEvalDetails={(details) => {
              setEvalScore(details.score);
              setEvalCorrect(details.correctCount);
              setTopicSummary(details.topicSummary);
              setEvalCompletedAt(details.completedAt);
            }}
            onSaveReflectionsCount={setReflectionsCount}
            onSavePastStory={setPastStory}
          />
        )}
      </main>

      {/* Persistent Bottom Navigation & Credit Footer */}
      <footer className="bg-white/85 border-t-2 border-sky-200 py-4 px-4 sm:px-6 no-print">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Page Controls: HOME, PREVIOUS, NEXT */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                navigateTo(1);
              }}
              className="btn-3d btn-3d-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Home className="w-4 h-4 text-sky-700" />
              <span>HOME</span>
            </button>

            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => {
                soundEngine.playClick();
                navigateTo(currentPage - 1);
              }}
              className="btn-3d btn-3d-white px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>PREVIOUS</span>
            </button>

            <button
              type="button"
              disabled={currentPage >= 10}
              onClick={() => {
                soundEngine.playClick();
                navigateTo(currentPage + 1);
              }}
              className="btn-3d btn-3d-blue px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1 disabled:opacity-45 cursor-pointer"
            >
              <span>NEXT</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Required Credit + SMPN 5 Jember Emblem */}
          <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-700">
            <SchoolCrest customLogoUrl={customLogoUrl} size="sm" />
            <div>
              <span className="font-bold text-slate-900">Designed by Azmi Viptian</span>
              <span className="mx-2 text-slate-400" aria-hidden="true">·</span>
              <span>SMPN 5 Jember</span>
            </div>
          </div>
        </div>
      </footer>

      <AboutModal
        isOpen={aboutOpen}
        onClose={() => setAboutOpen(false)}
        customLogoUrl={customLogoUrl}
        onUpdateLogo={handleUpdateLogo}
      />

      <AdminDashboardModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        customLogoUrl={customLogoUrl}
      />
    </div>
  );
}
