import React from 'react';
import { Compass, CheckCircle2, MapPin, ArrowRight, MousePointerClick } from 'lucide-react';
import { JOURNEY_STOPS, LEARNING_OBJECTIVES } from '../../data/mpiData';
import { GuideHelper } from '../GuideHelper';
import { soundEngine } from '../../utils/audio';

interface Page02ObjectivesProps {
  completedPages: number[];
  onNavigatePage: (pageId: number) => void;
  onNext: () => void;
}

export const Page02Objectives: React.FC<Page02ObjectivesProps> = ({
  completedPages,
  onNavigatePage,
  onNext,
}) => {
  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="Welcome aboard! Check our 10 learning goals and the adventure map before we travel into the past!"
        tipEn="You can follow the pages in order or click any stop on the Adventure Map below."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Learning Objectives */}
        <div className="lg:col-span-7 card-3d rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl panel-navy-3d flex items-center justify-center shrink-0">
              <Compass className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Get Ready to Explore — Learning Objectives
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                Grade 8 English Learning Goals · Simple Past Tense
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {LEARNING_OBJECTIVES.map((obj, idx) => (
              <div
                key={obj}
                className="flex items-start gap-2.5 p-3 rounded-2xl bg-sky-50/80 border border-sky-200"
              >
                <span className="font-mono-num text-xs font-bold text-sky-800 bg-sky-200 px-2 py-0.5 rounded-lg shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-xs sm:text-sm text-slate-800 leading-snug">{obj}</span>
              </div>
            ))}
          </div>
        </div>

        {/* How to Use MPI + Quick Guide */}
        <div className="lg:col-span-5 space-y-6">
          <div className="panel-navy-3d rounded-3xl p-6 text-white space-y-4">
            <div className="flex items-center gap-2.5">
              <MousePointerClick className="w-5 h-5 text-amber-300" />
              <h3 className="text-xl font-bold text-amber-300">
                How to Use This App
              </h3>
            </div>
            <ul className="space-y-3 text-sm text-sky-100">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <span>Follow Pages 01 to 10 step by step or jump directly from the Adventure Map.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <span>Click the <strong>Listen / Speaker</strong> button on verbs and example sentences to hear pronunciation.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <span>Complete all <strong>5 Interactive Games</strong> in the Game Zone to collect Explorer Stars.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-1" />
                <span>Finish the <strong>20-Question Final Evaluation</strong> on Page 10 to unlock your Trophy and Certificate.</span>
              </li>
            </ul>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTimeWarp();
                onNext();
              }}
              className="btn-3d btn-3d-orange w-full py-3.5 rounded-2xl text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Start Adventure (Page 03)</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* 10-Stop Learning Journey Map */}
      <div className="card-3d rounded-3xl p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-5 h-5 text-orange-600" />
            <h3 className="text-xl font-bold text-slate-900">
              ENGLISH IS FUN — Learning Journey Map (10 Stages)
            </h3>
          </div>
          <span className="text-xs font-semibold text-slate-600">
            Click any stage card to jump directly to that page
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {JOURNEY_STOPS.map((stop) => {
            const isDone = completedPages.includes(stop.id);
            const isCurrent = stop.id === 2;
            return (
              <button
                key={stop.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onNavigatePage(stop.id);
                }}
                className={`btn-3d text-left p-3.5 rounded-2xl cursor-pointer transition-all ${
                  isCurrent
                    ? 'btn-3d-gold'
                    : isDone
                      ? 'btn-3d-green'
                      : 'btn-3d-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono-num text-xs font-bold opacity-80">
                    PAGE {stop.code}
                  </span>
                  {isDone && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                </div>
                <p className="text-sm font-bold leading-tight truncate">{stop.title}</p>
                <p className="text-xs opacity-85 truncate mt-0.5">{stop.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
