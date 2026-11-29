import React, { useMemo, useState } from 'react';
import { RotateCcw, Star, CheckCircle2 } from 'lucide-react';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Game2Props {
  onComplete: (score: number, stars: number) => void;
}

interface SortVerb {
  id: string;
  v1: string;
  v2: string;
  category: 'regular' | 'irregular';
}

const SORT_POOL: SortVerb[] = [
  { id: 's-1', v1: 'play', v2: 'played', category: 'regular' },
  { id: 's-2', v1: 'go', v2: 'went', category: 'irregular' },
  { id: 's-3', v1: 'watch', v2: 'watched', category: 'regular' },
  { id: 's-4', v1: 'see', v2: 'saw', category: 'irregular' },
  { id: 's-5', v1: 'visit', v2: 'visited', category: 'regular' },
  { id: 's-6', v1: 'take', v2: 'took', category: 'irregular' },
  { id: 's-7', v1: 'clean', v2: 'cleaned', category: 'regular' },
  { id: 's-8', v1: 'eat', v2: 'ate', category: 'irregular' },
  { id: 's-9', v1: 'study', v2: 'studied', category: 'regular' },
  { id: 's-10', v1: 'buy', v2: 'bought', category: 'irregular' },
];

export const Game2RegularIrregular: React.FC<Game2Props> = ({ onComplete }) => {
  const [seed, setSeed] = useState(1);
  const [index, setIndex] = useState(0);
  const [regularBucket, setRegularBucket] = useState<SortVerb[]>([]);
  const [irregularBucket, setIrregularBucket] = useState<SortVerb[]>([]);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const deck = useMemo(() => {
    const copy = [...SORT_POOL];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [seed]);

  const currentCard = deck[index];
  const isFinished = index >= deck.length;
  const score = correctCount * 10;
  const stars = correctCount >= 9 ? 3 : correctCount >= 7 ? 2 : 1;

  const handleSort = (target: 'regular' | 'irregular') => {
    if (!currentCard || isFinished) return;
    const isRight = currentCard.category === target;
    if (isRight) {
      soundEngine.playCorrect();
      setCorrectCount((c) => c + 1);
      setFeedback({
        ok: true,
        text: `Benar! "${currentCard.v1} → ${currentCard.v2}" adalah ${
          target === 'regular' ? 'Regular Verb' : 'Irregular Verb'
        }.`,
      });
    } else {
      soundEngine.playWrong();
      setFeedback({
        ok: false,
        text: `Ups! "${currentCard.v1} → ${currentCard.v2}" sebenarnya termasuk ${
          currentCard.category === 'regular' ? 'Regular Verb (+ed)' : 'Irregular Verb (berubah khusus)'
        }.`,
      });
    }

    speakEnglish(`${currentCard.v1}, ${currentCard.v2}`);

    if (currentCard.category === 'regular') {
      setRegularBucket((prev) => [...prev, currentCard]);
    } else {
      setIrregularBucket((prev) => [...prev, currentCard]);
    }

    const nextIdx = index + 1;
    setIndex(nextIdx);
    if (nextIdx >= deck.length) {
      const finalCorrect = correctCount + (isRight ? 1 : 0);
      const finalScore = finalCorrect * 10;
      const earnedStars = finalCorrect >= 9 ? 3 : finalCorrect >= 7 ? 2 : 1;
      soundEngine.playVictory();
      onComplete(finalScore, earnedStars);
    }
  };

  const handleRestart = () => {
    soundEngine.playClick();
    setSeed((s) => s + 1);
    setIndex(0);
    setRegularBucket([]);
    setIrregularBucket([]);
    setCorrectCount(0);
    setFeedback(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50 border border-sky-200 rounded-2xl p-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Game 2: Regular or Irregular? (Group Sort)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Petunjuk: Tarik kartu kata kerja (atau klik keranjang tujuan) ke kelompok{' '}
            <strong>Regular Verbs</strong> atau <strong>Irregular Verbs</strong>! (10 kata kerja)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono-num text-sm font-bold text-sky-800">
            Kartu: {Math.min(index + 1, deck.length)}/{deck.length} · Skor: {score}
          </span>
          <button
            type="button"
            onClick={handleRestart}
            className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Ulangi</span>
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-2.5 text-xs sm:text-sm font-bold border ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-red-50 border-red-300 text-red-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {!isFinished && currentCard ? (
        <div className="space-y-5">
          {/* Draggable Active Card */}
          <div className="flex justify-center">
            <div
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', currentCard.id)}
              className="panel-gold-3d rounded-3xl px-8 py-5 text-center cursor-grab active:cursor-grabbing select-none animate-pop-in"
            >
              <p className="text-xs font-bold text-amber-900 uppercase">
                Tarik atau Pilih Kelompoknya
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-950 capitalize mt-1">
                {currentCard.v1} → {currentCard.v2}
              </p>
            </div>
          </div>

          {/* Two Drop Baskets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleSort('regular');
              }}
              onClick={() => handleSort('regular')}
              className="btn-3d btn-3d-blue p-5 rounded-3xl text-left space-y-3 cursor-pointer min-h-[150px]"
            >
              <div>
                <p className="text-lg font-bold">Regular Verbs (+ed)</p>
                <p className="text-xs text-sky-100">Klik atau letakkan di sini</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {regularBucket.map((v) => (
                  <span
                    key={v.id}
                    className="px-2.5 py-1 rounded-lg bg-white/20 text-xs font-bold capitalize"
                  >
                    {v.v2}
                  </span>
                ))}
              </div>
            </button>

            <button
              type="button"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleSort('irregular');
              }}
              onClick={() => handleSort('irregular')}
              className="btn-3d btn-3d-orange p-5 rounded-3xl text-left space-y-3 cursor-pointer min-h-[150px]"
            >
              <div>
                <p className="text-lg font-bold">Irregular Verbs (Khusus)</p>
                <p className="text-xs text-orange-100">Klik atau letakkan di sini</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {irregularBucket.map((v) => (
                  <span
                    key={v.id}
                    className="px-2.5 py-1 rounded-lg bg-white/20 text-xs font-bold capitalize"
                  >
                    {v.v2}
                  </span>
                ))}
              </div>
            </button>
          </div>
        </div>
      ) : (
        <div className="panel-navy-3d rounded-3xl p-6 text-center text-white space-y-3 animate-pop-in">
          <div className="flex items-center justify-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-8 h-8 ${
                  s <= stars ? 'text-amber-300 fill-amber-300' : 'text-slate-600'
                }`}
              />
            ))}
          </div>
          <div className="inline-flex items-center gap-2 text-emerald-300 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <span>Misi 2 Selesai!</span>
          </div>
          <h4 className="text-2xl font-bold">Skor Akhir: {score} / 100</h4>
          <p className="text-xs sm:text-sm text-sky-200">
            Kamu mengelompokkan {correctCount} dari {deck.length} kata kerja dengan benar!
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="btn-3d btn-3d-orange px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
          >
            Main Lagi
          </button>
        </div>
      )}
    </div>
  );
};
