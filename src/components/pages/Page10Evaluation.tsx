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
} from 'lucide-react';
import { ASSETS, EVALUATION_QUESTIONS, EvalQuestion } from '../../data/mpiData';
import { GuideHelper } from '../GuideHelper';
import { SchoolCrest } from '../SchoolCrest';
import { GameResult } from './Page09GameZone';
import { soundEngine, speakEnglish } from '../../utils/audio';
import { downloadMpiZipPackage } from '../../utils/zipExporter';

interface Page10EvaluationProps {
  studentName: string;
  onChangeStudentName: (name: string) => void;
  gameResults: Record<number, GameResult>;
  customLogoUrl: string | null;
  evalScore: number | null;
  onSaveEvalScore: (score: number) => void;
}

interface ShuffledQuestion extends EvalQuestion {
  shuffledOptions: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const Page10Evaluation: React.FC<Page10EvaluationProps> = ({
  studentName,
  onChangeStudentName,
  gameResults,
  customLogoUrl,
  evalScore,
  onSaveEvalScore,
}) => {
  const [attemptSeed, setAttemptSeed] = useState(1);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizCompleted, setQuizCompleted] = useState(evalScore !== null);

  // Deep Learning Reflection states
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
      setQuizCompleted(true);
      onSaveEvalScore(finalScore);
      soundEngine.playVictory();
      speakEnglish('Congratulations! Keep learning and practice! You can do it!');
    } else {
      setCurrentIdx((i) => i + 1);
    }
  };

  const handleRetake = () => {
    soundEngine.playTimeWarp();
    setAttemptSeed((s) => s + 1);
    setCurrentIdx(0);
    setAnswers({});
    setQuizCompleted(false);
  };

  const toggleReflection = (item: string) => {
    soundEngine.playPop();
    setReflections((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const hasBronze = quizCompleted || completedGamesCount >= 1;
  const hasSilver = displayScore >= 70 || completedGamesCount >= 3;
  const hasGold = displayScore >= 85;
  const hasTrophy = quizCompleted && displayScore >= 60;

  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="This is your Final Challenge! Answer all 20 questions carefully, reflect on your learning, and claim your Time Explorer Trophy!"
        messageId="Inilah Tantangan Terakhir! Jawab seluruh 20 soal evaluasi dengan cermat, isi refleksi pengalaman belajarmu, dan raih Trofi serta Sertifikat Time Explorer!"
      />

      {/* Section 1: 20-Question Final Evaluation */}
      {!quizCompleted ? (
        <div className="card-3d rounded-3xl p-5 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                Final Challenge · Evaluasi 20 Soal
              </p>
              <h2 className="text-2xl font-bold text-slate-900">
                Uji Pemahaman Simple Past Tense
              </h2>
            </div>
            <div className="text-right">
              <span className="font-mono-num text-sm font-bold text-sky-900 bg-sky-100 border border-sky-200 px-3.5 py-1.5 rounded-xl">
                Soal {currentIdx + 1} / 20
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
                  Topik: {currentQ.category}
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
                          ? 'Jawaban Benar!'
                          : `Belum tepat. Kunci jawaban: ${currentQ.correctAnswer}`}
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
                      {currentIdx + 1 >= 20 ? 'Selesai & Lihat Nilai' : 'Soal Berikutnya'}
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
                      Hasil Evaluasi Akhir · You Are a Time Explorer!
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-bold mt-1">
                      Nilai Akhir:{' '}
                      <span className="font-mono-num text-amber-300">{displayScore}</span> / 100
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleRetake}
                    className="btn-3d btn-3d-orange px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Ulangi Kuis 20 Soal</span>
                  </button>
                </div>

                {Object.keys(answers).length === 20 && (
                  <p className="text-sm text-sky-100">
                    Jawaban Benar:{' '}
                    <strong className="font-mono-num">{correctCount}</strong> dari 20 soal
                    (Rumus: ({correctCount} / 20) × 100 = {displayScore}).
                  </p>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                  {[
                    {
                      name: 'Bronze Star',
                      desc: 'Tahap Awal',
                      unlocked: hasBronze,
                      icon: Star,
                      color: 'text-amber-600',
                    },
                    {
                      name: 'Silver Star',
                      desc: 'Nilai ≥ 70',
                      unlocked: hasSilver,
                      icon: Star,
                      color: 'text-slate-300',
                    },
                    {
                      name: 'Gold Star',
                      desc: 'Nilai ≥ 85',
                      unlocked: hasGold,
                      icon: Award,
                      color: 'text-amber-300',
                    },
                    {
                      name: 'Explorer Trophy',
                      desc: 'Tuntas Misi',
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

          {/* Section 2: Deep Learning Reflection & Personal Story */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-3d rounded-3xl p-6 space-y-4">
              <h3 className="text-xl font-bold text-slate-900">
                Refleksi Pembelajaran Mendalam
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Centang hal-hal yang sudah kamu kuasai setelah menjelajahi waktu:
              </p>
              <div className="space-y-2.5">
                {[
                  'Saya memahami pengertian dan fungsi Simple Past Tense.',
                  'Saya dapat menggunakan pola Subject + Verb 2 pada kalimat positif.',
                  'Saya bisa membedakan Regular Verbs (+ed) dan Irregular Verbs.',
                  'Saya ingat bahwa setelah did / didn’t harus memakai Verb 1.',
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
                Meaningful Task: Ceritakan Pengalaman Masa Lalumu!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600">
                Tulis 1–2 kalimat Simple Past Tense tentang kegiatanmu kemarin atau liburan lalu:
              </p>
              <textarea
                rows={3}
                value={myPastStory}
                onChange={(e) => {
                  setMyPastStory(e.target.value);
                  setStorySaved(false);
                }}
                placeholder="Contoh: Yesterday, I played football with my friends. Last week, I ate ice cream."
                className="w-full p-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 focus:border-sky-500 focus:outline-none text-sm font-medium text-slate-900"
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!myPastStory.trim()) return;
                    soundEngine.playCorrect();
                    setStorySaved(true);
                    speakEnglish(myPastStory);
                  }}
                  className="btn-3d btn-3d-blue px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
                >
                  Simpan & Dengarkan Ceritaku
                </button>
                {storySaved && (
                  <span className="text-xs font-bold text-emerald-700">
                    ✓ Hebat! Pengalamanmu tersimpan di Time Explorer Journal!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Printable Explorer Certificate */}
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
                    soundEngine.playClick();
                    window.print();
                  }}
                  className="btn-3d btn-3d-blue px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Sertifikat</span>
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
                  <span>Download Paket .ZIP</span>
                </button>
              </div>
            </div>

            <div className="text-center space-y-3 py-2">
              <p className="text-sm text-slate-600">Penghargaan ini diberikan kepada:</p>
              <div className="max-w-md mx-auto no-print">
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => onChangeStudentName(e.target.value)}
                  placeholder="Ketik Nama Lengkap Siswa"
                  className="w-full text-center px-4 py-2 rounded-xl bg-white border-2 border-amber-300 font-bold text-slate-900 text-lg focus:outline-none focus:border-sky-500"
                />
              </div>
              <p className="text-3xl font-bold text-slate-900">
                {studentName.trim() || 'Time Explorer (Siswa Kelas VIII)'}
              </p>
              <p className="text-sm text-slate-700 max-w-xl mx-auto">
                Telah menyelesaikan petualangan belajar <strong>Simple Past Tense</strong> pada
                Media Pembelajaran Interaktif <strong>ENGLISH IS FUN</strong> dengan perolehan nilai
                evaluasi <strong className="font-mono-num text-orange-600">{displayScore}/100</strong>.
              </p>
              <p className="text-base font-bold text-emerald-700 pt-1">
                &ldquo;Keep Learning and Practice! You Can Do It!&rdquo;
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-amber-200 pt-4 text-xs font-semibold text-slate-600">
              <span>SMPN 5 Jember · Bahasa Inggris Kelas VIII</span>
              <span>Designed by Azmi Viptian</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
