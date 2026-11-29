import React, { useState } from 'react';
import { Play, Info, LogOut, Clock, Sparkles, Volume2 } from 'lucide-react';
import { ASSETS } from '../../data/mpiData';
import { SchoolCrest } from '../SchoolCrest';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Page01OpeningProps {
  studentName: string;
  onChangeStudentName: (name: string) => void;
  studentClass: string;
  onChangeStudentClass: (cls: string) => void;
  onStart: () => void;
  onOpenAbout: () => void;
  onResetSession: () => void;
  customLogoUrl: string | null;
}

export const Page01Opening: React.FC<Page01OpeningProps> = ({
  studentName,
  onChangeStudentName,
  studentClass,
  onChangeStudentClass,
  onStart,
  onOpenAbout,
  onResetSession,
  customLogoUrl,
}) => {
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  return (
    <div className="space-y-6 animate-pop-in">
      {/* Main 16:9-inspired Hero Stage */}
      <div className="card-3d rounded-3xl p-5 sm:p-8 lg:p-10 overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-3">
              <SchoolCrest customLogoUrl={customLogoUrl} size="md" />
              <div className="text-xs sm:text-sm font-semibold text-slate-600">
                <span>SMPN 5 Jember</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>Grade 8 English</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-bold tracking-wide text-orange-600">
                Time Travel Adventure · Interactive Learning
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight text-balance">
                ENGLISH IS FUN
              </h1>
              <div className="inline-flex items-center gap-2 panel-navy-3d text-amber-300 px-4 py-2 rounded-2xl">
                <Clock className="w-5 h-5 shrink-0" />
                <span className="text-base sm:text-lg font-bold">
                  Simple Past Tense — Let&apos;s Explore the Past!
                </span>
              </div>
            </div>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-xl">
              Join Raka in the time machine to discover Simple Past Tense, play 5 exciting
              learning games, and win the Time Explorer Trophy!
            </p>

            {/* Optional Explorer Name & Class Input */}
            <div className="max-w-lg grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="explorer-name"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Explorer Name (for Certificate &amp; Teacher Recap)
                </label>
                <input
                  id="explorer-name"
                  type="text"
                  value={studentName}
                  onChange={(e) => onChangeStudentName(e.target.value)}
                  placeholder="Example: Andi Pratama"
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-sky-200 focus:border-sky-500 focus:outline-none text-sm font-semibold text-slate-900 shadow-inner"
                />
              </div>
              <div>
                <label
                  htmlFor="explorer-class"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Class
                </label>
                <input
                  id="explorer-class"
                  type="text"
                  value={studentClass}
                  onChange={(e) => onChangeStudentClass(e.target.value)}
                  placeholder="e.g. 8A"
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border-2 border-sky-200 focus:border-sky-500 focus:outline-none text-sm font-semibold text-slate-900 shadow-inner"
                />
              </div>
            </div>

            {/* Action Buttons: START, ABOUT, EXIT */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playTimeWarp();
                  speakEnglish("Welcome to English Is Fun! Let's explore the past!");
                  onStart();
                }}
                className="btn-3d btn-3d-orange px-7 py-3.5 rounded-2xl text-base font-bold inline-flex items-center gap-2.5 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>START</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onOpenAbout();
                }}
                className="btn-3d btn-3d-blue px-5 py-3.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <Info className="w-4 h-4" />
                <span>ABOUT</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowExitConfirm(true);
                }}
                className="btn-3d btn-3d-white px-5 py-3.5 rounded-2xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <LogOut className="w-4 h-4 text-slate-700" />
                <span>EXIT</span>
              </button>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
              <span>Designed by Azmi Viptian</span>
              <span aria-hidden="true">·</span>
              <span>9 Core Lessons + 5 Games + 20-Question Quiz</span>
            </div>
          </div>

          {/* Right 3D Visual Stage */}
          <div className="lg:col-span-6 relative">
            <div className="rounded-3xl overflow-hidden border-4 border-amber-300 shadow-2xl bg-slate-900">
              <div className="relative aspect-video bg-sky-100">
                <img
                  src={ASSETS.heroAdventure}
                  alt="3D Cartoon Time Machine Adventure with Junior High School Explorer"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                {/* Animated 3D Clock Gear Dial */}
                <div className="absolute top-3 right-3 w-14 h-14 rounded-2xl panel-gold-3d flex items-center justify-center animate-float-slow z-10">
                  <Clock className="w-8 h-8 text-amber-900 animate-spin-slow" />
                </div>

                {/* Visible Quick Audio Greeting Button */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    speakEnglish(
                      "Hi Explorer! I am Raka, your Time Traveller guide. Let's explore Simple Past Tense together!"
                    );
                  }}
                  className="absolute bottom-3 left-3 z-20 btn-3d btn-3d-gold px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-slate-900" />
                  <span>Hear Raka&apos;s Greeting</span>
                </button>
              </div>

              {/* Short Description of Raka's Time Traveller Simple Past Tense Adventure */}
              <div className="bg-gradient-to-r from-[#0d2447] to-[#163a6b] border-t-2 border-amber-300/60 px-4 py-3.5 text-white space-y-1">
                <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                  Raka&apos;s Time Traveller Mission · Simple Past Tense
                </p>
                <p className="text-xs sm:text-sm text-sky-100 leading-relaxed">
                  Travel back in time with Raka through yesterday, last week, and last year!
                  Learn how to use <strong className="text-white">Verb 2</strong> in positive
                  stories and <strong className="text-amber-300">Did / Didn&apos;t + Verb 1</strong>{' '}
                  to unlock every past-tense mystery.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exit / Reset Session Modal */}
      {showExitConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="card-3d rounded-3xl max-w-md w-full p-6 text-center space-y-4 animate-pop-in">
            <div className="w-16 h-16 mx-auto rounded-2xl panel-gold-3d flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-amber-900" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              End or Reset Learning Session?
            </h2>
            <p className="text-sm text-slate-600">
              Clicking Reset Session will clear your current scores and progress so a new student
              can start fresh from Page 01.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowExitConfirm(false);
                }}
                className="btn-3d btn-3d-white px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
              >
                Keep Learning
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  onResetSession();
                  setShowExitConfirm(false);
                }}
                className="btn-3d btn-3d-orange px-5 py-2.5 rounded-xl text-sm font-bold cursor-pointer"
              >
                Reset Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
