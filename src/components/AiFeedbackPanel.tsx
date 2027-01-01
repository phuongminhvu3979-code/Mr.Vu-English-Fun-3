import React from 'react';
import { AlertCircle, Sparkles, RefreshCw } from 'lucide-react';
import type { AiGradeResponse } from '../types/curriculum';

interface AiFeedbackPanelProps {
  studentName: string;
  studentClass: string;
  topicLabel: string;
  loading: boolean;
  error: string | null;
  result: AiGradeResponse | null;
  instantScore?: {
    correctCount: number;
    totalCount: number;
    score10: number;
  } | null;
  statsSynced?: boolean;
  onRetry?: () => void;
  retryLabel?: string;
}

export const AiFeedbackPanel: React.FC<AiFeedbackPanelProps> = ({
  studentName,
  studentClass,
  topicLabel,
  loading,
  error,
  result,
  instantScore,
  onRetry,
  retryLabel = 'Làm lại bài tập này',
}) => {
  const scoreSummary = result
    ? {
        score10: result.score10,
        correctCount: result.correctCount,
        totalCount: result.totalCount,
      }
    : instantScore || null;

  if (!loading && !error && !scoreSummary) return null;

  const isExcellent = (scoreSummary?.score10 ?? 0) >= 8;
  const isGood = (scoreSummary?.score10 ?? 0) >= 5 && (scoreSummary?.score10 ?? 0) < 8;

  return (
    <section
      aria-label="Kết quả chấm điểm và nhận xét từ AI"
      className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 md:p-8 shadow-sm"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-200">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{studentName}</span>
            <span aria-hidden="true">·</span>
            <span>Lớp {studentClass}</span>
            <span aria-hidden="true">·</span>
            <span>{topicLabel}</span>
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-slate-900 font-display flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-600 shrink-0" />
            <span>Kết quả bài làm & Nhận xét AI</span>
          </h3>
        </div>

        {scoreSummary && (
          <div className="flex items-center gap-4 shrink-0">
            <div
              className={`px-5 py-3 rounded-xl border text-center ${
                isExcellent
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : isGood
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="text-xs font-medium opacity-80">Điểm số</div>
              <div className="text-2xl font-bold tabular-nums font-display">
                {scoreSummary.score10.toFixed(1)}
                <span className="text-sm font-normal opacity-75"> / 10</span>
              </div>
              <div className="text-xs tabular-nums mt-0.5">
                Đúng {scoreSummary.correctCount}/{scoreSummary.totalCount} câu
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {loading && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 flex items-center gap-3 text-sky-900">
            <div className="h-5 w-5 rounded-full border-2 border-sky-600 border-t-transparent animate-spin shrink-0" />
            <p className="text-sm font-medium">
              Gia sư AI đang viết lời giải thích chi tiết và lời khích lệ cho {studentName}...
            </p>
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-sm text-rose-800">{error}</div>
          </div>
        )}

        {result && (
          <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-5">
            <p className="text-slate-900 text-base leading-relaxed font-medium">
              {result.overallEncouragement}
            </p>
            {result.studyTip && (
              <p className="mt-3 text-sm text-sky-900">
                <span className="font-semibold">Mẹo ghi nhớ nhanh: </span>
                {result.studyTip}
              </p>
            )}
          </div>
        )}

        {onRetry && !loading && (
          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{retryLabel}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
