import React, { useState } from 'react';
import { Volume2, ArrowRight, CheckCircle2, HelpCircle, RotateCcw } from 'lucide-react';
import { VERB_ITEMS, VerbItem } from '../../data/mpiData';
import { GuideHelper } from '../GuideHelper';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Page06VerbAdventureProps {
  onNext: () => void;
}

const MINI_MATCH_QUIZ = [
  { v1: 'play', options: ['played', 'plaied', 'went'], answer: 'played' },
  { v1: 'go', options: ['goed', 'went', 'saw'], answer: 'went' },
  { v1: 'watch', options: ['watched', 'watcht', 'took'], answer: 'watched' },
  { v1: 'see', options: ['seed', 'saw', 'visited'], answer: 'saw' },
  { v1: 'visit', options: ['visited', 'visitted', 'went'], answer: 'visited' },
  { v1: 'take', options: ['taked', 'took', 'played'], answer: 'took' },
];

export const Page06VerbAdventure: React.FC<Page06VerbAdventureProps> = ({ onNext }) => {
  const [showEnrichment, setShowEnrichment] = useState(false);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});

  const regularVerbs = VERB_ITEMS.filter(
    (v) => v.type === 'regular' && (showEnrichment || v.isCore)
  );
  const irregularVerbs = VERB_ITEMS.filter(
    (v) => v.type === 'irregular' && (showEnrichment || v.isCore)
  );

  const toggleFlip = (verb: VerbItem) => {
    soundEngine.playPop();
    speakEnglish(`${verb.v1}, ${verb.v2}`);
    setFlippedIds((prev) =>
      prev.includes(verb.id) ? prev.filter((id) => id !== verb.id) : [...prev, verb.id]
    );
  };

  const handleMiniAnswer = (v1: string, chosen: string, correct: string) => {
    setQuizAnswers((prev) => ({ ...prev, [v1]: chosen }));
    if (chosen === correct) {
      soundEngine.playCorrect();
    } else {
      soundEngine.playWrong();
    }
  };

  const correctMiniCount = MINI_MATCH_QUIZ.filter(
    (q) => quizAnswers[q.v1] === q.answer
  ).length;

  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="There are two types of past verbs: Regular Verbs (+ed) and Irregular Verbs (special change). Click each card to hear & flip!"
        messageId="Kata kerja lampau dibagi menjadi dua: Regular Verbs (ditambah -ed) dan Irregular Verbs (berubah bentuk khusus). Klik kartu untuk mendengar pengucapannya!"
      />

      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold text-slate-900">
          Verb Adventure · Regular vs Irregular Verbs
        </h2>
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setShowEnrichment((prev) => !prev);
          }}
          className="btn-3d btn-3d-white px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer"
        >
          {showEnrichment ? 'Tampilkan Kata Kerja Inti (6)' : 'Tampilkan Kosakata Pengayaan (12)'}
        </button>
      </div>

      {/* Two-Column Regular vs Irregular Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Regular Verbs Column */}
        <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="panel-navy-3d rounded-2xl p-4 text-white">
            <h3 className="text-xl font-bold text-amber-300">Regular Verbs (Beraturan)</h3>
            <p className="text-xs sm:text-sm text-sky-100 mt-0.5">
              Pola mudah: cukup tambahkan akhiran <strong>-ed / -d</strong> pada Verb 1.
            </p>
          </div>

          <div className="space-y-3">
            {regularVerbs.map((verb) => {
              const isFlipped = flippedIds.includes(verb.id);
              return (
                <button
                  key={verb.id}
                  type="button"
                  onClick={() => toggleFlip(verb)}
                  className={`btn-3d w-full text-left p-4 rounded-2xl cursor-pointer transition-all ${
                    isFlipped ? 'btn-3d-green' : 'btn-3d-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5 text-lg sm:text-xl font-bold">
                        <span className="capitalize">{verb.v1}</span>
                        <span aria-hidden="true">→</span>
                        <span className="capitalize underline decoration-2">{verb.v2}</span>
                      </div>
                      <p className={`text-xs mt-1 ${isFlipped ? 'text-emerald-50' : 'text-slate-600'}`}>
                        {isFlipped ? verb.example : `Arti: ${verb.meaningId} · Klik untuk contoh & suara`}
                      </p>
                    </div>
                    <div className="p-2 rounded-xl bg-black/10 shrink-0">
                      <Volume2 className="w-5 h-5" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Irregular Verbs Column */}
        <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-4">
          <div className="panel-gold-3d rounded-2xl p-4 text-slate-900">
            <h3 className="text-xl font-bold text-slate-950">Irregular Verbs (Tidak Beraturan)</h3>
            <p className="text-xs sm:text-sm text-slate-800 mt-0.5">
              Bentuk Verb 2 berubah secara khusus (tidak memakai akhiran -ed).
            </p>
          </div>

          <div className="space-y-3">
            {irregularVerbs.map((verb) => {
              const isFlipped = flippedIds.includes(verb.id);
              return (
                <button
                  key={verb.id}
                  type="button"
                  onClick={() => toggleFlip(verb)}
                  className={`btn-3d w-full text-left p-4 rounded-2xl cursor-pointer transition-all ${
                    isFlipped ? 'btn-3d-orange' : 'btn-3d-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2.5 text-lg sm:text-xl font-bold">
                        <span className="capitalize">{verb.v1}</span>
                        <span aria-hidden="true">→</span>
                        <span className="capitalize underline decoration-2">{verb.v2}</span>
                      </div>
                      <p className={`text-xs mt-1 ${isFlipped ? 'text-orange-50' : 'text-slate-600'}`}>
                        {isFlipped ? verb.example : `Arti: ${verb.meaningId} · Klik untuk contoh & suara`}
                      </p>
                    </div>
                    <div className="p-2 rounded-xl bg-black/10 shrink-0">
                      <Volume2 className="w-5 h-5" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick In-Page Matching Practice */}
      <div className="card-3d rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2.5">
            <HelpCircle className="w-5 h-5 text-orange-600" />
            <h3 className="text-lg font-bold text-slate-900">
              Latihan Cepat: Pilih Pasangan Verb 2 yang Tepat!
            </h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono-num text-sm font-bold text-emerald-700">
              Benar: {correctMiniCount}/{MINI_MATCH_QUIZ.length}
            </span>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setQuizAnswers({});
              }}
              className="btn-3d btn-3d-white px-3 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MINI_MATCH_QUIZ.map((q) => {
            const chosen = quizAnswers[q.v1];
            const isCorrect = chosen === q.answer;
            return (
              <div
                key={q.v1}
                className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 capitalize">
                    Verb 1: {q.v1} → ?
                  </span>
                  {chosen && (
                    <span
                      className={`text-xs font-bold inline-flex items-center gap-1 ${
                        isCorrect ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {isCorrect && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {isCorrect ? 'Tepat!' : 'Coba lagi'}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {q.options.map((opt) => {
                    const selected = chosen === opt;
                    const optClass = selected
                      ? opt === q.answer
                        ? 'btn-3d-green'
                        : 'bg-red-500 text-white border-2 border-red-200'
                      : 'btn-3d-white';
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleMiniAnswer(q.v1, opt, q.answer)}
                        className={`btn-3d px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${optClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            onNext();
          }}
          className="btn-3d btn-3d-orange px-6 py-3 rounded-2xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Lanjut ke Time Expressions</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
