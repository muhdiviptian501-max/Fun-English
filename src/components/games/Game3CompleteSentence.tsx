import React, { useState } from 'react';
import { RotateCcw, Star, CheckCircle2, ArrowRight } from 'lucide-react';
import { GAME3_QUESTIONS } from '../../data/mpiData';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Game3Props {
  onComplete: (score: number, stars: number) => void;
}

export const Game3CompleteSentence: React.FC<Game3Props> = ({ onComplete }) => {
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = GAME3_QUESTIONS[qIndex];
  const score = correctCount * 20;
  const stars = correctCount >= 5 ? 3 : correctCount >= 4 ? 2 : 1;

  const handleChoose = (opt: string) => {
    if (selected !== null) return;
    setSelected(opt);
    const isRight = opt === current.answer;
    if (isRight) {
      soundEngine.playCorrect();
      setCorrectCount((c) => c + 1);
    } else {
      soundEngine.playWrong();
    }
    speakEnglish(`${current.before} ${current.answer} ${current.after}`);
  };

  const handleNextQuestion = () => {
    soundEngine.playClick();
    if (qIndex + 1 >= GAME3_QUESTIONS.length) {
      setFinished(true);
      soundEngine.playVictory();
      onComplete(correctCount * 20, stars);
    } else {
      setQIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const handleRestart = () => {
    soundEngine.playClick();
    setQIndex(0);
    setSelected(null);
    setCorrectCount(0);
    setFinished(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50 border border-sky-200 rounded-2xl p-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Game 3: Complete the Sentence
          </h3>
          <p className="text-xs sm:text-sm text-slate-600">
            Instructions: Choose the correct verb form to complete each sentence! (6 questions)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono-num text-sm font-bold text-sky-800">
            Question: {qIndex + 1}/{GAME3_QUESTIONS.length} · Correct: {correctCount}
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

      {!finished ? (
        <div className="card-3d rounded-3xl p-6 space-y-5">
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-5 text-center space-y-2">
            <p className="text-xs font-bold text-orange-600">
              Base Verb (Verb 1): &ldquo;{current.hintV1}&rdquo;
            </p>
            <p className="text-xl sm:text-2xl font-bold text-slate-900">
              {current.before}{' '}
              <span className="inline-block min-w-[90px] px-3 py-0.5 rounded-xl bg-amber-100 border-2 border-amber-400 text-amber-900">
                {selected ?? '___'}
              </span>{' '}
              {current.after}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {current.options.map((opt) => {
              let btnClass = 'btn-3d-white';
              if (selected !== null) {
                if (opt === current.answer) btnClass = 'btn-3d-green';
                else if (opt === selected) btnClass = 'bg-red-500 text-white border-2 border-red-200';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => handleChoose(opt)}
                  className={`btn-3d py-3 px-4 rounded-2xl text-sm sm:text-base font-bold cursor-pointer ${btnClass}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl bg-slate-900 text-white p-4 animate-pop-in">
              <div className="text-xs sm:text-sm">
                <strong className={selected === current.answer ? 'text-emerald-300' : 'text-amber-300'}>
                  {selected === current.answer ? 'Spot on! ' : 'Take note! '}
                </strong>
                <span>{current.explanation}</span>
              </div>
              <button
                type="button"
                onClick={handleNextQuestion}
                className="btn-3d btn-3d-orange px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>{qIndex + 1 >= GAME3_QUESTIONS.length ? 'View Result' : 'Next Question'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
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
            <span>Mission 3 Complete!</span>
          </div>
          <h4 className="text-2xl font-bold">Final Score: {score} Points</h4>
          <p className="text-xs sm:text-sm text-sky-200">
            Correct answers: {correctCount} out of {GAME3_QUESTIONS.length} sentences.
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="btn-3d btn-3d-orange px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
};
