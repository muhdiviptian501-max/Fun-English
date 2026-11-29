import React, { useState } from 'react';
import { Gamepad2, Star, CheckCircle2, ArrowRight } from 'lucide-react';
import { GuideHelper } from '../GuideHelper';
import { Game1VerbMatching } from '../games/Game1VerbMatching';
import { Game2RegularIrregular } from '../games/Game2RegularIrregular';
import { Game3CompleteSentence } from '../games/Game3CompleteSentence';
import { Game4TimeDetective } from '../games/Game4TimeDetective';
import { Game5SentenceBuilder } from '../games/Game5SentenceBuilder';
import { soundEngine } from '../../utils/audio';

export interface GameResult {
  score: number;
  stars: number;
  completed: boolean;
}

interface Page09GameZoneProps {
  gameResults: Record<number, GameResult>;
  onSaveGameResult: (gameId: number, score: number, stars: number) => void;
  onNext: () => void;
}

const GAME_TABS = [
  { id: 1, label: '1. Verb Matching', short: 'Pecah Balon' },
  { id: 2, label: '2. Regular/Irregular', short: 'Group Sort' },
  { id: 3, label: '3. Complete Sentence', short: 'Isi Kalimat' },
  { id: 4, label: '4. Time Detective', short: 'Detektif Waktu' },
  { id: 5, label: '5. Sentence Builder', short: 'Lego Kalimat' },
];

export const Page09GameZone: React.FC<Page09GameZoneProps> = ({
  gameResults,
  onSaveGameResult,
  onNext,
}) => {
  const [activeGame, setActiveGame] = useState<number>(1);

  const completedCount = Object.values(gameResults).filter((r) => r.completed).length;
  const totalStars = Object.values(gameResults).reduce((sum, r) => sum + r.stars, 0);

  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="Welcome to the Game Zone! Complete all 5 interactive missions to collect Explorer Stars!"
        messageId="Selamat datang di Game Zone! Mainkan dan selesaikan ke-5 permainan interaktif di bawah ini untuk mengumpulkan Bintang Penjelajah!"
      />

      {/* Game Zone Summary & Mission Selector */}
      <div className="panel-navy-3d rounded-3xl p-5 sm:p-6 text-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-orange-500 border-2 border-amber-200 flex items-center justify-center">
              <Gamepad2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Game Zone — Let&apos;s Play!</h2>
              <p className="text-xs sm:text-sm text-sky-200">
                Misi Selesai: {completedCount}/5 · Total Bintang: {totalStars}/15
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playTimeWarp();
              onNext();
            }}
            className="btn-3d btn-3d-gold px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Lanjut ke Evaluasi 20 Soal</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {GAME_TABS.map((tab) => {
            const res = gameResults[tab.id];
            const isActive = activeGame === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setActiveGame(tab.id);
                }}
                className={`btn-3d p-3 rounded-2xl text-left cursor-pointer ${
                  isActive
                    ? 'btn-3d-orange'
                    : res?.completed
                      ? 'btn-3d-green'
                      : 'btn-3d-white'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold truncate">{tab.label}</span>
                  {res?.completed && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-[11px] opacity-85 truncate">{tab.short}</span>
                  {res?.completed && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold">
                      <Star className="w-3 h-3 fill-amber-300 text-amber-300" />
                      {res.stars}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Game Arena */}
      <div className="card-3d rounded-3xl p-5 sm:p-6">
        {activeGame === 1 && (
          <Game1VerbMatching onComplete={(score, stars) => onSaveGameResult(1, score, stars)} />
        )}
        {activeGame === 2 && (
          <Game2RegularIrregular
            onComplete={(score, stars) => onSaveGameResult(2, score, stars)}
          />
        )}
        {activeGame === 3 && (
          <Game3CompleteSentence
            onComplete={(score, stars) => onSaveGameResult(3, score, stars)}
          />
        )}
        {activeGame === 4 && (
          <Game4TimeDetective
            onComplete={(score, stars) => onSaveGameResult(4, score, stars)}
          />
        )}
        {activeGame === 5 && (
          <Game5SentenceBuilder
            onComplete={(score, stars) => onSaveGameResult(5, score, stars)}
          />
        )}
      </div>
    </div>
  );
};
