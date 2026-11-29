import React, { useMemo, useState } from 'react';
import { RotateCcw, Star, CheckCircle2, Sparkles } from 'lucide-react';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Game1Props {
  onComplete: (score: number, stars: number) => void;
}

const PAIRS = [
  { id: 'play', v1: 'play', v2: 'played' },
  { id: 'watch', v1: 'watch', v2: 'watched' },
  { id: 'visit', v1: 'visit', v2: 'visited' },
  { id: 'go', v1: 'go', v2: 'went' },
  { id: 'see', v1: 'see', v2: 'saw' },
  { id: 'take', v1: 'take', v2: 'took' },
  { id: 'eat', v1: 'eat', v2: 'ate' },
  { id: 'write', v1: 'write', v2: 'wrote' },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const Game1VerbMatching: React.FC<Game1Props> = ({ onComplete }) => {
  const [seed, setSeed] = useState(1);
  const [selectedV1, setSelectedV1] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const leftCards = useMemo(() => shuffleArray(PAIRS), [seed]);
  const rightCards = useMemo(() => shuffleArray(PAIRS), [seed]);

  const totalPairs = PAIRS.length;
  const isFinished = matchedIds.length === totalPairs;
  const score = Math.max(0, matchedIds.length * 15 - mistakes * 3);
  const stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;

  const tryMatch = (v1Id: string, v2Id: string) => {
    if (matchedIds.includes(v1Id) || matchedIds.includes(v2Id)) return;
    if (v1Id === v2Id) {
      const pair = PAIRS.find((p) => p.id === v1Id)!;
      const nextMatched = [...matchedIds, v1Id];
      setMatchedIds(nextMatched);
      setSelectedV1(null);
      setFeedback({ ok: true, text: `Great job! "${pair.v1} → ${pair.v2}" is a match!` });
      soundEngine.playCorrect();
      speakEnglish(`${pair.v1}, ${pair.v2}`);

      if (nextMatched.length === totalPairs) {
        const finalScore = Math.max(0, nextMatched.length * 15 - mistakes * 3);
        const earnedStars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
        soundEngine.playVictory();
        onComplete(finalScore, earnedStars);
      }
    } else {
      setMistakes((m) => m + 1);
      setSelectedV1(null);
      setFeedback({ ok: false, text: 'Not a match! Check the Verb 1 and Verb 2 pair carefully.' });
      soundEngine.playWrong();
    }
  };

  const handleRestart = () => {
    soundEngine.playClick();
    setSeed((s) => s + 1);
    setSelectedV1(null);
    setMatchedIds([]);
    setMistakes(0);
    setFeedback(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50 border border-sky-200 rounded-2xl p-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Game 1: Verb Matching (Balloon Pair Match)
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Instructions: Click or drag a <strong>Verb 1</strong> balloon (left) to its matching{' '}
            <strong>Verb 2</strong> partner (right)! (8 pairs total)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono-num text-sm font-bold text-sky-800">
            Matched: {matchedIds.length}/{totalPairs} · Score: {score}
          </span>
          <button
            type="button"
            onClick={handleRestart}
            className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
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

      {!isFinished ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-8">
          {/* Verb 1 Balloons */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-slate-600 text-center">Verb 1 (Base)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {leftCards.map((item) => {
                const isMatched = matchedIds.includes(item.id);
                const isSelected = selectedV1 === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isMatched}
                    draggable={!isMatched}
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
                    onClick={() => {
                      soundEngine.playPop();
                      setSelectedV1(isSelected ? null : item.id);
                    }}
                    className={`btn-3d py-3 px-4 rounded-2xl text-sm sm:text-base font-bold capitalize cursor-pointer ${
                      isMatched
                        ? 'opacity-35 bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default'
                        : isSelected
                          ? 'btn-3d-orange'
                          : 'btn-3d-blue'
                    }`}
                  >
                    {item.v1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Verb 2 Balloons */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold text-slate-600 text-center">Verb 2 (Past)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {rightCards.map((item) => {
                const isMatched = matchedIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={isMatched}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const draggedId = e.dataTransfer.getData('text/plain');
                      if (draggedId) tryMatch(draggedId, item.id);
                    }}
                    onClick={() => {
                      if (selectedV1) {
                        tryMatch(selectedV1, item.id);
                      } else {
                        soundEngine.playClick();
                        setFeedback({
                          ok: false,
                          text: 'Pick a Verb 1 card on the left side first!',
                        });
                      }
                    }}
                    className={`btn-3d py-3 px-4 rounded-2xl text-sm sm:text-base font-bold capitalize cursor-pointer ${
                      isMatched
                        ? 'opacity-35 bg-emerald-100 text-emerald-800 border border-emerald-200 cursor-default'
                        : 'btn-3d-gold'
                    }`}
                  >
                    {item.v2}
                  </button>
                );
              })}
            </div>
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
            <span>Mission 1 Complete!</span>
          </div>
          <h4 className="text-2xl font-bold">Final Score: {score} Points</h4>
          <p className="text-xs sm:text-sm text-sky-200">
            You matched all 8 Verb 1 &amp; Verb 2 pairs with {mistakes} mistake(s).
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="btn-3d btn-3d-orange px-5 py-2.5 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Play Again</span>
          </button>
        </div>
      )}
    </div>
  );
};
