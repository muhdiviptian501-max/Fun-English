import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, Film, MessageCircleQuestion, CheckCircle2, ArrowRight, Volume2 } from 'lucide-react';
import { ASSETS } from '../../data/mpiData';
import { GuideHelper } from '../GuideHelper';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Page03ApperceptionProps {
  onNext: () => void;
}

interface StoryFrame {
  timeRange: string;
  captionEn: string;
  captionId: string;
  image: string;
  highlightVerb: string;
}

const STORY_FRAMES: StoryFrame[] = [
  {
    timeRange: '00:00 – 00:09 · Morning Time Machine',
    captionEn: 'Yesterday morning, Raka opened his golden time-travel diary.',
    captionId: 'Kemarin pagi, Raka membuka buku catatan penjelajah waktunya.',
    image: ASSETS.heroAdventure,
    highlightVerb: 'opened',
  },
  {
    timeRange: '00:09 – 00:18 · Afternoon at School',
    captionEn: 'After school, he played football with his friends on the field.',
    captionId: 'Sepulang sekolah, ia bermain sepak bola bersama teman-temannya di lapangan.',
    image: ASSETS.footballScene,
    highlightVerb: 'played',
  },
  {
    timeRange: '00:18 – 00:27 · Cozy Cafe Break',
    captionEn: 'Later, his sister Dina ate colorful ice cream at the cozy cafe.',
    captionId: 'Setelah itu, adiknya Dina makan es krim warna-warni di kafe.',
    image: ASSETS.iceCreamScene,
    highlightVerb: 'ate',
  },
  {
    timeRange: '00:27 – 00:36 · Memory of Bali',
    captionEn: 'And last year, their whole class went to Bali together!',
    captionId: 'Dan tahun lalu, seluruh kelas mereka pergi berwisata ke Bali bersama!',
    image: ASSETS.baliScene,
    highlightVerb: 'went',
  },
];

const QUICK_ANSWERS_Q1 = ['I studied English', 'I played football', 'I helped my parents', 'I watched a movie'];
const QUICK_ANSWERS_Q2 = ['I stayed at home', 'I went to the park', 'I visited my grandma', 'I went to the beach'];

export const Page03Apperception: React.FC<Page03ApperceptionProps> = ({ onNext }) => {
  const TOTAL_SECONDS = 36;
  const [elapsed, setElapsed] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [ansQ1, setAnsQ1] = useState('');
  const [ansQ2, setAnsQ2] = useState('');
  const [ansQ3, setAnsQ3] = useState<'yes' | 'no' | null>(null);

  const frameIndex = Math.min(3, Math.floor(elapsed / 9));
  const currentFrame = STORY_FRAMES[frameIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= TOTAL_SECONDS) {
          setIsPlaying(false);
          return TOTAL_SECONDS;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying]);

  // Speak caption gently when frame changes while playing
  useEffect(() => {
    if (isPlaying && elapsed % 9 === 0 && elapsed < TOTAL_SECONDS) {
      speakEnglish(STORY_FRAMES[Math.floor(elapsed / 9)].captionEn);
    }
  }, [elapsed, isPlaying]);

  const handleTogglePlay = () => {
    soundEngine.playClick();
    if (elapsed >= TOTAL_SECONDS) {
      setElapsed(0);
      setIsPlaying(true);
      speakEnglish(STORY_FRAMES[0].captionEn);
    } else {
      const next = !isPlaying;
      setIsPlaying(next);
      if (next) speakEnglish(currentFrame.captionEn);
    }
  };

  const handleReplay = () => {
    soundEngine.playPop();
    setElapsed(0);
    setIsPlaying(true);
    speakEnglish(STORY_FRAMES[0].captionEn);
  };

  const answeredCount =
    (ansQ1.trim() ? 1 : 0) + (ansQ2.trim() ? 1 : 0) + (ansQ3 !== null ? 1 : 0);

  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="Watch this 36-second story about yesterday, then think about your own activities!"
        messageId="Tonton animasi cerita berdurasi 36 detik tentang kejadian kemarin, lalu ceritakan aktivitasmu sendiri sebelum kita masuk ke rumus!"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Interactive 36-Second Animated Story Showcase */}
        <div className="lg:col-span-7 card-3d rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl panel-navy-3d flex items-center justify-center">
                <Film className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Discover the Past · Animasi Cerita (36 Detik)
                </h2>
                <p className="text-xs text-slate-600">{currentFrame.timeRange}</p>
              </div>
            </div>
            <span className="font-mono-num text-sm font-bold text-sky-800 bg-sky-100 px-3 py-1 rounded-xl border border-sky-200">
              {String(elapsed).padStart(2, '0')}s / {TOTAL_SECONDS}s
            </span>
          </div>

          {/* Animated Stage */}
          <div className="relative rounded-2xl overflow-hidden border-3 border-sky-200 bg-slate-900 aspect-video">
            <img
              key={currentFrame.image}
              src={currentFrame.image}
              alt={currentFrame.captionEn}
              className={`w-full h-full object-cover transition-transform duration-1000 ${
                isPlaying ? 'scale-105' : 'scale-100'
              }`}
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />

            <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-300">
                  Scene {frameIndex + 1} of 4 · Past Action: &ldquo;{currentFrame.highlightVerb}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    speakEnglish(currentFrame.captionEn);
                  }}
                  className="btn-3d btn-3d-white px-2.5 py-1 rounded-lg text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-sky-700" />
                  <span>Voice</span>
                </button>
              </div>
              <p className="text-base sm:text-lg font-bold leading-snug">
                {currentFrame.captionEn}
              </p>
              <p className="text-xs sm:text-sm text-sky-200">{currentFrame.captionId}</p>
            </div>
          </div>

          {/* Playback Controls + Scene Jumpers */}
          <div className="space-y-3">
            <div className="w-full h-3 rounded-full bg-sky-100 border border-sky-200 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-500 via-amber-400 to-orange-500 transition-all duration-300"
                style={{ width: `${(elapsed / TOTAL_SECONDS) * 100}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="btn-3d btn-3d-orange px-4 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  <span>{isPlaying ? 'Pause' : elapsed >= TOTAL_SECONDS ? 'Play Again' : 'Play Story'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="btn-3d btn-3d-white px-3.5 py-2 rounded-xl text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Replay</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {STORY_FRAMES.map((frame, i) => (
                  <button
                    key={frame.timeRange}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setElapsed(i * 9);
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                      frameIndex === i
                        ? 'bg-slate-900 text-amber-300'
                        : 'bg-sky-100 text-slate-700 hover:bg-sky-200'
                    }`}
                  >
                    Scene {i + 1}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: 3 Starter Questions (Apersepsi) */}
        <div className="lg:col-span-5 card-3d rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl panel-gold-3d flex items-center justify-center shrink-0">
                <MessageCircleQuestion className="w-5 h-5 text-amber-900" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Pertanyaan Pemantik
                </h3>
                <p className="text-xs text-slate-600">
                  Jawab pertanyaan singkat tentang pengalamanmu sebelum belajar rumus!
                </p>
              </div>
            </div>

            {/* Q1 */}
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2">
              <p className="text-sm font-bold text-slate-900">
                1. What did you do yesterday?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ANSWERS_Q1.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setAnsQ1(chip);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      ansQ1 === chip
                        ? 'bg-sky-600 text-white'
                        : 'bg-white border border-sky-200 text-slate-700 hover:bg-sky-100'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={ansQ1}
                onChange={(e) => setAnsQ1(e.target.value)}
                placeholder="Atau ketik jawabanmu di sini..."
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-xs font-medium focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Q2 */}
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2">
              <p className="text-sm font-bold text-slate-900">
                2. Where did you go last weekend?
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_ANSWERS_Q2.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setAnsQ2(chip);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      ansQ2 === chip
                        ? 'bg-sky-600 text-white'
                        : 'bg-white border border-sky-200 text-slate-700 hover:bg-sky-100'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={ansQ2}
                onChange={(e) => setAnsQ2(e.target.value)}
                placeholder="Atau ketik tempat yang kamu kunjungi..."
                className="w-full px-3 py-1.5 rounded-xl bg-white border border-sky-200 text-xs font-medium focus:outline-none focus:border-sky-500"
              />
            </div>

            {/* Q3 */}
            <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5 space-y-2">
              <p className="text-sm font-bold text-slate-900">
                3. Did you play with your friends yesterday?
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playCorrect();
                    setAnsQ3('yes');
                    speakEnglish('Yes, I did.');
                  }}
                  className={`btn-3d px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    ansQ3 === 'yes' ? 'btn-3d-green' : 'btn-3d-white'
                  }`}
                >
                  Yes, I did.
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setAnsQ3('no');
                    speakEnglish("No, I didn't.");
                  }}
                  className={`btn-3d px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    ansQ3 === 'no' ? 'btn-3d-orange' : 'btn-3d-white'
                  }`}
                >
                  No, I didn&apos;t.
                </button>
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-2">
            {answeredCount > 0 && (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Bagus! Kamu sudah berbagi {answeredCount}/3 pengalaman masa lalumu.</span>
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNext();
              }}
              className="btn-3d btn-3d-blue w-full py-3 rounded-2xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Lanjut ke Materi: Pengertian & Contoh</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
