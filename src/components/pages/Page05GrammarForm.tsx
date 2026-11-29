import React, { useState } from 'react';
import { Sparkles, Volume2, ArrowRight, RefreshCw } from 'lucide-react';
import { GuideHelper } from '../GuideHelper';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Page05GrammarFormProps {
  onNext: () => void;
}

const MORPH_VERBS = [
  { v1: 'play', v2: 'played', rule: '+ed (Regular)', object: 'football', subject: 'I' },
  { v1: 'watch', v2: 'watched', rule: '+ed (Regular)', object: 'television', subject: 'She' },
  { v1: 'visit', v2: 'visited', rule: '+ed (Regular)', object: 'the museum', subject: 'They' },
];

const SUBJECT_OPTIONS = ['I', 'You', 'We', 'They', 'He', 'She'];

export const Page05GrammarForm: React.FC<Page05GrammarFormProps> = ({ onNext }) => {
  const [selectedVerbIdx, setSelectedVerbIdx] = useState(0);
  const [isTransformed, setIsTransformed] = useState(true);
  const [customSubject, setCustomSubject] = useState('I');

  const activeVerb = MORPH_VERBS[selectedVerbIdx];
  const liveSentence = `${customSubject} ${isTransformed ? activeVerb.v2 : activeVerb.v1} ${activeVerb.object}.`;

  const handleMorphToggle = () => {
    soundEngine.playTimeWarp();
    setIsTransformed((prev) => !prev);
  };

  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="In positive sentences, we use Subject + Verb 2 + Object. Watch how Verb 1 transforms into Verb 2!"
        messageId="Pada kalimat positif Simple Past Tense, rumusnya adalah Subject + Verb 2 (+ Object). Coba klik animasi perubahan Verb 1 menjadi Verb 2 di bawah ini!"
      />

      {/* Formula Highlight */}
      <div className="panel-navy-3d rounded-3xl p-6 sm:p-8 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-bold tracking-wide text-amber-300">
              GRAMMAR ZONE · THE FORM (POSITIVE SENTENCE)
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              Pola Kalimat Positif Simple Past Tense
            </h2>
          </div>
          <span className="text-xs font-semibold text-sky-200">
            Berlaku sama untuk semua subjek (I, You, We, They, He, She, It)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="rounded-2xl bg-sky-900/70 border-2 border-sky-400/40 p-5">
            <p className="text-xs font-bold text-sky-300 uppercase tracking-wider">1. Subject</p>
            <p className="text-2xl font-bold text-white mt-1">Subject</p>
            <p className="text-xs text-sky-200 mt-1">I / You / We / They / He / She</p>
          </div>
          <div className="rounded-2xl bg-orange-500 border-2 border-amber-200 p-5 shadow-lg">
            <p className="text-xs font-bold text-amber-100 uppercase tracking-wider">2. Past Verb</p>
            <p className="text-2xl font-bold text-white mt-1">Verb 2</p>
            <p className="text-xs text-amber-50 mt-1">played / watched / visited</p>
          </div>
          <div className="rounded-2xl bg-sky-900/70 border-2 border-sky-400/40 p-5">
            <p className="text-xs font-bold text-sky-300 uppercase tracking-wider">3. Complement</p>
            <p className="text-2xl font-bold text-white mt-1">Object</p>
            <p className="text-xs text-sky-200 mt-1">football / television / the museum</p>
          </div>
        </div>
      </div>

      {/* Interactive Verb 1 -> Verb 2 Morphing Studio + Example Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Animator */}
        <div className="lg:col-span-7 card-3d rounded-3xl p-6 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-xl font-bold text-slate-900">
              Animasi Perubahan Verb 1 → Verb 2
            </h3>
            <button
              type="button"
              onClick={handleMorphToggle}
              className="btn-3d btn-3d-orange px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isTransformed ? 'Lihat Verb 1 (Present)' : 'Ubah ke Verb 2 (Past)'}</span>
            </button>
          </div>

          {/* Pick Verb */}
          <div className="grid grid-cols-3 gap-2.5">
            {MORPH_VERBS.map((item, idx) => (
              <button
                key={item.v1}
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedVerbIdx(idx);
                  setCustomSubject(item.subject);
                  setIsTransformed(true);
                }}
                className={`btn-3d py-2.5 px-3 rounded-xl text-sm font-bold cursor-pointer ${
                  selectedVerbIdx === idx ? 'btn-3d-gold' : 'btn-3d-white'
                }`}
              >
                {item.v1} → {item.v2}
              </button>
            ))}
          </div>

          {/* Animated Morph Box */}
          <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-5 text-center space-y-4">
            <div className="flex items-center justify-center gap-3 sm:gap-5 flex-wrap">
              <div className="px-4 py-2.5 rounded-2xl bg-white border border-sky-200 shadow-sm">
                <p className="text-[11px] font-bold text-slate-500">Verb 1 (Dasar)</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-700">{activeVerb.v1}</p>
              </div>

              <div className="text-2xl font-bold text-orange-500">→</div>

              <div
                className={`px-5 py-2.5 rounded-2xl border-2 transition-all duration-300 ${
                  isTransformed
                    ? 'bg-emerald-500 border-emerald-200 text-white scale-105 shadow-lg'
                    : 'bg-slate-200 border-slate-300 text-slate-600'
                }`}
              >
                <p className="text-[11px] font-bold opacity-90">
                  {isTransformed ? 'Verb 2 (Lampau)' : 'Belum diubah'}
                </p>
                <p className="text-xl sm:text-2xl font-bold">
                  {isTransformed ? (
                    <>
                      {activeVerb.v1}
                      <span className="text-amber-200 underline decoration-2">ed</span>
                    </>
                  ) : (
                    activeVerb.v1
                  )}
                </p>
              </div>
            </div>

            {/* Subject Picker for Live Sentence */}
            <div className="pt-2 space-y-2">
              <p className="text-xs font-bold text-slate-600">
                Uji coba ubah Subject (perhatikan Verb 2 tetap sama!):
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {SUBJECT_OPTIONS.map((subj) => (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setCustomSubject(subj);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      customSubject === subj
                        ? 'bg-slate-900 text-amber-300'
                        : 'bg-white border border-sky-200 text-slate-700 hover:bg-sky-100'
                    }`}
                  >
                    {subj}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white border-2 border-sky-300 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-left">
                <p className="text-xs font-bold text-slate-500">
                  {isTransformed ? 'Kalimat Simple Past Tense (Benar ✓)' : 'Kalimat Dasar (Verb 1)'}
                </p>
                <p className="text-lg sm:text-xl font-bold text-slate-900">{liveSentence}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  speakEnglish(liveSentence);
                }}
                className="btn-3d btn-3d-blue px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                <span>Speak</span>
              </button>
            </div>
          </div>
        </div>

        {/* Core 3 Form Examples */}
        <div className="lg:col-span-5 card-3d rounded-3xl p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <h3 className="text-xl font-bold text-slate-900">Contoh Kalimat Inti</h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              Klik setiap contoh kalimat untuk mendengarkan pelafalannya:
            </p>

            <div className="space-y-3 pt-1">
              {[
                { subj: 'I', v2: 'played', obj: 'football.', id: 'Saya bermain sepak bola.' },
                { subj: 'She', v2: 'watched', obj: 'television.', id: 'Dia menonton televisi.' },
                { subj: 'They', v2: 'visited', obj: 'the museum.', id: 'Mereka mengunjungi museum.' },
              ].map((row) => {
                const full = `${row.subj} ${row.v2} ${row.obj}`;
                return (
                  <button
                    key={full}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      speakEnglish(full);
                    }}
                    className="btn-3d btn-3d-white w-full text-left p-4 rounded-2xl flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div>
                      <p className="text-base font-bold text-slate-900">
                        <span>{row.subj} </span>
                        <span className="text-orange-600">{row.v2}</span>
                        <span> {row.obj}</span>
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">{row.id}</p>
                    </div>
                    <Volume2 className="w-5 h-5 text-sky-600 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onNext();
            }}
            className="btn-3d btn-3d-orange w-full py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Lanjut ke Verb Adventure</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
