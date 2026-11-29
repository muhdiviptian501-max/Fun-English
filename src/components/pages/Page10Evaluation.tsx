import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Printer,
  Download,
  Star,
  Trophy,
  Sparkles,
  ImageDown,
  FileSpreadsheet,
  Users,
  Trash2,
} from 'lucide-react';
import { ASSETS, EVALUATION_QUESTIONS, EvalCategory, EvalQuestion } from '../../data/mpiData';
import { GuideHelper } from '../GuideHelper';
import { SchoolCrest } from '../SchoolCrest';
import { GameResult } from './Page09GameZone';
import { soundEngine, speakEnglish } from '../../utils/audio';
import { downloadMpiZipPackage } from '../../utils/zipExporter';
import {
  StudentRecapRecord,
  downloadCertificatePng,
  downloadRecapCsv,
  downloadRecapPng,
  getAwardTier,
} from '../../utils/exportVisuals';

interface Page10EvaluationProps {
  studentName: string;
  onChangeStudentName: (name: string) => void;
  studentClass: string;
  onChangeStudentClass: (cls: string) => void;
  gameResults: Record<number, GameResult>;
  customLogoUrl: string | null;
  evalScore: number | null;
  onSaveEvalScore: (score: number) => void;
  onSaveEvalDetails?: (details: {
    score: number;
    correctCount: number;
    topicSummary: string;
    completedAt: string;
  }) => void;
  onSaveReflectionsCount?: (count: number) => void;
  onSavePastStory?: (story: string) => void;
}

interface ShuffledQuestion extends EvalQuestion {
  shuffledOptions: string[];
}

const RECAP_STORAGE_KEY = 'english_is_fun_student_recap_v1';

const CATEGORIES: EvalCategory[] = [
  'Definition & Examples',
  'The Form',
  'Regular Verbs',
  'Irregular Verbs',
  'Time Expressions',
  'Negative & Question',
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadRecapRecords(): StudentRecapRecord[] {
  try {
    const raw = localStorage.getItem(RECAP_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export const Page10Evaluation: React.FC<Page10EvaluationProps> = ({
  studentName,
  onChangeStudentName,
  studentClass,
  onChangeStudentClass,
  gameResults,
  customLogoUrl,
  evalScore,
  onSaveEvalScore,
  onSaveEvalDetails,
  onSaveReflectionsCount,
  onSavePastStory,
}) => {
  const [attemptSeed, setAttemptSeed] = useState(1);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizCompleted, setQuizCompleted] = useState(evalScore !== null);
  const [activeRecapId, setActiveRecapId] = useState<string | null>(null);
  const [recapRecords, setRecapRecords] = useState<StudentRecapRecord[]>(loadRecapRecords);
  const [showRecapPanel, setShowRecapPanel] = useState(false);

  const [reflections, setReflections] = useState<string[]>([]);
  const [myPastStory, setMyPastStory] = useState('');
  const [storySaved, setStorySaved] = useState(false);

  const questions: ShuffledQuestion[] = useMemo(() => {
    return shuffle(EVALUATION_QUESTIONS).map((q) => ({
      ...q,
      shuffledOptions: shuffle([...q.options]),
    }));
  }, [attemptSeed]);

  const currentQ = questions[currentIdx];
  const selectedForCurrent = currentQ ? answers[currentQ.id] : undefined;

  const correctCount = questions.filter(
    (q) => answers[q.id] === q.correctAnswer
  ).length;
  const computedScore = Math.round((correctCount / 20) * 100);
  const displayScore =
    quizCompleted && Object.keys(answers).length === 20
      ? computedScore
      : evalScore ?? computedScore;

  const completedGamesCount = Object.values(gameResults).filter((r) => r.completed).length;
  const totalGameStars = Object.values(gameResults).reduce((sum, r) => sum + r.stars, 0);

  const persistRecap = (nextList: StudentRecapRecord[]) => {
    setRecapRecords(nextList);
    try {
      localStorage.setItem(RECAP_STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // Ignore storage write errors
    }
  };

  const categoryBreakdown = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const catQuestions = questions.filter((q) => q.category === cat);
      const catCorrect = catQuestions.filter((q) => answers[q.id] === q.correctAnswer).length;
      return {
        category: cat,
        correct: catCorrect,
        total: catQuestions.length,
      };
    });
  }, [questions, answers]);

  const handleSelectOption = (opt: string) => {
    if (!currentQ || selectedForCurrent !== undefined) return;
    const nextAnswers = { ...answers, [currentQ.id]: opt };
    setAnswers(nextAnswers);

    if (opt === currentQ.correctAnswer) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    if (currentIdx + 1 >= questions.length) {
      const finalCorrect = questions.filter((q) => answers[q.id] === q.correctAnswer).length;
      const finalScore = Math.round((finalCorrect / 20) * 100);
      const topicSummary = CATEGORIES.map((cat) => {
        const catQs = questions.filter((q) => q.category === cat);
        const catOk = catQs.filter((q) => answers[q.id] === q.correctAnswer).length;
        return `${cat}: ${catOk}/${catQs.length}`;
      }).join(' | ');

      const completedAtLabel = new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const newRecord: StudentRecapRecord = {
        id: `${Date.now()}`,
        studentName: studentName.trim() || 'Time Explorer (Grade 8 Student)',
        score: finalScore,
        correctCount: finalCorrect,
        totalQuestions: 20,
        gamesCompleted: completedGamesCount,
        gameStars: totalGameStars,
        awardTier: getAwardTier(finalScore),
        completedAt: completedAtLabel,
        topicSummary,
      };

      const nextList = [newRecord, ...recapRecords];
      persistRecap(nextList);
      setActiveRecapId(newRecord.id);
      setQuizCompleted(true);
      setShowRecapPanel(true);
      onSaveEvalScore(finalScore);
      onSaveEvalDetails?.({
        score: finalScore,
        correctCount: finalCorrect,
        topicSummary,
        completedAt: completedAtLabel,
      });
      soundEngine.playVictory();
      speakEnglish('Congratulations! Keep learning and practice! You can do it!');
    } else {
      setCurrentIdx((i) => i + 1);
    }
  };

  const handleStudentNameEdit = (nextName: string) => {
    onChangeStudentName(nextName);
    if (activeRecapId) {
      const updated = recapRecords.map((rec) =>
        rec.id === activeRecapId
          ? { ...rec, studentName: nextName.trim() || 'Time Explorer (Grade 8 Student)' }
          : rec
      );
      persistRecap(updated);
    }
  };

  const handleDeleteRecord = (id: string) => {
    soundEngine.playClick();
    persistRecap(recapRecords.filter((r) => r.id !== id));
  };

  const handleClearAllRecaps = () => {
    soundEngine.playClick();
    persistRecap([]);
  };

  const handleRetake = () => {
    soundEngine.playTimeWarp();
    setAttemptSeed((s) => s + 1);
    setCurrentIdx(0);
    setAnswers({});
    setActiveRecapId(null);
    setQuizCompleted(false);
  };

  const toggleReflection = (item: string) => {
    soundEngine.playPop();
    const next = reflections.includes(item)
      ? reflections.filter((x) => x !== item)
      : [...reflections, item];
    setReflections(next);
    onSaveReflectionsCount?.(next.length);
  };

  const hasBronze = quizCompleted || completedGamesCount >= 1;
  const hasSilver = displayScore >= 70 || completedGamesCount >= 3;
  const hasGold = displayScore >= 85;
  const hasTrophy = quizCompleted && displayScore >= 60;

  const activeCorrectForCert =
    Object.keys(answers).length === 20
      ? correctCount
      : Math.round((displayScore / 100) * 20);

  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="This is your Final Challenge! Answer all 20 questions, download your Certificate as a PNG, and view the Student Recap!"
        tipEn="Teachers and students can download the Student Evaluation Recap as CSV (Excel) or PNG."
      />

      {/* Quick Toggle Bar for Teacher Recap even while quiz is active */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="text-xs sm:text-sm font-semibold text-slate-700">
          Recorded Student Attempts: <strong className="font-mono-num text-sky-900">{recapRecords.length}</strong>
        </div>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setShowRecapPanel((p) => !p);
          }}
          className="btn-3d btn-3d-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Users className="w-4 h-4 text-sky-700" />
          <span>{showRecapPanel ? 'Hide Student Recap' : 'View Student Recap'}</span>
        </button>
      </div>

      {/* Section 1: 20-Question Final Evaluation */}
      {!quizCompleted ? (
        <div className="card-3d rounded-3xl p-5 sm:p-8 space-y-5">
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 flex flex-wrap items-center gap-3">
            <span className="text-xs font-bold text-sky-900 shrink-0">
              Student Identity:
            </span>
            <input
              type="text"
              value={studentName}
              onChange={(e) => handleStudentNameEdit(e.target.value)}
              placeholder="Your Full Name (e.g. Andi Pratama)"
              className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-white border border-sky-200 focus:border-sky-500 focus:outline-none text-xs sm:text-sm font-semibold text-slate-900"
            />
            <input
              type="text"
              value={studentClass}
              onChange={(e) => onChangeStudentClass(e.target.value)}
              placeholder="Class (e.g. 8A)"
              className="w-28 px-3 py-1.5 rounded-xl bg-white border border-sky-200 focus:border-sky-500 focus:outline-none text-xs sm:text-sm font-semibold text-slate-900 text-center"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                Final Challenge · 20-Question Evaluation
              </p>
              <h2 className="text-2xl font-bold text-slate-900">
                Test Your Simple Past Tense Mastery
              </h2>
            </div>
            <div className="text-right">
              <span className="font-mono-num text-sm font-bold text-sky-900 bg-sky-100 border border-sky-200 px-3.5 py-1.5 rounded-xl">
                Question {currentIdx + 1} / 20
              </span>
            </div>
          </div>

          <div className="w-full h-3 rounded-full bg-sky-100 border border-sky-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sky-500 via-amber-400 to-emerald-500 transition-all duration-300"
              style={{ width: `${((currentIdx + (selectedForCurrent ? 1 : 0)) / 20) * 100}%` }}
            />
          </div>

          {currentQ && (
            <div className="space-y-4">
              <div className="panel-navy-3d rounded-2xl p-5 sm:p-6 text-white space-y-2">
                <p className="text-xs font-bold text-amber-300">
                  Topic: {currentQ.category}
                </p>
                <p className="text-lg sm:text-xl font-bold leading-snug">
                  {currentIdx + 1}. {currentQ.question}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentQ.shuffledOptions.map((opt, idx) => {
                  const letter = ['A', 'B', 'C', 'D'][idx];
                  let btnStyle = 'btn-3d-white';
                  if (selectedForCurrent !== undefined) {
                    if (opt === currentQ.correctAnswer) {
                      btnStyle = 'btn-3d-green';
                    } else if (opt === selectedForCurrent) {
                      btnStyle = 'bg-red-500 text-white border-2 border-red-200';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={selectedForCurrent !== undefined}
                      onClick={() => handleSelectOption(opt)}
                      className={`btn-3d text-left p-4 rounded-2xl text-sm sm:text-base font-bold flex items-center gap-3 cursor-pointer ${btnStyle}`}
                    >
                      <span className="font-mono-num w-7 h-7 rounded-lg bg-black/10 flex items-center justify-center text-xs font-bold shrink-0">
                        {letter}
                      </span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {selectedForCurrent !== undefined && (
                <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-pop-in">
                  <div className="flex items-start gap-2.5">
                    {selectedForCurrent === currentQ.correctAnswer ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div className="text-xs sm:text-sm text-slate-900">
                      <p className="font-bold">
                        {selectedForCurrent === currentQ.correctAnswer
                          ? 'Correct Answer!'
                          : `Not quite. Correct answer: ${currentQ.correctAnswer}`}
                      </p>
                      <p className="text-slate-700 mt-0.5">{currentQ.explanation}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="btn-3d btn-3d-orange px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shrink-0"
                  >
                    <span>
                      {currentIdx + 1 >= 20 ? 'Finish & View Score' : 'Next Question'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Score & Trophy Banner */}
          <div className="panel-navy-3d rounded-3xl p-6 sm:p-8 text-white">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-4 flex flex-col items-center text-center">
                <div className="w-44 h-44 rounded-3xl overflow-hidden border-4 border-amber-300 shadow-2xl bg-slate-900 animate-float-slow">
                  <img
                    src={ASSETS.explorerTrophy}
                    alt="3D Golden Explorer Trophy"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <p className="text-xs font-bold text-amber-300 mt-3">
                  {hasTrophy ? 'EXPLORER TROPHY UNLOCKED!' : 'KEEP PRACTICING FOR TROPHY!'}
                </p>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                      Evaluation Result · You Are a Time Explorer!
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-bold mt-1">
                      Final Score:{' '}
                      <span className="font-mono-num text-amber-300">{displayScore}</span> / 100
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleRetake}
                    className="btn-3d btn-3d-orange px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Retake 20-Question Quiz</span>
                  </button>
                </div>

                {Object.keys(answers).length === 20 && (
                  <div className="space-y-2">
                    <p className="text-sm text-sky-100">
                      Correct Answers:{' '}
                      <strong className="font-mono-num">{correctCount}</strong> out of 20 questions
                      (Score = ({correctCount} / 20) × 100 = {displayScore}).
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {categoryBreakdown.map((item) => (
                        <div
                          key={item.category}
                          className="rounded-xl bg-slate-950/40 border border-sky-400/30 px-3 py-1.5 text-xs flex items-center justify-between gap-2"
                        >
                          <span className="truncate text-sky-100">{item.category}</span>
                          <strong className="font-mono-num text-amber-300 shrink-0">
                            {item.correct}/{item.total}
                          </strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  {[
                    {
                      name: 'Bronze Star',
                      desc: 'Starter Stage',
                      unlocked: hasBronze,
                      icon: Star,
                      color: 'text-amber-600',
                    },
                    {
                      name: 'Silver Star',
                      desc: 'Score ≥ 70',
                      unlocked: hasSilver,
                      icon: Star,
                      color: 'text-slate-300',
                    },
                    {
                      name: 'Gold Star',
                      desc: 'Score ≥ 85',
                      unlocked: hasGold,
                      icon: Award,
                      color: 'text-amber-300',
                    },
                    {
                      name: 'Explorer Trophy',
                      desc: 'Mission Clear',
                      unlocked: hasTrophy,
                      icon: Trophy,
                      color: 'text-yellow-300',
                    },
                  ].map((badge) => {
                    const Icon = badge.icon;
                    return (
                      <div
                        key={badge.name}
                        className={`rounded-2xl p-3 border text-center transition-all ${
                          badge.unlocked
                            ? 'bg-sky-900/70 border-amber-300/70 shadow-md'
                            : 'bg-slate-900/50 border-slate-700 opacity-50'
                        }`}
                      >
                        <Icon className={`w-6 h-6 mx-auto ${badge.color}`} />
                        <p className="text-xs font-bold mt-1">{badge.name}</p>
                        <p className="text-[11px] text-sky-200">{badge.desc}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-2xl bg-emerald-500/20 border border-emerald-300/40 p-3.5 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
                    <span className="text-sm sm:text-base font-bold text-white">
                      Keep Learning and Practice! You Can Do It!
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Printable & PNG-Downloadable Explorer Certificate */}
          <div className="card-3d rounded-3xl p-6 sm:p-8 border-4 border-amber-400 bg-gradient-to-br from-white via-sky-50 to-amber-50 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-200 pb-4">
              <div className="flex items-center gap-3">
                <SchoolCrest customLogoUrl={customLogoUrl} size="lg" />
                <div>
                  <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                    Certificate of Achievement
                  </p>
                  <h3 className="text-2xl font-bold text-slate-900">
                    ENGLISH IS FUN — Time Explorer Award
                  </h3>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    downloadCertificatePng({
                      studentName,
                      score: displayScore,
                      correctCount: activeCorrectForCert,
                      totalQuestions: 20,
                      customLogoUrl,
                    });
                  }}
                  className="btn-3d btn-3d-green px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ImageDown className="w-4 h-4" />
                  <span>Download Certificate (.PNG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    window.print();
                  }}
                  className="btn-3d btn-3d-blue px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    downloadMpiZipPackage();
                  }}
                  className="btn-3d btn-3d-orange px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .ZIP</span>
                </button>
              </div>
            </div>

            <div className="text-center space-y-3 py-2">
              <p className="text-sm text-slate-600">This award is proudly presented to:</p>
              <div className="max-w-lg mx-auto grid grid-cols-1 sm:grid-cols-3 gap-2 no-print">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => handleStudentNameEdit(e.target.value)}
                  placeholder="Enter Full Student Name"
                  className="sm:col-span-2 w-full text-center px-4 py-2 rounded-xl bg-white border-2 border-amber-300 font-bold text-slate-900 text-lg focus:outline-none focus:border-sky-500"
                />
                <input
                  type="text"
                  value={studentClass}
                  onChange={(e) => onChangeStudentClass(e.target.value)}
                  placeholder="Class (e.g. 8A)"
                  className="w-full text-center px-3 py-2 rounded-xl bg-white border-2 border-amber-300 font-bold text-slate-900 text-lg focus:outline-none focus:border-sky-500"
                />
              </div>
              <p className="text-3xl font-bold text-slate-900">
                {studentName.trim() || 'Time Explorer (Grade 8 Student)'}
              </p>
              <p className="text-sm text-slate-700 max-w-xl mx-auto">
                For successfully completing the <strong>Simple Past Tense</strong> adventure in{' '}
                <strong>ENGLISH IS FUN</strong> with a final evaluation score of{' '}
                <strong className="font-mono-num text-orange-600">{displayScore}/100</strong>.
              </p>
              <p className="text-base font-bold text-emerald-700 pt-1">
                &ldquo;Keep Learning and Practice! You Can Do It!&rdquo;
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-amber-200 pt-4 text-xs font-semibold text-slate-600">
              <span>SMPN 5 Jember · Grade 8 English</span>
              <span>Designed by Azmi Viptian</span>
            </div>
          </div>

          {/* Section 3: Deep Learning Reflection & Personal Story */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 no-print">
            <div className="card-3d rounded-3xl p-6 space-y-4">
              <h3 className="text-xl font-bold text-slate-900">
                Learning Reflection
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Check the skills you have mastered on your time travel journey:
              </p>
              <div className="space-y-2.5">
                {[
                  'I understand the meaning and purpose of Simple Past Tense.',
                  'I can use the Subject + Verb 2 pattern in positive sentences.',
                  'I can tell the difference between Regular Verbs (+ed) and Irregular Verbs.',
                  'I remember to always use Verb 1 after did or didn’t.',
                ].map((item) => {
                  const checked = reflections.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleReflection(item)}
                      className={`w-full text-left p-3 rounded-2xl border-2 text-xs sm:text-sm font-semibold flex items-center gap-3 cursor-pointer transition-colors ${
                        checked
                          ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                          : 'bg-sky-50 border-sky-200 text-slate-800 hover:bg-sky-100'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-5 h-5 shrink-0 ${
                          checked ? 'text-emerald-600' : 'text-slate-300'
                        }`}
                      />
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="card-3d rounded-3xl p-6 space-y-4">
              <h3 className="text-xl font-bold text-slate-900">
                Meaningful Task: Share Your Own Past Story!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Write 1–2 Simple Past Tense sentences about what you did yesterday or last weekend:
              </p>
              <textarea
                rows={3}
                value={myPastStory}
                onChange={(e) => {
                  setMyPastStory(e.target.value);
                  setStorySaved(false);
                }}
                placeholder="Example: Yesterday, I played football with my friends. Last week, I ate ice cream."
                className="w-full p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 focus:border-sky-500 focus:outline-none text-sm font-medium text-slate-900"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!myPastStory.trim()) return;
                    soundEngine.playCorrect();
                    setStorySaved(true);
                    onSavePastStory?.(myPastStory.trim());
                    speakEnglish(myPastStory);
                  }}
                  className="btn-3d btn-3d-blue px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Save &amp; Listen to My Story
                </button>
                {storySaved && (
                  <span className="text-xs font-bold text-emerald-700">
                    ✓ Awesome! Your story is saved in your Time Explorer Journal!
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Section 4: Downloadable Student Evaluation Recap Table */}
      {(showRecapPanel || quizCompleted) && (
        <div className="card-3d rounded-3xl p-6 space-y-4 no-print animate-pop-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl panel-navy-3d flex items-center justify-center shrink-0">
                <Users className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Student Evaluation Results Recap
                </h3>
                <p className="text-xs sm:text-sm text-slate-600">
                  Summary of students who completed the 20-question Final Quiz on this device.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={recapRecords.length === 0}
                onClick={() => {
                  soundEngine.playPop();
                  downloadRecapCsv(recapRecords);
                }}
                className="btn-3d btn-3d-green px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Download Recap (.CSV)</span>
              </button>
              <button
                type="button"
                disabled={recapRecords.length === 0}
                onClick={() => {
                  soundEngine.playPop();
                  downloadRecapPng(recapRecords, customLogoUrl);
                }}
                className="btn-3d btn-3d-blue px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-45 cursor-pointer"
              >
                <ImageDown className="w-4 h-4" />
                <span>Download Recap (.PNG)</span>
              </button>
              {recapRecords.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearAllRecaps}
                  className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              )}
            </div>
          </div>

          {recapRecords.length === 0 ? (
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-6 text-center text-sm text-slate-600">
              No completed student quiz attempts recorded yet. Finish the 20-question Final Quiz
              to automatically record a result here.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-sky-200">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-900 text-white">
                    <th className="py-3 px-4 font-bold">No</th>
                    <th className="py-3 px-4 font-bold">Student Name</th>
                    <th className="py-3 px-4 font-bold">Completed At</th>
                    <th className="py-3 px-4 font-bold">Correct</th>
                    <th className="py-3 px-4 font-bold">Score</th>
                    <th className="py-3 px-4 font-bold">Games</th>
                    <th className="py-3 px-4 font-bold">Award Tier</th>
                    <th className="py-3 px-4 font-bold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sky-100 bg-white">
                  {recapRecords.map((rec, idx) => (
                    <tr key={rec.id} className="hover:bg-sky-50/70">
                      <td className="py-3 px-4 font-mono-num font-bold text-slate-600">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        {rec.studentName}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {rec.completedAt}
                      </td>
                      <td className="py-3 px-4 font-mono-num font-bold text-slate-800">
                        {rec.correctCount}/{rec.totalQuestions}
                      </td>
                      <td
                        className={`py-3 px-4 font-mono-num font-bold ${
                          rec.score >= 70 ? 'text-emerald-700' : 'text-orange-600'
                        }`}
                      >
                        {rec.score}/100
                      </td>
                      <td className="py-3 px-4 font-mono-num text-slate-700 whitespace-nowrap">
                        {rec.gamesCompleted}/5 ({rec.gameStars}★)
                      </td>
                      <td className="py-3 px-4 font-semibold text-sky-900">
                        {rec.awardTier}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              soundEngine.playPop();
                              downloadCertificatePng({
                                studentName: rec.studentName,
                                score: rec.score,
                                correctCount: rec.correctCount,
                                totalQuestions: rec.totalQuestions,
                                completedAt: rec.completedAt,
                                customLogoUrl,
                              });
                            }}
                            className="px-2.5 py-1 rounded-lg bg-emerald-100 hover:bg-emerald-200 text-emerald-900 text-xs font-bold cursor-pointer"
                            title="Download student's certificate as PNG"
                          >
                            PNG
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteRecord(rec.id)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer"
                            title="Delete record"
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
  );
};
