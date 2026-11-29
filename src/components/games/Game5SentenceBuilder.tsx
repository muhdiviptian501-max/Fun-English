import React, { useMemo, useState } from 'react';
import { RotateCcw, Star, CheckCircle2, ArrowRight, Blocks } from 'lucide-react';
import { GAME5_CHALLENGES } from '../../data/mpiData';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Game5Props {
  onComplete: (score: number, stars: number) => void;
}

interface WordToken {
  uid: string;
  word: string;
}

function scrambleWords(words: string[], seedOffset: number): WordToken[] {
  const tokens = words.map((word, i) => ({ uid: `${seedOffset}-${i}-${word}`, word }));
  for (let i = tokens.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [tokens[i], tokens[j]] = [tokens[j], tokens[i]];
  }
  // Ensure it's not already identical if > 1 word
  if (tokens.map((t) => t.word).join(' ') === words.join(' ') && tokens.length > 1) {
    [tokens[0], tokens[1]] = [tokens[1], tokens[0]];
  }
  return tokens;
}

export const Game5SentenceBuilder: React.FC<Game5Props> = ({ onComplete }) => {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [seed, setSeed] = useState(1);
  const [placedTokens, setPlacedTokens] = useState<WordToken[]>([]);
  const [checkedResult, setCheckedResult] = useState<'correct' | 'wrong' | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const challenge = GAME5_CHALLENGES[challengeIdx];

  const poolTokens = useMemo(
    () => scrambleWords(challenge.words, challengeIdx * 100 + seed),
    [challenge, challengeIdx, seed]
  );

  const availableTokens = poolTokens.filter(
    (t) => !placedTokens.some((p) => p.uid === t.uid)
  );

  const score = correctCount * 20;
  const stars = correctCount === 5 ? 3 : correctCount >= 3 ? 2 : 1;

  const handleAddToken = (token: WordToken) => {
    if (checkedResult === 'correct') return;
    soundEngine.playPop();
    setCheckedResult(null);
    setPlacedTokens((prev) => [...prev, token]);
  };

  const handleRemoveToken = (uid: string) => {
    if (checkedResult === 'correct') return;
    soundEngine.playClick();
    setCheckedResult(null);
    setPlacedTokens((prev) => prev.filter((t) => t.uid !== uid));
  };

  const handleCheckSentence = () => {
    const built = placedTokens.map((t) => t.word).join(' ');
    if (built === challenge.correctSentence) {
      soundEngine.playCorrect();
      setCheckedResult('correct');
      setCorrectCount((c) => c + 1);
      speakEnglish(challenge.correctSentence);
    } else {
      soundEngine.playWrong();
      setCheckedResult('wrong');
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (challengeIdx + 1 >= GAME5_CHALLENGES.length) {
      setFinished(true);
      soundEngine.playVictory();
      onComplete(correctCount * 20, stars);
    } else {
      setChallengeIdx((i) => i + 1);
      setPlacedTokens([]);
      setCheckedResult(null);
    }
  };

  const handleRestart = () => {
    soundEngine.playClick();
    setChallengeIdx(0);
    setSeed((s) => s + 1);
    setPlacedTokens([]);
    setCheckedResult(null);
    setCorrectCount(0);
    setFinished(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50 border border-sky-200 rounded-2xl p-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Game 5: Sentence Builder (Lego Sentences)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Petunjuk: Klik atau tarik blok kata acak untuk menyusun kalimat Positif, Negatif, atau Tanya yang benar! (5 misi)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono-num text-sm font-bold text-sky-800">
            Misi: {challengeIdx + 1}/{GAME5_CHALLENGES.length} · Benar: {correctCount}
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

      {!finished ? (
        <div className="card-3d rounded-3xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Blocks className="w-5 h-5 text-orange-600" />
              <span className="text-sm font-bold text-slate-900">{challenge.hintId}</span>
            </div>
            <span className="text-xs font-bold text-sky-800 bg-sky-100 px-3 py-1 rounded-xl">
              Tipe: {challenge.mode}
            </span>
          </div>

          {/* Target Lego Tray */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const uid = e.dataTransfer.getData('text/plain');
              const found = availableTokens.find((t) => t.uid === uid);
              if (found) handleAddToken(found);
            }}
            className={`min-h-[82px] rounded-2xl border-2 border-dashed p-4 flex flex-wrap items-center gap-2.5 transition-colors ${
              checkedResult === 'correct'
                ? 'bg-emerald-50 border-emerald-400'
                : checkedResult === 'wrong'
                  ? 'bg-red-50 border-red-400'
                  : 'bg-sky-50 border-sky-300'
            }`}
          >
            {placedTokens.length === 0 ? (
              <span className="text-xs sm:text-sm text-slate-500">
                Klik atau tarik blok kata di bawah ke area ini untuk menyusun kalimat...
              </span>
            ) : (
              placedTokens.map((t) => (
                <button
                  key={t.uid}
                  type="button"
                  onClick={() => handleRemoveToken(t.uid)}
                  className="btn-3d btn-3d-gold px-4 py-2 rounded-xl text-sm sm:text-base font-bold cursor-pointer"
                  title="Klik untuk mengembalikan blok"
                >
                  {t.word}
                </button>
              ))
            )}
          </div>

          {/* Available Lego Word Blocks */}
          <div className="flex flex-wrap items-center gap-2.5">
            {availableTokens.map((t) => (
              <button
                key={t.uid}
                type="button"
                draggable
                onDragStart={(e) => e.dataTransfer.setData('text/plain', t.uid)}
                onClick={() => handleAddToken(t)}
                className="btn-3d btn-3d-blue px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold cursor-pointer"
              >
                {t.word}
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={availableTokens.length > 0 || checkedResult === 'correct'}
                onClick={handleCheckSentence}
                className="btn-3d btn-3d-green px-5 py-2.5 rounded-xl text-sm font-bold disabled:opacity-45 cursor-pointer"
              >
                Periksa Kalimat
              </button>
              <button
                type="button"
                disabled={checkedResult === 'correct'}
                onClick={() => {
                  soundEngine.playClick();
                  setPlacedTokens([]);
                  setCheckedResult(null);
                }}
                className="btn-3d btn-3d-white px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold disabled:opacity-45 cursor-pointer"
              >
                Bersihkan
              </button>
            </div>

            {checkedResult === 'correct' && (
              <button
                type="button"
                onClick={handleNext}
                className="btn-3d btn-3d-orange px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{challengeIdx + 1 >= GAME5_CHALLENGES.length ? 'Lihat Hasil' : 'Misi Berikutnya'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {checkedResult === 'wrong' && (
            <p className="text-xs sm:text-sm font-bold text-red-700">
              Urutan kalimat belum tepat. Klik blok di kotak atas untuk menyusun ulang! (Ingat pola: Subject + Verb 2, atau Did / didn&apos;t + Verb 1)
            </p>
          )}
          {checkedResult === 'correct' && (
            <p className="text-xs sm:text-sm font-bold text-emerald-700">
              Luar biasa! Kalimat &ldquo;{challenge.correctSentence}&rdquo; tersusun dengan sempurna!
            </p>
          )}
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
            <span>Misi 5 Selesai!</span>
          </div>
          <h4 className="text-2xl font-bold">Skor Akhir: {score} / 100</h4>
          <p className="text-xs sm:text-sm text-sky-200">
            Kamu menyusun {correctCount} dari {GAME5_CHALLENGES.length} kalimat Lego dengan tepat!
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
