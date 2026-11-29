import React, { useState } from 'react';
import { BookOpen, Volume2, Clock, ArrowRight } from 'lucide-react';
import { ASSETS } from '../../data/mpiData';
import { GuideHelper } from '../GuideHelper';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Page04DefinitionProps {
  onNext: () => void;
}

const CORE_EXAMPLES = [
  {
    id: 'ex-1',
    sentence: 'I played football yesterday.',
    subject: 'I',
    verb2: 'played',
    object: 'football',
    time: 'yesterday',
    translationId: 'Saya bermain sepak bola kemarin.',
    image: ASSETS.footballScene,
  },
  {
    id: 'ex-2',
    sentence: 'She ate ice cream last week.',
    subject: 'She',
    verb2: 'ate',
    object: 'ice cream',
    time: 'last week',
    translationId: 'Dia (perempuan) makan es krim minggu lalu.',
    image: ASSETS.iceCreamScene,
  },
  {
    id: 'ex-3',
    sentence: 'They went to Bali last year.',
    subject: 'They',
    verb2: 'went',
    object: 'to Bali',
    time: 'last year',
    translationId: 'Mereka pergi ke Bali tahun lalu.',
    image: ASSETS.baliScene,
  },
];

export const Page04Definition: React.FC<Page04DefinitionProps> = ({ onNext }) => {
  const [timelineFocus, setTimelineFocus] = useState<'past' | 'now' | 'future'>('past');

  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="Simple Past Tense tells us about an action that happened in the past. Click each card to hear it!"
        messageId="Simple Past Tense digunakan untuk menceritakan aktivitas yang sudah terjadi dan selesai di masa lalu. Klik tombol speaker pada setiap kartu contoh!"
      />

      {/* Definition Hero Panel */}
      <div className="panel-navy-3d rounded-3xl p-6 sm:p-8 text-white">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-amber-300 text-xs sm:text-sm font-bold">
              <BookOpen className="w-4 h-4" />
              <span>WHAT IS SIMPLE PAST TENSE?</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight">
              An action that happened in the past.
            </h2>
            <p className="text-sm sm:text-base text-sky-100 leading-relaxed">
              Fungsi utama Simple Past Tense adalah menjelaskan kegiatan, kejadian, atau pengalaman yang
              dimulai dan berakhir di masa lampau (misalnya kemarin, minggu lalu, atau tahun lalu).
            </p>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                speakEnglish('Simple Past Tense is an action that happened in the past.');
              }}
              className="btn-3d btn-3d-gold px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Dengarkan Definisi</span>
            </button>
          </div>

          {/* Interactive Past-Now-Future Timeline Explorer */}
          <div className="lg:col-span-5 rounded-2xl bg-slate-950/45 border border-sky-400/30 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
              <Clock className="w-4 h-4" />
              <span>Interactive Time Line (Klik untuk cek)</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['past', 'now', 'future'] as const).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setTimelineFocus(slot);
                  }}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold uppercase cursor-pointer transition-all ${
                    timelineFocus === slot
                      ? slot === 'past'
                        ? 'bg-emerald-500 text-white shadow-md scale-[1.03]'
                        : 'bg-amber-400 text-slate-900 shadow-md'
                      : 'bg-slate-800/70 text-sky-200 hover:bg-slate-800'
                  }`}
                >
                  {slot === 'past' ? 'PAST (Lampau)' : slot === 'now' ? 'NOW (Kini)' : 'FUTURE'}
                </button>
              ))}
            </div>
            <p className="text-xs sm:text-sm text-sky-100 min-h-[42px]">
              {timelineFocus === 'past' &&
                '✓ TEPAT! Simple Past Tense berada di zona PAST — kejadiannya sudah selesai sebelum sekarang.'}
              {timelineFocus === 'now' &&
                'Zona NOW (Present) digunakan untuk kegiatan yang sedang atau rutin terjadi sekarang, bukan Simple Past.'}
              {timelineFocus === 'future' &&
                'Zona FUTURE digunakan untuk rencana masa depan (besok/minggu depan), bukan Simple Past.'}
            </p>
          </div>
        </div>
      </div>

      {/* 3 Core Illustrated Examples */}
      <div className="space-y-3">
        <h3 className="text-xl font-bold text-slate-900">
          Examples — Contoh Kalimat Utama
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CORE_EXAMPLES.map((item) => (
            <div
              key={item.id}
              className="card-3d rounded-3xl overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-[4/3] bg-sky-100 overflow-hidden border-b-2 border-sky-100">
                  <img
                    src={item.image}
                    alt={item.sentence}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-5 space-y-2.5">
                  <p className="text-lg font-bold text-slate-900 leading-snug">
                    <span>{item.subject} </span>
                    <span className="text-orange-600 underline decoration-2 underline-offset-4">
                      {item.verb2}
                    </span>
                    <span> {item.object} </span>
                    <span className="text-sky-700 font-semibold">{item.time}.</span>
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600">{item.translationId}</p>
                  <div className="text-xs text-slate-500 pt-1">
                    <span>Verb 2: </span>
                    <strong className="text-orange-600">{item.verb2}</strong>
                    <span className="mx-2" aria-hidden="true">·</span>
                    <span>Time: </span>
                    <strong className="text-sky-700">{item.time}</strong>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    speakEnglish(item.sentence);
                  }}
                  className="btn-3d btn-3d-blue w-full py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Listen Pronunciation</span>
                </button>
              </div>
            </div>
          ))}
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
          <span>Lanjut ke Grammar Zone (The Form)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
