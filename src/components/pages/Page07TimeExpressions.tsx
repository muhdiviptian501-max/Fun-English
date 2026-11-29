import React, { useState } from 'react';
import { Calendar, Volume2, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { TIME_EXPRESSIONS } from '../../data/mpiData';
import { GuideHelper } from '../GuideHelper';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Page07TimeExpressionsProps {
  onNext: () => void;
}

const TIME_PICKER_CHECK = [
  {
    id: 'tc-1',
    sentence: 'I played football ___ (hari sebelum hari ini).',
    answer: 'Yesterday',
    options: ['Yesterday', 'Last year', 'Tomorrow'],
  },
  {
    id: 'tc-2',
    sentence: 'They went to Bali ___ (tahun sebelumnya).',
    answer: 'Last year',
    options: ['Last week', 'Last year', 'Next year'],
  },
];

export const Page07TimeExpressions: React.FC<Page07TimeExpressionsProps> = ({ onNext }) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [checkState, setCheckState] = useState<Record<string, string>>({});

  const activeTime = TIME_EXPRESSIONS[selectedIdx];

  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="Time expressions help us know WHEN the action happened in the past! Click the calendar tabs below."
        messageId="Keterangan waktu (Time Expressions) memberi tahu KAPAN kejadian lampau terjadi. Klik setiap kartu pada kalender waktu!"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive Animated 3D Calendar Stage */}
        <div className="lg:col-span-6 panel-navy-3d rounded-3xl p-6 text-white flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-6 h-6 text-amber-300" />
              <h2 className="text-2xl font-bold text-white">Time Machine Calendar</h2>
            </div>
            <Clock className="w-6 h-6 text-sky-300 animate-spin-slow" />
          </div>

          {/* 3D Flip Calendar Page Card */}
          <div
            key={activeTime.id}
            className="rounded-3xl bg-white text-slate-900 border-4 border-amber-300 shadow-2xl overflow-hidden animate-pop-in"
          >
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 flex items-center justify-between text-white">
              <span className="text-xs font-bold uppercase tracking-wider">
                Past Time Marker
              </span>
              <span className="font-mono-num text-xs font-bold bg-black/20 px-2.5 py-0.5 rounded-lg">
                {activeTime.timelineLabel}
              </span>
            </div>

            <div className="p-6 space-y-3 text-center">
              <p className="text-3xl sm:text-4xl font-bold text-slate-900">
                {activeTime.phrase}
              </p>
              <p className="text-base font-bold text-sky-700">
                Arti: {activeTime.meaningId}
              </p>
              <p className="text-xs sm:text-sm text-slate-600">{activeTime.clue}</p>

              <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 mt-2 flex items-center justify-between gap-2">
                <p className="text-sm sm:text-base font-bold text-slate-900 text-left">
                  &ldquo;{activeTime.example}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    speakEnglish(activeTime.example);
                  }}
                  className="btn-3d btn-3d-blue p-2.5 rounded-xl cursor-pointer shrink-0"
                  aria-label="Listen example"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <p className="text-xs text-sky-200 text-center">
            Tip: Keterangan waktu lampau biasanya diletakkan di akhir atau awal kalimat Simple Past Tense.
          </p>
        </div>

        {/* Right: 5 Core Time Expressions Selector + Mini Picker */}
        <div className="lg:col-span-6 space-y-5 flex flex-col justify-between">
          <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-3">
            <h3 className="text-lg font-bold text-slate-900">
              5 Keterangan Waktu Wajib
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TIME_EXPRESSIONS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setSelectedIdx(idx);
                    speakEnglish(item.phrase);
                  }}
                  className={`btn-3d p-3.5 rounded-2xl text-left cursor-pointer ${
                    selectedIdx === idx ? 'btn-3d-gold' : 'btn-3d-white'
                  }`}
                >
                  <p className="text-base font-bold">{item.phrase}</p>
                  <p className="text-xs opacity-80">{item.meaningId}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Mini Time Detective Practice */}
          <div className="card-3d rounded-3xl p-5 sm:p-6 space-y-3">
            <h3 className="text-lg font-bold text-slate-900">
              Latihan Cepat: Pilih Time Expression
            </h3>
            {TIME_PICKER_CHECK.map((q) => {
              const chosen = checkState[q.id];
              const isOk = chosen === q.answer;
              return (
                <div key={q.id} className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-bold text-slate-900">{q.sentence}</p>
                    {chosen && (
                      <span
                        className={`text-xs font-bold inline-flex items-center gap-1 shrink-0 ${
                          isOk ? 'text-emerald-700' : 'text-red-600'
                        }`}
                      >
                        {isOk && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {isOk ? 'Benar!' : 'Kurang tepat'}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {q.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setCheckState((prev) => ({ ...prev, [q.id]: opt }));
                          if (opt === q.answer) soundEngine.playCorrect();
                          else soundEngine.playWrong();
                        }}
                        className={`btn-3d px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                          chosen === opt
                            ? opt === q.answer
                              ? 'btn-3d-green'
                              : 'bg-red-500 text-white border-2 border-red-200'
                            : 'btn-3d-white'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNext();
              }}
              className="btn-3d btn-3d-orange w-full py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <span>Lanjut ke Negative & Question</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
