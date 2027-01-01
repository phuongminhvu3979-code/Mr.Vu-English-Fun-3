import React, { useState } from 'react';
import { BookMarked, CheckCircle2, XCircle, Sparkles, AlertTriangle, Volume2 } from 'lucide-react';
import type { AiGradeResponse, StudentProfile, UnitData } from '../../types/curriculum';
import { AiFeedbackPanel } from '../AiFeedbackPanel';
import { requestAiGrading, speakBrowserEnglish, submitScoreStatistics } from '../../services/api';

interface GrammarModuleProps {
  unit: UnitData;
  student: StudentProfile;
  onRecordSaved: () => void;
}

export const GrammarModule: React.FC<GrammarModuleProps> = ({
  unit,
  student,
  onRecordSaved,
}) => {
  const { points, practice } = unit.grammar;
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiGradeResponse | null>(null);
  const [synced, setSynced] = useState(false);

  const optionLabels = ['A', 'B', 'C', 'D'];

  const instantScore = done
    ? (() => {
        const correctCount = practice.reduce(
          (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
          0
        );
        return {
          correctCount,
          totalCount: practice.length,
          score10: Number(((correctCount / practice.length) * 10).toFixed(1)),
        };
      })()
    : null;

  const handleSubmit = async () => {
    if (Object.keys(answers).length < practice.length || loading) return;
    setDone(true);
    setLoading(true);
    setErr(null);
    setSynced(false);

    const correctCount = practice.reduce(
      (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / practice.length) * 10).toFixed(1));

    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: `Unit ${unit.unitNumber} - Grammar`,
      score: score10,
    }).then(() => {
      setSynced(true);
      onRecordSaved();
    });

    try {
      const res = await requestAiGrading({
        studentName: student.studentName,
        studentClass: student.studentClass,
        unitTitle: `Unit ${unit.unitNumber}: ${unit.titleEn}`,
        skillName: `Grammar (${points.map((p) => p.title).join('; ')})`,
        items: practice.map((q, i) => ({
          question: q.question,
          studentAnswer: q.options[answers[i]] ?? '(Chưa chọn)',
          correctAnswer: q.options[q.correctIndex],
        })),
      });
      setAiResult(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Lỗi kết nối AI.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
          Tổng hợp Ngữ pháp trọng tâm (Grammar) — Unit {unit.unitNumber}
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Công thức ngắn gọn, ví dụ minh họa sát chương trình Global Success 9 và bài tập vận dụng nhanh bên dưới.
        </p>
      </div>

      {/* Grammar Summary Points */}
      <div className="space-y-6">
        {points.map((point, idx) => (
          <section
            key={idx}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-5"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sky-700 text-xs font-semibold">
                <BookMarked className="w-4 h-4 shrink-0" />
                <span>Chủ điểm ngữ pháp Unit {unit.unitNumber}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-display">
                {point.title}
              </h3>
            </div>

            {/* Formula Box */}
            <div className="rounded-xl bg-sky-50 border border-sky-200 px-5 py-4">
              <div className="text-xs font-semibold text-sky-800 mb-1">Cấu trúc / Công thức</div>
              <div className="font-mono text-sm sm:text-base font-semibold text-sky-950 break-words">
                {point.formula}
              </div>
            </div>

            <p className="text-base text-slate-700 leading-relaxed">{point.explanationVi}</p>

            {/* Illustrated Examples */}
            <div className="space-y-3">
              <div className="text-xs font-bold text-slate-500">Ví dụ minh họa</div>
              <div className="space-y-2.5">
                {point.examples.map((ex, eIdx) => (
                  <div
                    key={eIdx}
                    className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-base text-slate-900 font-medium leading-relaxed">
                        {ex.en}
                      </p>
                      <p className="text-sm text-slate-600">{ex.vi}</p>
                      <p className="text-xs font-mono text-sky-700 font-semibold pt-0.5">
                        Điểm nhấn: {ex.highlight}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakBrowserEnglish(ex.en.replace(/Direct:|->/g, ''), 0.92)}
                      className="p-2 rounded-lg text-sky-700 bg-white border border-slate-200 hover:bg-sky-50 transition-colors shrink-0 cursor-pointer"
                      aria-label="Nghe câu ví dụ"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Watch out note */}
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-950 leading-relaxed">
                <span className="font-bold">Lưu ý tránh lỗi sai: </span>
                {point.watchOutVi}
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Quick Practice Quiz */}
      <section className="space-y-4 pt-4 border-t border-slate-200">
        <div>
          <h3 className="text-lg font-bold text-slate-900 font-display">
            Kiểm tra nhanh Ngữ pháp Unit {unit.unitNumber} (4 câu)
          </h3>
          <p className="text-sm text-slate-600 mt-0.5">
            Chọn đáp án đúng để củng cố ngay công thức vừa ôn tập.
          </p>
        </div>

        <div className="space-y-4">
          {practice.map((q, qIdx) => {
            const exp = aiResult?.explanations?.find((e) => e.index === qIdx)?.explanationVi;
            return (
              <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <p className="font-semibold text-slate-900 text-base">
                  <span className="text-sky-700 tabular-nums mr-1.5">Câu {qIdx + 1}.</span>
                  {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const chosen = answers[qIdx] === optIdx;
                    const isRight = optIdx === q.correctIndex;
                    let cls = 'bg-white border-slate-200 text-slate-800 hover:border-sky-400';
                    if (!done && chosen) cls = 'bg-sky-50 border-sky-600 text-sky-950 ring-1 ring-sky-600';
                    else if (done && isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                    else if (done && chosen && !isRight) cls = 'bg-rose-50 border-rose-500 text-rose-950';

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={done}
                        onClick={() => setAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-2 min-h-[46px] cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>
                          <strong className="mr-2">{optionLabels[optIdx]}.</strong>
                          {opt}
                        </span>
                        {done && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {done && chosen && !isRight && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {done && exp && (
                  <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                    <span className="font-semibold text-sky-800">Giải thích AI: </span>
                    {exp}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!done && (
          <button
            type="button"
            disabled={Object.keys(answers).length < practice.length || loading}
            onClick={handleSubmit}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
          >
            <Sparkles className="w-4 h-4" />
            <span>Nộp bài Ngữ pháp & Chấm điểm AI</span>
          </button>
        )}

        <AiFeedbackPanel
          studentName={student.studentName}
          studentClass={student.studentClass}
          topicLabel={`Unit ${unit.unitNumber} - Grammar`}
          loading={loading}
          error={err}
          result={aiResult}
          instantScore={instantScore}
          statsSynced={synced}
          onRetry={() => {
            setAnswers({});
            setDone(false);
            setAiResult(null);
            setErr(null);
            setSynced(false);
          }}
        />
      </section>
    </div>
  );
};
