import React, { useState } from 'react';
import { Volume2, Languages } from 'lucide-react';
import { ASSETS } from '../data/mpiData';
import { speakEnglish, soundEngine } from '../utils/audio';

interface GuideHelperProps {
  messageEn: string;
  messageId: string;
  guideName?: string;
}

export const GuideHelper: React.FC<GuideHelperProps> = ({
  messageEn,
  messageId,
  guideName = 'Raka · Time Explorer Guide',
}) => {
  const [showId, setShowId] = useState(true);

  return (
    <div className="card-3d rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4">
      <div className="relative shrink-0">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border-3 border-sky-300 shadow-lg bg-sky-100">
          <img
            src={ASSETS.guideBoy}
            alt="Raka 3D Cartoon Time Explorer Guide"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>

      <div className="flex-1 min-w-0 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2 mb-1.5">
          <span className="text-xs font-bold tracking-wide text-sky-800">
            {guideName}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                speakEnglish(messageEn);
              }}
              className="btn-3d btn-3d-blue px-2.5 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              title="Dengarkan pengucapan Bahasa Inggris"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Listen</span>
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setShowId((prev) => !prev);
              }}
              className="btn-3d btn-3d-white px-2.5 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              title="Tampilkan atau sembunyikan terjemahan Bahasa Indonesia"
            >
              <Languages className="w-3.5 h-3.5 text-sky-700" />
              <span>{showId ? 'Hide ID' : 'Show ID'}</span>
            </button>
          </div>
        </div>

        <p className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
          "{messageEn}"
        </p>
        {showId && (
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-snug">
            {messageId}
          </p>
        )}
      </div>
    </div>
  );
};
