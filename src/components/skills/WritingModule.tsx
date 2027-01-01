import React, { useState } from 'react';
import { CheckCircle2, XCircle, Sparkles, Mail, AlignLeft } from 'lucide-react';
import type { AiGradeResponse, StudentProfile, UnitData } from '../../types/curriculum';
import { AiFeedbackPanel } from '../AiFeedbackPanel';
import { requestAiGrading, submitScoreStatistics } from '../../services/api';

interface WritingModuleProps {
  unit: UnitData;
  student: StudentProfile;
  onRecordSaved: () => void;
}

export const WritingModule: React.FC<WritingModuleProps> = ({
  unit,
  student,
  onRecordSaved,
}) => {
  const tasks = unit.writing;
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiGradeResponse | null>(null);
  const [synced, setSynced] = useState(false);

  const optionLabels = ['A', 'B', 'C', 'D'];

  const instantScore = done
    ? (() => {
        const correctCount = tasks.reduce(
          (acc, t, i) => acc + (answers[i] === t.correctIndex ? 1 : 0),
          0
        );
        return {
          correctCount,
          totalCount: tasks.length,
          score10: Number(((correctCount / tasks.length) * 10).toFixed(1)),
        };
      })()
    : null;

  const handleSubmit = async () => {
    if (Object.keys(answers).length < tasks.length || loading) return;
    setDone(true);
    setLoading(true);
    setErr(null);
    setSynced(false);

    const correctCount = tasks.reduce(
      (acc, t, i) => acc + (answers[i] === t.correctIndex ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / tasks.length) * 10).toFixed(1));

    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: `Unit ${unit.unitNumber} - Writing`,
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
        skillName: 'Writing - Sắp xếp đoạn văn / lá thư (4 câu bị xáo trộn)',
        items: tasks.map((t, i) => ({
          question: `${t.titleVi}\n${t.sentences.map((s) => `${s.label}. ${s.text}`).join('\n')}`,
          studentAnswer: t.options[answers[i]] ?? '(Chưa chọn)',
          correctAnswer: t.options[t.correctIndex],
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
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
          Kỹ năng Viết (Writing) — Unit {unit.unitNumber}
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Sắp xếp lại 4 câu bị xáo trộn (a, b, c, d) thành một đoạn văn ngắn hoặc lá thư hoàn chỉnh có nghĩa bằng cách chọn A, B, C hoặc D.
        </p>
      </div>

      <div className="space-y-5">
        {tasks.map((task, idx) => {
          const exp = aiResult?.explanations?.find((e) => e.index === idx)?.explanationVi;
          const isLetter = task.kind === 'letter';

          return (
            <div key={task.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-sky-700">
                {isLetter ? <Mail className="w-4 h-4 shrink-0" /> : <AlignLeft className="w-4 h-4 shrink-0" />}
                <span>
                  Bài {idx + 1} · {isLetter ? 'Sắp xếp lá thư' : 'Sắp xếp đoạn văn ngắn'}
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-slate-900 font-display">
                {task.titleVi}
              </h3>

              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 space-y-2.5 text-sm sm:text-base text-slate-800">
                {task.opening && <p className="font-semibold text-slate-900 italic">{task.opening}</p>}
                {task.sentences.map((s) => (
                  <p key={s.label} className="leading-relaxed">
                    <span className="font-mono font-bold text-sky-700 mr-2">{s.label}.</span>
                    {s.text}
                  </p>
                ))}
                {task.closing && <p className="font-semibold text-slate-900 italic pt-1">{task.closing}</p>}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {task.options.map((opt, optIdx) => {
                  const chosen = answers[idx] === optIdx;
                  const isRight = optIdx === task.correctIndex;
                  let cls = 'bg-white border-slate-200 text-slate-800 hover:border-sky-400';
                  if (!done && chosen) cls = 'bg-sky-50 border-sky-600 text-sky-950 ring-1 ring-sky-600';
                  else if (done && isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                  else if (done && chosen && !isRight) cls = 'bg-rose-50 border-rose-500 text-rose-950';

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={done}
                      onClick={() => setAnswers((prev) => ({ ...prev, [idx]: optIdx }))}
                      className={`px-3.5 py-3 rounded-xl border text-sm font-semibold flex items-center justify-between gap-2 min-h-[46px] cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span className="font-mono">
                        <strong className="font-sans mr-1.5">{optionLabels[optIdx]}.</strong>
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
          disabled={Object.keys(answers).length < tasks.length || loading}
          onClick={handleSubmit}
          className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
        >
          <Sparkles className="w-4 h-4" />
          <span>Nộp bài Viết & Chấm điểm AI</span>
        </button>
      )}

      <AiFeedbackPanel
        studentName={student.studentName}
        studentClass={student.studentClass}
        topicLabel={`Unit ${unit.unitNumber} - Writing`}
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
    </div>
  );
};
