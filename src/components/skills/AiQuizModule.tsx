import React, { useCallback, useEffect, useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Lightbulb,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type {
  AiGradeResponse,
  AiQuizQuestion,
  StudentProfile,
  UnitData,
} from '../../types/curriculum';
import { AiFeedbackPanel } from '../AiFeedbackPanel';
import {
  requestAiGeneratedQuiz,
  requestAiGrading,
  submitScoreStatistics,
} from '../../services/api';

interface AiQuizModuleProps {
  unit: UnitData;
  student: StudentProfile;
  onRecordSaved: () => void;
}

const FOCUS_AREAS = [
  'Tổng hợp (Từ vựng, Ngữ pháp, Giao tiếp)',
  'Từ vựng & Cụm động từ',
  'Ngữ pháp trọng tâm của Unit',
  'Giao tiếp & Đọc hiểu ngắn',
];

export const AiQuizModule: React.FC<AiQuizModuleProps> = ({
  unit,
  student,
  onRecordSaved,
}) => {
  const [focusArea, setFocusArea] = useState(FOCUS_AREAS[0]);
  const [quizTitle, setQuizTitle] = useState('');
  const [questions, setQuestions] = useState<AiQuizQuestion[]>([]);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [shownHints, setShownHints] = useState<Record<number, boolean>>({});
  const [done, setDone] = useState(false);
  const [grading, setGrading] = useState(false);
  const [gradeErr, setGradeErr] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiGradeResponse | null>(null);
  const [synced, setSynced] = useState(false);

  const optionLabels = ['A', 'B', 'C', 'D'];

  const instantScore =
    done && questions.length > 0
      ? (() => {
          const correctCount = questions.reduce(
            (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
            0
          );
          return {
            correctCount,
            totalCount: questions.length,
            score10: Number(((correctCount / questions.length) * 10).toFixed(1)),
          };
        })()
      : null;

  const generateNewQuiz = useCallback(
    async (selectedFocus: string) => {
      setGenerating(true);
      setGenError(null);
      setAnswers({});
      setShownHints({});
      setDone(false);
      setAiResult(null);
      setGradeErr(null);
      setSynced(false);

      try {
        const res = await requestAiGeneratedQuiz({
          studentClass: student.studentClass,
          unitNumber: unit.unitNumber,
          unitTitle: unit.titleEn,
          unitTopicVi: unit.titleVi,
          vocabSample: unit.vocabulary.map((v) => v.word),
          grammarSummary: unit.grammar.points.map((p) => `${p.title} (${p.formula})`).join('; '),
          focusArea: selectedFocus,
        });
        setQuizTitle(res.quizTitle);
        setQuestions(res.questions);
      } catch (e) {
        setGenError(e instanceof Error ? e.message : 'Không thể tạo bộ câu hỏi AI lúc này.');
      } finally {
        setGenerating(false);
      }
    },
    [student.studentClass, unit]
  );

  useEffect(() => {
    generateNewQuiz(focusArea);
    // Only re-trigger automatically when unit changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit.unitNumber]);

  const handleSubmit = async () => {
    if (questions.length === 0 || Object.keys(answers).length < questions.length || grading) return;
    setDone(true);
    setGrading(true);
    setGradeErr(null);
    setSynced(false);

    const correctCount = questions.reduce(
      (acc, q, i) => acc + (answers[i] === q.correctIndex ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / questions.length) * 10).toFixed(1));

    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: `Unit ${unit.unitNumber} - AI Quiz`,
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
        skillName: `Trắc nghiệm ngẫu nhiên Gemini AI (${focusArea})`,
        items: questions.map((q, i) => ({
          question: q.question,
          studentAnswer: q.options[answers[i]] ?? '(Chưa chọn)',
          correctAnswer: q.options[q.correctIndex],
        })),
      });
      setAiResult(res);
    } catch (e) {
      setGradeErr(e instanceof Error ? e.message : 'Lỗi chấm bài AI.');
    } finally {
      setGrading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-sky-700">
            Gemini AI · Đề ngẫu nhiên riêng cho Lớp {student.studentClass}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
            Luyện 4 câu trắc nghiệm ngẫu nhiên — Unit {unit.unitNumber}
          </h2>
          <p className="text-sm text-slate-600">
            Mỗi lần tạo đề là 4 câu hỏi hoàn toàn mới bám sát sách Global Success 9. Chọn đáp án xong, AI sẽ chấm điểm và giải thích chi tiết bằng tiếng Việt.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <select
            aria-label="Chọn trọng tâm câu hỏi AI"
            value={focusArea}
            onChange={(e) => setFocusArea(e.target.value)}
            className="min-h-[44px] px-3.5 py-2 text-sm text-slate-800 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
          >
            {FOCUS_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={generating}
            onClick={() => generateNewQuiz(focusArea)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap cursor-pointer min-h-[44px]"
          >
            {generating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            <span>{generating ? 'Đang tạo đề AI...' : 'Tạo bộ 4 câu mới'}</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {generating && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <Loader2 className="w-8 h-8 text-sky-600 animate-spin mx-auto" />
          <p className="font-semibold text-slate-900">
            Gemini AI đang biên soạn 4 câu hỏi mới cho Lớp {student.studentClass} · Unit {unit.unitNumber}...
          </p>
          <p className="text-sm text-slate-500">Quá trình này chỉ mất vài giây.</p>
        </div>
      )}

      {/* Error State */}
      {!generating && genError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div className="space-y-3">
            <p className="font-semibold text-rose-900">Không thể tạo bộ câu hỏi AI</p>
            <p className="text-sm text-rose-800">{genError}</p>
            <button
              type="button"
              onClick={() => generateNewQuiz(focusArea)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Thử tạo lại</span>
            </button>
          </div>
        </div>
      )}

      {/* Generated 4 Questions */}
      {!generating && !genError && questions.length > 0 && (
        <div className="space-y-4">
          {quizTitle && (
            <div className="text-sm font-semibold text-slate-500">
              Bộ đề hiện tại: <span className="text-slate-900">{quizTitle}</span>
            </div>
          )}

          {questions.map((q, qIdx) => {
            const exp = aiResult?.explanations?.find((e) => e.index === qIdx)?.explanationVi;
            const hintVisible = shownHints[qIdx];

            return (
              <div key={qIdx} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="text-xs font-medium text-slate-500">
                      Câu {qIdx + 1} / {questions.length} · {q.skillTag}
                    </div>
                    <p className="text-base font-semibold text-slate-900 leading-relaxed">
                      {q.question}
                    </p>
                  </div>

                  {!done && q.hintVi && (
                    <button
                      type="button"
                      onClick={() => setShownHints((prev) => ({ ...prev, [qIdx]: !prev[qIdx] }))}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg cursor-pointer shrink-0"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>{hintVisible ? 'Ẩn gợi ý' : 'Gợi ý nhẹ'}</span>
                    </button>
                  )}
                </div>

                {hintVisible && !done && (
                  <p className="text-xs text-amber-900 bg-amber-50/70 border border-amber-200 rounded-xl px-3.5 py-2.5">
                    <span className="font-semibold">Gợi ý: </span>
                    {q.hintVi}
                  </p>
                )}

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

          {!done && (
            <button
              type="button"
              disabled={Object.keys(answers).length < questions.length || grading}
              onClick={handleSubmit}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Nộp 4 câu & Chấm điểm AI</span>
            </button>
          )}

          <AiFeedbackPanel
            studentName={student.studentName}
            studentClass={student.studentClass}
            topicLabel={`Unit ${unit.unitNumber} - AI Quiz`}
            loading={grading}
            error={gradeErr}
            result={aiResult}
            instantScore={instantScore}
            statsSynced={synced}
            onRetry={() => generateNewQuiz(focusArea)}
            retryLabel="Tạo 4 câu hỏi mới khác"
          />
        </div>
      )}
    </div>
  );
};
