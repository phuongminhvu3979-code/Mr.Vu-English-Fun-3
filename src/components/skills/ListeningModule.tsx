import React, { useState } from 'react';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';
import type { AiGradeResponse, StudentProfile, UnitData } from '../../types/curriculum';
import { AudioListenPlayer } from '../AudioListenPlayer';
import { AiFeedbackPanel } from '../AiFeedbackPanel';
import { requestAiGrading, submitScoreStatistics } from '../../services/api';

interface ListeningModuleProps {
  unit: UnitData;
  student: StudentProfile;
  onRecordSaved: () => void;
}

export const ListeningModule: React.FC<ListeningModuleProps> = ({
  unit,
  student,
  onRecordSaved,
}) => {
  const { listening } = unit;
  const [activeTask, setActiveTask] = useState<'tf' | 'mcq'>('tf');

  // Exercise 1: True / False
  const [tfAns, setTfAns] = useState<Record<number, boolean>>({});
  const [tfDone, setTfDone] = useState(false);
  const [tfLoading, setTfLoading] = useState(false);
  const [tfErr, setTfErr] = useState<string | null>(null);
  const [tfAi, setTfAi] = useState<AiGradeResponse | null>(null);
  const [tfSynced, setTfSynced] = useState(false);

  // Exercise 2: A, B, C, D
  const [mcqAns, setMcqAns] = useState<Record<number, number>>({});
  const [mcqDone, setMcqDone] = useState(false);
  const [mcqLoading, setMcqLoading] = useState(false);
  const [mcqErr, setMcqErr] = useState<string | null>(null);
  const [mcqAi, setMcqAi] = useState<AiGradeResponse | null>(null);
  const [mcqSynced, setMcqSynced] = useState(false);

  const optionLabels = ['A', 'B', 'C', 'D'];

  const tfInstantScore = tfDone
    ? (() => {
        const correctCount = listening.trueFalseItems.reduce(
          (acc, item, i) => acc + (tfAns[i] === item.isTrue ? 1 : 0),
          0
        );
        return {
          correctCount,
          totalCount: listening.trueFalseItems.length,
          score10: Number(((correctCount / listening.trueFalseItems.length) * 10).toFixed(1)),
        };
      })()
    : null;

  const mcqInstantScore = mcqDone
    ? (() => {
        const correctCount = listening.mcqQuestions.reduce(
          (acc, q, i) => acc + (mcqAns[i] === q.correctIndex ? 1 : 0),
          0
        );
        return {
          correctCount,
          totalCount: listening.mcqQuestions.length,
          score10: Number(((correctCount / listening.mcqQuestions.length) * 10).toFixed(1)),
        };
      })()
    : null;

  const handleSubmitTf = async () => {
    if (Object.keys(tfAns).length < listening.trueFalseItems.length || tfLoading) return;
    setTfDone(true);
    setTfLoading(true);
    setTfErr(null);
    setTfSynced(false);

    const correctCount = listening.trueFalseItems.reduce(
      (acc, item, i) => acc + (tfAns[i] === item.isTrue ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / listening.trueFalseItems.length) * 10).toFixed(1));

    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: `Unit ${unit.unitNumber} - Listening (Bài 1: True/False)`,
      score: score10,
    }).then(() => {
      setTfSynced(true);
      onRecordSaved();
    });

    try {
      const res = await requestAiGrading({
        studentName: student.studentName,
        studentClass: student.studentClass,
        unitTitle: `Unit ${unit.unitNumber}: ${unit.titleEn}`,
        skillName: 'Listening - Bài tập 1 (Tick True/False)',
        items: listening.trueFalseItems.map((item, i) => ({
          question: item.statement,
          studentAnswer: tfAns[i] ? 'True' : 'False',
          correctAnswer: item.isTrue ? 'True' : 'False',
          context: `Transcript: ${listening.script}`,
        })),
      });
      setTfAi(res);
    } catch (err) {
      setTfErr(err instanceof Error ? err.message : 'Lỗi kết nối AI.');
    } finally {
      setTfLoading(false);
    }
  };

  const handleSubmitMcq = async () => {
    if (Object.keys(mcqAns).length < listening.mcqQuestions.length || mcqLoading) return;
    setMcqDone(true);
    setMcqLoading(true);
    setMcqErr(null);
    setMcqSynced(false);

    const correctCount = listening.mcqQuestions.reduce(
      (acc, q, i) => acc + (mcqAns[i] === q.correctIndex ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / listening.mcqQuestions.length) * 10).toFixed(1));

    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: `Unit ${unit.unitNumber} - Listening (Bài 2: A/B/C/D)`,
      score: score10,
    }).then(() => {
      setMcqSynced(true);
      onRecordSaved();
    });

    try {
      const res = await requestAiGrading({
        studentName: student.studentName,
        studentClass: student.studentClass,
        unitTitle: `Unit ${unit.unitNumber}: ${unit.titleEn}`,
        skillName: 'Listening - Bài tập 2 (Chọn A, B, C, D)',
        items: listening.mcqQuestions.map((q, i) => ({
          question: q.question,
          studentAnswer: q.options[mcqAns[i]] ?? '(Chưa chọn)',
          correctAnswer: q.options[q.correctIndex],
          context: `Transcript: ${listening.script}`,
        })),
      });
      setMcqAi(res);
    } catch (err) {
      setMcqErr(err instanceof Error ? err.message : 'Lỗi kết nối AI.');
    } finally {
      setMcqLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
            Kỹ năng Nghe hiểu (Listening) — Unit {unit.unitNumber}
          </h2>
          <p className="text-sm text-slate-600 mt-1">{listening.contextVi}</p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setActiveTask('tf')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTask === 'tf' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bài tập 1: Tick True / False
          </button>
          <button
            type="button"
            onClick={() => setActiveTask('mcq')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTask === 'mcq' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bài tập 2: Chọn A, B, C, D
          </button>
        </div>
      </div>

      {/* Audio Player */}
      <AudioListenPlayer
        title={listening.title}
        script={listening.script}
        voice={listening.speakerVoice}
        allowTranscript={tfDone || mcqDone}
      />

      {/* Exercise 1: Tick True / False */}
      {activeTask === 'tf' && (
        <div className="space-y-4">
          <div className="text-sm font-semibold text-slate-700">
            Nghe kỹ bài đọc và tích (✓) vào ô True (Đúng) hoặc False (Sai) cho 4 nhận định dưới đây:
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="hidden sm:grid sm:grid-cols-12 bg-slate-50 border-b border-slate-200 px-5 py-3 text-xs font-semibold text-slate-500">
              <div className="col-span-8">Nội dung câu nghe</div>
              <div className="col-span-2 text-center">True (Đúng)</div>
              <div className="col-span-2 text-center">False (Sai)</div>
            </div>

            <div className="divide-y divide-slate-100">
              {listening.trueFalseItems.map((item, idx) => {
                const chosen = tfAns[idx];
                const exp = tfAi?.explanations?.find((e) => e.index === idx)?.explanationVi;

                return (
                  <div key={item.id} className="p-5 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-8 text-base text-slate-900 font-medium">
                        <span className="font-bold text-sky-700 tabular-nums mr-1.5">{idx + 1}.</span>
                        {item.statement}
                      </div>

                      <div className="sm:col-span-4 grid grid-cols-2 gap-2.5">
                        {[
                          { val: true, label: 'True' },
                          { val: false, label: 'False' },
                        ].map((opt) => {
                          const isChecked = chosen === opt.val;
                          const isRight = item.isTrue === opt.val;
                          let boxStyle = 'border-slate-300 bg-white text-slate-700 hover:border-sky-400';
                          if (!tfDone && isChecked) boxStyle = 'border-sky-600 bg-sky-600 text-white';
                          else if (tfDone && isRight) boxStyle = 'border-emerald-600 bg-emerald-600 text-white';
                          else if (tfDone && isChecked && !isRight) boxStyle = 'border-rose-600 bg-rose-600 text-white';

                          return (
                            <button
                              key={opt.label}
                              type="button"
                              disabled={tfDone}
                              onClick={() => setTfAns((prev) => ({ ...prev, [idx]: opt.val }))}
                              className={`min-h-[44px] px-3 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default ${boxStyle}`}
                            >
                              <span className="text-base leading-none">{isChecked ? '☑' : '☐'}</span>
                              <span>{opt.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {tfDone && exp && (
                      <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                        <span className="font-semibold text-sky-800">Giải thích AI: </span>
                        {exp}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {!tfDone && (
            <button
              type="button"
              disabled={Object.keys(tfAns).length < listening.trueFalseItems.length || tfLoading}
              onClick={handleSubmitTf}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Nộp Bài tập 1 & Chấm điểm AI</span>
            </button>
          )}

          <AiFeedbackPanel
            studentName={student.studentName}
            studentClass={student.studentClass}
            topicLabel={`Unit ${unit.unitNumber} - Listening (Bài 1: True/False)`}
            loading={tfLoading}
            error={tfErr}
            result={tfAi}
            instantScore={tfInstantScore}
            statsSynced={tfSynced}
            onRetry={() => {
              setTfAns({});
              setTfDone(false);
              setTfAi(null);
              setTfErr(null);
              setTfSynced(false);
            }}
          />
        </div>
      )}

      {/* Exercise 2: Multiple Choice A, B, C, D */}
      {activeTask === 'mcq' && (
        <div className="space-y-4">
          <div className="text-sm font-semibold text-slate-700">
            Nghe kỹ bài đọc và chọn đáp án đúng nhất A, B, C hoặc D cho 4 câu hỏi sau:
          </div>

          {listening.mcqQuestions.map((q, qIdx) => {
            const exp = mcqAi?.explanations?.find((e) => e.index === qIdx)?.explanationVi;
            return (
              <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                <p className="font-semibold text-slate-900 text-base">
                  <span className="text-sky-700 tabular-nums mr-1.5">Câu {qIdx + 1}.</span>
                  {q.question}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, optIdx) => {
                    const chosen = mcqAns[qIdx] === optIdx;
                    const isRight = optIdx === q.correctIndex;
                    let cls = 'bg-white border-slate-200 text-slate-800 hover:border-sky-400';
                    if (!mcqDone && chosen) cls = 'bg-sky-50 border-sky-600 text-sky-950 ring-1 ring-sky-600';
                    else if (mcqDone && isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                    else if (mcqDone && chosen && !isRight) cls = 'bg-rose-50 border-rose-500 text-rose-950';

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        disabled={mcqDone}
                        onClick={() => setMcqAns((prev) => ({ ...prev, [qIdx]: optIdx }))}
                        className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-2 min-h-[46px] cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span>
                          <strong className="mr-2">{optionLabels[optIdx]}.</strong>
                          {opt}
                        </span>
                        {mcqDone && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {mcqDone && chosen && !isRight && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {mcqDone && exp && (
                  <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                    <span className="font-semibold text-sky-800">Giải thích AI: </span>
                    {exp}
                  </div>
                )}
              </div>
            );
          })}

          {!mcqDone && (
            <button
              type="button"
              disabled={Object.keys(mcqAns).length < listening.mcqQuestions.length || mcqLoading}
              onClick={handleSubmitMcq}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Nộp Bài tập 2 & Chấm điểm AI</span>
            </button>
          )}

          <AiFeedbackPanel
            studentName={student.studentName}
            studentClass={student.studentClass}
            topicLabel={`Unit ${unit.unitNumber} - Listening (Bài 2: A/B/C/D)`}
            loading={mcqLoading}
            error={mcqErr}
            result={mcqAi}
            instantScore={mcqInstantScore}
            statsSynced={mcqSynced}
            onRetry={() => {
              setMcqAns({});
              setMcqDone(false);
              setMcqAi(null);
              setMcqErr(null);
              setMcqSynced(false);
            }}
          />
        </div>
      )}
    </div>
  );
};
