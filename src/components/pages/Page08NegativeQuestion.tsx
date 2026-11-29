import React, { useState } from 'react';
import { Volume2, AlertTriangle, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { GuideHelper } from '../GuideHelper';
import { soundEngine, speakEnglish } from '../../utils/audio';

interface Page08NegativeQuestionProps {
  onNext: () => void;
}

interface TransformerSample {
  id: string;
  subject: string;
  v1: string;
  v2: string;
  object: string;
  positive: string;
  negative: string;
  question: string;
  shortYes: string;
  shortNo: string;
}

const TRANSFORMER_SAMPLES: TransformerSample[] = [
  {
    id: 'play-football',
    subject: 'I',
    v1: 'play',
    v2: 'played',
    object: 'football',
    positive: 'I played football.',
    negative: 'I did not play football.',
    question: 'Did you play football?',
    shortYes: 'Yes, I did.',
    shortNo: "No, I didn't.",
  },
  {
    id: 'eat-icecream',
    subject: 'She',
    v1: 'eat',
    v2: 'ate',
    object: 'ice cream',
    positive: 'She ate ice cream.',
    negative: 'She did not eat ice cream.',
    question: 'Did she eat ice cream?',
    shortYes: 'Yes, she did.',
    shortNo: "No, she didn't.",
  },
  {
    id: 'go-bali',
    subject: 'They',
    v1: 'go',
    v2: 'went',
    object: 'to Bali',
    positive: 'They went to Bali.',
    negative: 'They did not go to Bali.',
    question: 'Did they go to Bali?',
    shortYes: 'Yes, they did.',
    shortNo: "No, they didn't.",
  },
  {
    id: 'watch-tv',
    subject: 'He',
    v1: 'watch',
    v2: 'watched',
    object: 'television',
    positive: 'He watched television.',
    negative: 'He did not watch television.',
    question: 'Did he watch television?',
    shortYes: 'Yes, he did.',
    shortNo: "No, he didn't.",
  },
];

export const Page08NegativeQuestion: React.FC<Page08NegativeQuestionProps> = ({ onNext }) => {
  const [sampleIdx, setSampleIdx] = useState(0);
  const [mode, setMode] = useState<'positive' | 'negative' | 'question'>('negative');
  const [shortReply, setShortReply] = useState<'yes' | 'no'>('yes');

  const sample = TRANSFORMER_SAMPLES[sampleIdx];
  const activeSentence =
    mode === 'positive'
      ? sample.positive
      : mode === 'negative'
        ? sample.negative
        : sample.question;

  return (
    <div className="space-y-6 animate-pop-in">
      <GuideHelper
        messageEn="Golden Rule! After DID or DID NOT (didn't), always use Verb 1 — never Verb 2!"
        messageId="Aturan Emas! Setelah kata did atau did not (didn't), kata kerja HARUS kembali ke Verb 1. Perhatikan perubahan bentuknya di bawah ini!"
      />

      {/* Two Core Formula Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="panel-navy-3d rounded-3xl p-6 text-white space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-amber-300">Negative Sentence (-)</h2>
            <span className="text-xs font-semibold text-sky-200">Kalimat Negatif</span>
          </div>
          <div className="rounded-2xl bg-slate-950/50 border border-sky-400/40 p-4 text-center">
            <p className="text-base sm:text-lg font-bold">
              Subject + <span className="text-orange-400">did not (didn&apos;t)</span> +{' '}
              <span className="text-emerald-400 underline decoration-2">Verb 1</span>
            </p>
          </div>
          <p className="text-sm text-sky-100">
            Example: <strong>I did not play football.</strong> (atau <em>I didn&apos;t play football.</em>)
          </p>
        </div>

        <div className="panel-navy-3d rounded-3xl p-6 text-white space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-amber-300">Interrogative Sentence (?)</h2>
            <span className="text-xs font-semibold text-sky-200">Kalimat Tanya</span>
          </div>
          <div className="rounded-2xl bg-slate-950/50 border border-sky-400/40 p-4 text-center">
            <p className="text-base sm:text-lg font-bold">
              <span className="text-orange-400">Did</span> + Subject +{' '}
              <span className="text-emerald-400 underline decoration-2">Verb 1</span> + Object?
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-sky-100">
            <span>Example: <strong>Did you play football?</strong></span>
            <span className="text-amber-300 font-semibold">Yes, I did. / No, I didn&apos;t.</span>
          </div>
        </div>
      </div>

      {/* Interactive Live Sentence Transformer */}
      <div className="card-3d rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-slate-900">
              Interactive Sentence Transformer
            </h3>
            <p className="text-xs sm:text-sm text-slate-600">
              Pilih kalimat, lalu ubah antara Positif (+), Negatif (-), dan Tanya (?)!
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {TRANSFORMER_SAMPLES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setSampleIdx(idx);
                }}
                className={`btn-3d px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                  sampleIdx === idx ? 'btn-3d-gold' : 'btn-3d-white'
                }`}
              >
                {s.positive}
              </button>
            ))}
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-3 max-w-xl">
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              setMode('positive');
              speakEnglish(sample.positive);
            }}
            className={`btn-3d py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-bold cursor-pointer ${
              mode === 'positive' ? 'btn-3d-green' : 'btn-3d-white'
            }`}
          >
            (+) Positive
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              setMode('negative');
              speakEnglish(sample.negative);
            }}
            className={`btn-3d py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-bold cursor-pointer ${
              mode === 'negative' ? 'btn-3d-orange' : 'btn-3d-white'
            }`}
          >
            (-) Negative
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop();
              setMode('question');
              speakEnglish(sample.question);
            }}
            className={`btn-3d py-2.5 px-3 rounded-2xl text-xs sm:text-sm font-bold cursor-pointer ${
              mode === 'question' ? 'btn-3d-blue' : 'btn-3d-white'
            }`}
          >
            (?) Question
          </button>
        </div>

        {/* Animated Sentence Breakdown Stage */}
        <div
          key={`${sample.id}-${mode}`}
          className="rounded-3xl bg-sky-50 border-2 border-sky-200 p-6 space-y-4 animate-pop-in"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-500">
                {mode === 'positive' && 'Kalimat Positif: Menggunakan Verb 2'}
                {mode === 'negative' && `Kalimat Negatif: "did not" muncul → "${sample.v2}" kembali ke Verb 1 "${sample.v1}"`}
                {mode === 'question' && `Kalimat Tanya: "Did" di depan → "${sample.v2}" kembali ke Verb 1 "${sample.v1}"`}
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900">
                {mode === 'positive' && (
                  <>
                    <span>{sample.subject} </span>
                    <span className="text-emerald-600 underline decoration-2">{sample.v2}</span>
                    <span> {sample.object}.</span>
                  </>
                )}
                {mode === 'negative' && (
                  <>
                    <span>{sample.subject} </span>
                    <span className="text-orange-600">did not</span>{' '}
                    <span className="text-sky-700 underline decoration-2">{sample.v1}</span>
                    <span> {sample.object}.</span>
                  </>
                )}
                {mode === 'question' && (
                  <>
                    <span className="text-orange-600">Did</span>{' '}
                    <span>{sample.subject === 'I' ? 'you' : sample.subject.toLowerCase()} </span>
                    <span className="text-sky-700 underline decoration-2">{sample.v1}</span>
                    <span> {sample.object}?</span>
                  </>
                )}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                speakEnglish(activeSentence);
              }}
              className="btn-3d btn-3d-blue px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shrink-0"
            >
              <Volume2 className="w-4 h-4" />
              <span>Listen</span>
            </button>
          </div>

          {mode === 'question' && (
            <div className="pt-2 border-t border-sky-200 flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-700">Short Answers:</span>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playCorrect();
                  setShortReply('yes');
                  speakEnglish(sample.shortYes);
                }}
                className={`btn-3d px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  shortReply === 'yes' ? 'btn-3d-green' : 'btn-3d-white'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{sample.shortYes}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setShortReply('no');
                  speakEnglish(sample.shortNo);
                }}
                className={`btn-3d px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  shortReply === 'no' ? 'btn-3d-orange' : 'btn-3d-white'
                }`}
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{sample.shortNo}</span>
              </button>
            </div>
          )}

          <div className="rounded-2xl bg-amber-50 border border-amber-300 p-3 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Perhatian:</strong> Jangan tulis <em>&ldquo;I did not played&rdquo;</em> atau{' '}
              <em>&ldquo;Did you played?&rdquo;</em>. Setelah <strong>did / didn&apos;t</strong>, selalu pakai{' '}
              <strong>Verb 1 ({sample.v1})</strong>!
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            soundEngine.playTimeWarp();
            onNext();
          }}
          className="btn-3d btn-3d-orange px-6 py-3 rounded-2xl text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <span>Masuk ke Game Zone (5 Permainan!)</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
