import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Volume2, ArrowLeft, ArrowRight, Sparkles, BookOpen } from 'lucide-react';
import type { AiGradeResponse, StudentProfile, UnitData, VocabItem } from '../../types/curriculum';
import { VocabIllustration } from '../VocabIllustration';
import { AiFeedbackPanel } from '../AiFeedbackPanel';
import { requestAiGrading, speakBrowserEnglish, submitScoreStatistics } from '../../services/api';

interface VocabularyModuleProps {
  unit: UnitData;
  student: StudentProfile;
  onRecordSaved: () => void;
}

interface VocabQuizItem {
  vocab: VocabItem;
  options: VocabItem[];
  correctIndex: number;
}

function buildVocabQuestions(vocabList: VocabItem[], seedOffset: number): VocabQuizItem[] {
  return vocabList.map((target, idx) => {
    const distractors: VocabItem[] = [];
    const n = vocabList.length;
    for (let step = 1; distractors.length < 3 && step < n; step++) {
      const candidate = vocabList[(idx + step * 3 + seedOffset) % n];
      if (candidate.id !== target.id && !distractors.some((d) => d.id === candidate.id)) {
        distractors.push(candidate);
      }
    }
    const combined = [target, ...distractors];
    // Deterministic shuffle per question + retry seed
    const rotated = combined
      .map((item, i) => ({ item, sortKey: ((idx + 1) * 17 + i * 31 + seedOffset * 13) % 97 }))
      .sort((a, b) => a.sortKey - b.sortKey)
      .map((x) => x.item);

    return {
      vocab: target,
      options: rotated,
      correctIndex: rotated.findIndex((o) => o.id === target.id),
    };
  });
}

export const VocabularyModule: React.FC<VocabularyModuleProps> = ({
  unit,
  student,
  onRecordSaved,
}) => {
  const [seedOffset, setSeedOffset] = useState(0);
  const questions = useMemo(
    () => buildVocabQuestions(unit.vocabulary, seedOffset),
    [unit.vocabulary, seedOffset]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [grading, setGrading] = useState(false);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiGradeResponse | null>(null);
  const [statsSynced, setStatsSynced] = useState(false);
  const [showAllReview, setShowAllReview] = useState(false);

  const answeredCount = Object.keys(selectedAnswers).length;
  const allAnswered = answeredCount === questions.length;
  const currentQ = questions[currentIndex];
  const optionLabels = ['A', 'B', 'C', 'D'];

  const instantScore = submitted
    ? (() => {
        const correctCount = questions.reduce(
          (acc, q, idx) => acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0),
          0
        );
        return {
          correctCount,
          totalCount: questions.length,
          score10: Number(((correctCount / questions.length) * 10).toFixed(1)),
        };
      })()
    : null;

  const handleSelectOption = (qIdx: number, optIdx: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleSubmit = async () => {
    if (!allAnswered || grading) return;
    setSubmitted(true);
    setGrading(true);
    setGradeError(null);
    setStatsSynced(false);
    setShowAllReview(true);

    const payloadItems = questions.map((q, idx) => {
      const chosenOpt = q.options[selectedAnswers[idx]];
      return {
        question: `Nhìn tranh minh họa "${q.vocab.visualCaptionEn}" (Nghĩa: ${q.vocab.meaningVi}) và chọn từ đúng trong 4 lựa chọn: ${q.options.map((o) => o.word).join(', ')}.`,
        studentAnswer: chosenOpt ? chosenOpt.word : '(Chưa chọn)',
        correctAnswer: q.vocab.word,
        context: `Ví dụ: ${q.vocab.exampleEn} (${q.vocab.exampleVi})`,
      };
    });

    const correctCount = questions.reduce(
      (acc, q, idx) => acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / questions.length) * 10).toFixed(1));

    // Automatically POST stats immediately upon completion
    const topicLabel = `Unit ${unit.unitNumber} - Vocabulary`;
    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: topicLabel,
      score: score10,
    }).then(() => {
      setStatsSynced(true);
      onRecordSaved();
    });

    try {
      const res = await requestAiGrading({
        studentName: student.studentName,
        studentClass: student.studentClass,
        unitTitle: `Unit ${unit.unitNumber}: ${unit.titleEn}`,
        skillName: 'Vocabulary (Tranh gợi ý & 4 lựa chọn)',
        items: payloadItems,
      });
      setAiResult(res);
    } catch (err) {
      setGradeError(err instanceof Error ? err.message : 'Lỗi kết nối AI.');
    } finally {
      setGrading(false);
    }
  };

  const handleRetry = () => {
    setSeedOffset((s) => s + 1);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setSubmitted(false);
    setAiResult(null);
    setGradeError(null);
    setStatsSynced(false);
    setShowAllReview(false);
  };

  const getExplanation = (idx: number) =>
    aiResult?.explanations?.find((e) => e.index === idx)?.explanationVi;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
            Luyện Từ vựng theo tranh — Unit {unit.unitNumber}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Quan sát bức tranh gợi ý và chọn 1 từ đúng trong 4 đáp án xuất hiện cùng lúc. Hoàn thành đủ {questions.length} từ để AI chấm điểm và giải thích.
          </p>
        </div>

        <div className="text-sm font-semibold text-slate-700 tabular-nums shrink-0">
          Đã chọn: <span className="text-sky-700">{answeredCount}</span> / {questions.length} từ
        </div>
      </div>

      {/* Question Number Navigation Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIndex && !showAllReview;
          const isAnswered = selectedAnswers[idx] !== undefined;
          const isCorrect = submitted && selectedAnswers[idx] === q.correctIndex;
          const isWrong = submitted && selectedAnswers[idx] !== q.correctIndex;

          return (
            <button
              key={q.vocab.id}
              type="button"
              onClick={() => {
                setShowAllReview(false);
                setCurrentIndex(idx);
              }}
              className={`min-w-[40px] h-10 px-3 rounded-xl text-sm font-semibold tabular-nums border transition-colors cursor-pointer ${
                isCorrect
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-800'
                  : isWrong
                  ? 'bg-rose-50 border-rose-400 text-rose-800'
                  : isCurrent
                  ? 'bg-sky-600 border-sky-600 text-white'
                  : isAnswered
                  ? 'bg-sky-50 border-sky-300 text-sky-900'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}

        {submitted && (
          <button
            type="button"
            onClick={() => setShowAllReview((v) => !v)}
            className="ml-auto px-3.5 py-2 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
          >
            {showAllReview ? 'Xem từng câu' : 'Xem toàn bộ giải thích AI'}
          </button>
        )}
      </div>

      {/* Active Single-Card Simultaneous Picture + 4 Options Stage */}
      {!showAllReview && currentQ && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div className="text-sm font-semibold text-slate-500 tabular-nums">
              Câu {currentIndex + 1} / {questions.length} · Chọn từ khớp với bức tranh
            </div>
            <button
              type="button"
              onClick={() => speakBrowserEnglish(currentQ.vocab.visualCaptionEn)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Nghe mô tả gợi ý</span>
            </button>
          </div>

          {/* Picture and 4 Choices Displayed Simultaneously Side-by-Side */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 flex flex-col">
              <VocabIllustration item={currentQ.vocab} className="flex-1 min-h-[220px]" />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-3">
              <div className="space-y-3">
                {currentQ.options.map((opt, optIdx) => {
                  const chosen = selectedAnswers[currentIndex] === optIdx;
                  const isCorrectOpt = optIdx === currentQ.correctIndex;

                  let cardStyle =
                    'bg-white border-slate-200 text-slate-900 hover:border-sky-400 hover:bg-sky-50/40';
                  if (!submitted && chosen) {
                    cardStyle = 'bg-sky-50 border-sky-600 text-sky-950 ring-1 ring-sky-600';
                  } else if (submitted && isCorrectOpt) {
                    cardStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                  } else if (submitted && chosen && !isCorrectOpt) {
                    cardStyle = 'bg-rose-50 border-rose-500 text-rose-950';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={submitted}
                      onClick={() => handleSelectOption(currentIndex, optIdx)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 min-h-[54px] cursor-pointer disabled:cursor-default ${cardStyle}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg text-sm font-bold flex items-center justify-center shrink-0 ${
                            !submitted && chosen
                              ? 'bg-sky-600 text-white'
                              : submitted && isCorrectOpt
                              ? 'bg-emerald-600 text-white'
                              : submitted && chosen && !isCorrectOpt
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {optionLabels[optIdx]}
                        </span>
                        <div className="min-w-0">
                          <span className="font-semibold text-base block truncate">{opt.word}</span>
                          {submitted && (
                            <span className="text-xs text-slate-600 block">
                              {opt.ipa} · {opt.meaningVi}
                            </span>
                          )}
                        </div>
                      </div>

                      {submitted && isCorrectOpt && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                      )}
                      {submitted && chosen && !isCorrectOpt && (
                        <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {submitted && getExplanation(currentIndex) && (
                <div className="mt-2 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-800 leading-relaxed">
                  <span className="font-semibold text-sky-800">Giải thích AI: </span>
                  {getExplanation(currentIndex)}
                </div>
              )}
            </div>
          </div>

          {/* Step Controls & Submit */}
          <div className="mt-6 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-xl transition-colors cursor-pointer min-h-[44px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Từ trước</span>
            </button>

            <div className="flex items-center gap-3">
              {currentIndex < questions.length - 1 && (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer min-h-[44px]"
                >
                  <span>Từ tiếp theo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {!submitted && (
                <button
                  type="button"
                  disabled={!allAnswered || grading}
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {allAnswered
                      ? 'Nộp bài & Chấm điểm AI'
                      : `Chọn đủ ${questions.length} từ để nộp`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Full Review List after submission */}
      {submitted && showAllReview && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <BookOpen className="w-4 h-4 text-sky-600" />
            <span>Chi tiết đáp án và giải thích của AI cho toàn bộ {questions.length} từ</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {questions.map((q, idx) => {
              const userIdx = selectedAnswers[idx];
              const isCorrect = userIdx === q.correctIndex;
              const userWord = q.options[userIdx]?.word ?? '(Chưa chọn)';
              const exp = getExplanation(idx);

              return (
                <div
                  key={q.vocab.id}
                  className={`rounded-2xl border p-4 bg-white ${
                    isCorrect ? 'border-emerald-200' : 'border-rose-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-semibold text-slate-500 tabular-nums">
                        Câu {idx + 1} · {q.vocab.ipa}
                      </div>
                      <div className="text-base font-bold text-slate-900 mt-0.5">
                        {q.vocab.word}{' '}
                        <span className="font-normal text-sm text-slate-600">({q.vocab.meaningVi})</span>
                      </div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                        isCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" /> Đúng
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" /> Sai
                        </>
                      )}
                    </span>
                  </div>

                  {!isCorrect && (
                    <p className="text-xs text-rose-700 mt-1.5">
                      Em đã chọn: <span className="font-semibold">{userWord}</span> · Đáp án đúng:{' '}
                      <span className="font-semibold text-emerald-700">{q.vocab.word}</span>
                    </p>
                  )}

                  {exp && (
                    <p className="mt-2.5 text-sm text-slate-700 bg-slate-50 rounded-xl p-3 leading-relaxed">
                      {exp}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <AiFeedbackPanel
        studentName={student.studentName}
        studentClass={student.studentClass}
        topicLabel={`Unit ${unit.unitNumber} - Vocabulary`}
        loading={grading}
        error={gradeError}
        result={aiResult}
        instantScore={instantScore}
        statsSynced={statsSynced}
        onRetry={handleRetry}
        retryLabel="Trộn lại đáp án & làm lại"
      />
    </div>
  );
};
