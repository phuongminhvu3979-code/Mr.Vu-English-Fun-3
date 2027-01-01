import React, { useState } from 'react';
import { Volume2, Turtle, Sparkles, Loader2 } from 'lucide-react';
import type { UnitData } from '../../types/curriculum';
import { fetchGeminiTtsUrl, speakBrowserEnglish } from '../../services/api';

interface PronunciationModuleProps {
  unit: UnitData;
}

export const PronunciationModule: React.FC<PronunciationModuleProps> = ({ unit }) => {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [loadingAiId, setLoadingAiId] = useState<string | null>(null);

  const handleSpeak = async (id: string, text: string, rate = 0.95) => {
    setPlayingId(id);
    await speakBrowserEnglish(text, rate);
    setPlayingId((curr) => (curr === id ? null : curr));
  };

  const handleAiVoice = async (id: string, text: string) => {
    setLoadingAiId(id);
    try {
      const url = await fetchGeminiTtsUrl(
        text,
        'Kore',
        'Crisp, slow British-English pronunciation model for a student learning vocabulary'
      );
      const audio = new Audio(url);
      setPlayingId(id);
      audio.onended = () => setPlayingId((curr) => (curr === id ? null : curr));
      await audio.play();
    } catch {
      await handleSpeak(id, text, 0.85);
    } finally {
      setLoadingAiId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Unit Pronunciation Rule Card */}
      <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-6">
        <div className="text-xs font-semibold text-sky-700">
          Trọng tâm phát âm · Unit {unit.unitNumber}
        </div>
        <h2 className="text-xl font-bold text-slate-900 font-display mt-1">
          {unit.pronunciationFocus.topicEn}
        </h2>
        <p className="text-sm text-slate-700 mt-2 leading-relaxed">
          {unit.pronunciationFocus.tipVi}
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {unit.pronunciationFocus.samplePairs.map((pair, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSpeak(`pair-${idx}`, pair.replace(/\/[^/]+\//g, '').replace(/vs\./g, ','))}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono font-medium bg-white border border-sky-200 text-slate-800 hover:border-sky-400 rounded-xl transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
              <span>{pair}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Full Vocabulary Pronunciation Table / Grid */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-slate-900 font-display">
            Toàn bộ từ vựng Unit {unit.unitNumber} ({unit.vocabulary.length} từ)
          </h3>
          <p className="text-xs text-slate-500">
            Bấm vào nút loa để nghe phát âm chuẩn, nghe chậm hoặc nghe cả câu ví dụ.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {unit.vocabulary.map((item, idx) => {
            const isSpeakingWord = playingId === `${item.id}-word`;
            const isSpeakingEx = playingId === `${item.id}-ex`;
            const isLoadingAi = loadingAiId === `${item.id}-ai`;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-sky-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="text-xs font-semibold text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <h4 className="text-lg font-bold text-slate-900 font-display">{item.word}</h4>
                        <span className="text-xs font-medium text-slate-500 italic">({item.pos})</span>
                      </div>
                      <div className="mt-1 font-mono text-sm text-sky-700 font-medium">{item.ipa}</div>
                      <p className="mt-1.5 text-sm font-semibold text-slate-800">{item.meaningVi}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSpeak(`${item.id}-word`, item.word, 0.95)}
                        title="Nghe phát âm chuẩn"
                        className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors cursor-pointer ${
                          isSpeakingWord
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100'
                        }`}
                        aria-label={`Nghe phát âm từ ${item.word}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSpeak(`${item.id}-slow`, item.word, 0.65)}
                        title="Nghe đọc chậm từng âm"
                        className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                        aria-label={`Nghe chậm từ ${item.word}`}
                      >
                        <Turtle className="w-4 h-4" />
                      </button>

                      <button
                        type="button"
                        disabled={isLoadingAi}
                        onClick={() => handleAiVoice(`${item.id}-ai`, `${item.word}. ${item.exampleEn}`)}
                        title="Nghe giọng AI chuẩn"
                        className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200 bg-white text-sky-700 hover:bg-sky-50 transition-colors cursor-pointer disabled:opacity-50"
                        aria-label={`Nghe giọng AI cho từ ${item.word}`}
                      >
                        {isLoadingAi ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Example Sentence */}
                <div className="pt-3.5 border-t border-slate-100 flex items-start justify-between gap-3">
                  <div className="space-y-1 text-sm">
                    <p className="text-slate-800 leading-relaxed">“{item.exampleEn}”</p>
                    <p className="text-xs text-slate-500">{item.exampleVi}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSpeak(`${item.id}-ex`, item.exampleEn, 0.92)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                      isSpeakingEx
                        ? 'bg-sky-600 text-white'
                        : 'text-sky-700 bg-sky-50 hover:bg-sky-100'
                    }`}
                  >
                    Nghe câu
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
