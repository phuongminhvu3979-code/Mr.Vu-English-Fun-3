import React, { useEffect, useState } from 'react';
import {
  Volume2,
  ArrowLeft,
  ArrowRight,
  Shuffle,
  RotateCw,
  CheckCircle2,
  Sparkles,
  Loader2,
} from 'lucide-react';
import type { UnitData, VocabItem } from '../../types/curriculum';
import { VocabIllustration } from '../VocabIllustration';
import { fetchGeminiTtsUrl, speakBrowserEnglish } from '../../services/api';

interface FlashcardModuleProps {
  unit: UnitData;
}

export const FlashcardModule: React.FC<FlashcardModuleProps> = ({ unit }) => {
  const [deck, setDeck] = useState<VocabItem[]>(unit.vocabulary);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState<Record<string, boolean>>({});
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    setDeck(unit.vocabulary);
    setIndex(0);
    setFlipped(false);
    setMastered({});
  }, [unit]);

  const current = deck[index] || unit.vocabulary[0];

  useEffect(() => {
    if (autoSpeak && current) {
      speakBrowserEnglish(current.word, 0.92);
    }
  }, [index, autoSpeak, current]);

  const masteredCount = Object.values(mastered).filter(Boolean).length;

  const handleShuffle = () => {
    const copy = [...deck];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeck(copy);
    setIndex(0);
    setFlipped(false);
  };

  const handleNext = () => {
    setFlipped(false);
    setIndex((i) => (i + 1) % deck.length);
  };

  const handlePrev = () => {
    setFlipped(false);
    setIndex((i) => (i - 1 + deck.length) % deck.length);
  };

  const handlePlayAi = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoadingAi(true);
    try {
      const url = await fetchGeminiTtsUrl(
        `${current.word}. ${current.exampleEn}`,
        'Kore',
        'Friendly clear English teacher voice'
      );
      const audio = new Audio(url);
      await audio.play();
    } catch {
      await speakBrowserEnglish(current.word, 0.9);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
            Flashcard hình ảnh & âm thanh — Unit {unit.unitNumber}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Mỗi thẻ hiển thị đồng thời tranh minh họa và âm thanh đọc tiếng Anh. Nhấn vào thẻ để lật xem nghĩa tiếng Việt và câu ví dụ.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setAutoSpeak((v) => !v)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap ${
              autoSpeak
                ? 'bg-sky-50 border-sky-300 text-sky-800'
                : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            Tự động đọc: {autoSpeak ? 'Bật' : 'Tắt'}
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:border-slate-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Trộn thẻ</span>
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
        <span>
          Thẻ <strong className="text-slate-900">{index + 1}</strong> / {deck.length}
        </span>
        <span>
          Đã thuộc: <strong className="text-emerald-700">{masteredCount}</strong> / {deck.length} từ
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full bg-sky-600 transition-all duration-300"
          style={{ width: `${((index + 1) / deck.length) * 100}%` }}
        />
      </div>

      {/* Interactive 3D Flip Card */}
      <div className="max-w-2xl mx-auto perspective-1000">
        <div
          onClick={() => setFlipped((f) => !f)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          aria-label="Lật thẻ từ vựng"
          className={`relative w-full min-h-[400px] sm:min-h-[430px] transition-transform duration-500 transform-style-3d cursor-pointer ${
            flipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT: Picture + English Word + Audio Simultaneously */}
          <div className="absolute inset-0 backface-hidden rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-500">
                Mặt trước · Nhấn thẻ để xem nghĩa
              </span>
              <span className="text-xs font-medium text-sky-700 flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" />
                Lật thẻ
              </span>
            </div>

            <div className="my-4">
              <VocabIllustration item={current} className="w-full" />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                    {current.word}
                  </h3>
                  <span className="text-sm italic text-slate-500">({current.pos})</span>
                </div>
                <div className="font-mono text-sm text-sky-700 mt-0.5">{current.ipa}</div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    speakBrowserEnglish(current.word, 0.92);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer min-h-[44px]"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Nghe tiếng Anh</span>
                </button>
                <button
                  type="button"
                  onClick={handlePlayAi}
                  disabled={loadingAi}
                  title="Nghe giọng AI chuẩn kèm câu ví dụ"
                  className="inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-sky-50 text-sky-700 transition-colors cursor-pointer"
                >
                  {loadingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* BACK: Meaning + Example Sentence + Audio */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border border-sky-200 bg-sky-50/70 p-6 sm:p-8 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-sky-700">Mặt sau · Nghĩa & Ví dụ</span>
              <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" />
                Quay lại tranh
              </span>
            </div>

            <div className="space-y-5 my-auto py-4">
              <div className="text-center space-y-2">
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                  {current.word}
                </div>
                <div className="font-mono text-base text-sky-700">{current.ipa}</div>
                <div className="text-xl font-bold text-emerald-800 pt-1">{current.meaningVi}</div>
              </div>

              <div className="rounded-xl bg-white border border-slate-200 p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500">Câu ví dụ trong ngữ cảnh</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      speakBrowserEnglish(current.exampleEn, 0.9);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Nghe ví dụ</span>
                  </button>
                </div>
                <p className="text-base text-slate-900 leading-relaxed font-medium">
                  “{current.exampleEn}”
                </p>
                <p className="text-sm text-slate-600">{current.exampleVi}</p>
              </div>
            </div>

            <div className="text-center text-xs text-slate-500">
              Gợi ý hình ảnh: {current.visualCaptionEn}
            </div>
          </div>
        </div>
      </div>

      {/* Controls below Flashcard */}
      <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer min-h-[44px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Thẻ trước</span>
        </button>

        <button
          type="button"
          onClick={() =>
            setMastered((prev) => ({
              ...prev,
              [current.id]: !prev[current.id],
            }))
          }
          className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl border transition-colors cursor-pointer min-h-[44px] ${
            mastered[current.id]
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-50'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{mastered[current.id] ? 'Đã thuộc từ này' : 'Đánh dấu đã thuộc'}</span>
        </button>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors cursor-pointer min-h-[44px]"
        >
          <span>Thẻ tiếp theo</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Mini Deck Quick Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
        {deck.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setIndex(i);
              setFlipped(false);
            }}
            className={`px-3 py-2 rounded-xl text-left text-xs border transition-colors cursor-pointer truncate ${
              i === index
                ? 'bg-sky-50 border-sky-500 text-sky-900 font-bold'
                : mastered[item.id]
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900 font-medium'
                : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
            }`}
          >
            {i + 1}. {item.word}
          </button>
        ))}
      </div>
    </div>
  );
};
