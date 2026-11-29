import React, { useState } from 'react';
import { Volume2, Lightbulb } from 'lucide-react';
import { ASSETS } from '../data/mpiData';
import { speakEnglish, soundEngine } from '../utils/audio';

interface GuideHelperProps {
  messageEn: string;
  tipEn?: string;
  guideName?: string;
}

export const GuideHelper: React.FC<GuideHelperProps> = ({
  messageEn,
  tipEn,
  guideName = 'Raka · Time Explorer Guide',
}) => {
  const [showTip, setShowTip] = useState(true);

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
              title="Listen to English pronunciation"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Listen</span>
            </button>
            {tipEn && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowTip((prev) => !prev);
                }}
                className="btn-3d btn-3d-white px-2.5 py-1 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                title="Show or hide study tip"
              >
                <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                <span>{showTip ? 'Hide Tip' : 'Show Tip'}</span>
              </button>
            )}
          </div>
        </div>

        <p className="text-sm sm:text-base font-semibold text-slate-900 leading-snug">
          &ldquo;{messageEn}&rdquo;
        </p>
        {tipEn && showTip && (
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-snug">
            <strong>Tip:</strong> {tipEn}
          </p>
        )}
      </div>
    </div>
  );
};
