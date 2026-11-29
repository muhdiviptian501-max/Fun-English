import React, { useRef } from 'react';
import { X, Download, Upload, RotateCcw, CheckCircle2, BookOpen } from 'lucide-react';
import { SchoolCrest } from './SchoolCrest';
import { downloadMpiZipPackage } from '../utils/zipExporter';
import { soundEngine } from '../utils/audio';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  customLogoUrl: string | null;
  onUpdateLogo: (url: string | null) => void;
}

const NINE_SOURCE_PARTS = [
  '1. Introduction: Simple Past Tense – Let’s Explore the Past!',
  '2. Definition: An action that happened in the past.',
  '3. Examples: I played football yesterday. She ate ice cream last week. They went to Bali last year.',
  '4. The Form: Subject + Verb 2 (+ Object)',
  '5. Regular Verbs: Play–Played, Watch–Watched, Visit–Visited',
  '6. Irregular Verbs: Go–Went, See–Saw, Take–Took',
  '7. Time Expressions: Yesterday, Last week, Last month, Last year, In the past',
  "8. Negative & Question: did not (didn't) + Verb 1, Did + Subject + Verb 1? Yes, I did. / No, I didn't.",
  '9. Motivation: Keep Learning and Practice! You Can Do It!',
];

export const AboutModal: React.FC<AboutModalProps> = ({
  isOpen,
  onClose,
  customLogoUrl,
  onUpdateLogo,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateLogo(reader.result);
        soundEngine.playCorrect();
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
    >
      <div className="card-3d rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 animate-pop-in">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <SchoolCrest customLogoUrl={customLogoUrl} size="lg" />
            <div>
              <h2 id="about-modal-title" className="text-2xl font-bold text-slate-900">
                ENGLISH IS FUN – About This App
              </h2>
              <p className="text-sm text-slate-600">
                Grade 8 English · SMPN 5 Jember · Designed by Azmi Viptian
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            className="btn-3d btn-3d-white p-2 rounded-xl cursor-pointer shrink-0"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* School Logo Customizer */}
        <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 mb-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900">SMPN 5 Jember School Logo</p>
            <p className="text-xs text-slate-600">
              Use the built-in crest or upload your school logo image (PNG/JPG). Uploaded images
              are saved locally in this browser for the current site URL.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                fileInputRef.current?.click();
              }}
              className="btn-3d btn-3d-blue px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Logo</span>
            </button>
            {customLogoUrl && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onUpdateLogo(null);
                }}
                className="btn-3d btn-3d-white px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Default</span>
              </button>
            )}
          </div>
        </div>

        {/* 9 Source Parts Checklist */}
        <div className="panel-navy-3d rounded-2xl p-5 text-white mb-5">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-amber-300" />
            <h3 className="text-lg font-bold text-amber-300">
              9 Core Lessons of Simple Past Tense
            </h3>
          </div>
          <ul className="space-y-2 text-xs sm:text-sm text-sky-100">
            {NINE_SOURCE_PARTS.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Offline ZIP Package Export */}
        <div className="rounded-2xl bg-amber-50 border-2 border-amber-300 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900">
              Storyboard, User Guide & Offline Reference (.ZIP)
            </p>
            <p className="text-xs text-slate-700 mt-0.5">
              Includes the 10-page Storyboard, Teacher & Student Guide, and an Offline HTML Study Sheet.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              downloadMpiZipPackage();
            }}
            className="btn-3d btn-3d-orange px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Download .ZIP</span>
          </button>
        </div>
      </div>
    </div>
  );
};
