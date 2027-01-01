import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  AlertTriangle,
  Info,
  ShieldAlert,
  Megaphone,
  Leaf,
  TrainFront,
  Heart,
  Landmark,
  Flame,
  Users,
  Waves,
  Plane,
  Globe,
  Laptop,
  Briefcase,
} from 'lucide-react';
import type { AiGradeResponse, StudentProfile, UnitData } from '../../types/curriculum';
import { AiFeedbackPanel } from '../AiFeedbackPanel';
import { requestAiGrading, submitScoreStatistics } from '../../services/api';

interface ReadingModuleProps {
  unit: UnitData;
  student: StudentProfile;
  onRecordSaved: () => void;
}

type ReadingPartTab = 'part1' | 'part2' | 'part3';

function SignEmblem({ iconKey, className }: { iconKey: string; className?: string }) {
  switch (iconKey) {
    case 'recycle':
    case 'leaf':
      return <Leaf className={className} />;
    case 'train':
      return <TrainFront className={className} />;
    case 'heart':
      return <Heart className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'camp':
      return <Flame className={className} />;
    case 'family':
      return <Users className={className} />;
    case 'coral':
      return <Waves className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'globe':
      return <Globe className={className} />;
    case 'laptop':
      return <Laptop className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    default:
      return <Info className={className} />;
  }
}

export const ReadingModule: React.FC<ReadingModuleProps> = ({
  unit,
  student,
  onRecordSaved,
}) => {
  const [activeTab, setActiveTab] = useState<ReadingPartTab>('part1');

  // Part 1 state (Notice ~100 words + 4 MCQ)
  const [p1Ans, setP1Ans] = useState<Record<number, number>>({});
  const [p1Done, setP1Done] = useState(false);
  const [p1Loading, setP1Loading] = useState(false);
  const [p1Err, setP1Err] = useState<string | null>(null);
  const [p1Ai, setP1Ai] = useState<AiGradeResponse | null>(null);
  const [p1Synced, setP1Synced] = useState(false);

  // Part 2 state (200-250 word passage + 4 True/False)
  const [p2Ans, setP2Ans] = useState<Record<number, boolean>>({});
  const [p2Done, setP2Done] = useState(false);
  const [p2Loading, setP2Loading] = useState(false);
  const [p2Err, setP2Err] = useState<string | null>(null);
  const [p2Ai, setP2Ai] = useState<AiGradeResponse | null>(null);
  const [p2Synced, setP2Synced] = useState(false);

  // Part 3 state (Visual Community Sign + 4 MCQ)
  const [p3Ans, setP3Ans] = useState<Record<number, number>>({});
  const [p3Done, setP3Done] = useState(false);
  const [p3Loading, setP3Loading] = useState(false);
  const [p3Err, setP3Err] = useState<string | null>(null);
  const [p3Ai, setP3Ai] = useState<AiGradeResponse | null>(null);
  const [p3Synced, setP3Synced] = useState(false);

  const optionLabels = ['A', 'B', 'C', 'D'];
  const { part1, part2, part3 } = unit.reading;

  const p1InstantScore = p1Done
    ? (() => {
        const correctCount = part1.questions.reduce(
          (acc, q, i) => acc + (p1Ans[i] === q.correctIndex ? 1 : 0),
          0
        );
        return {
          correctCount,
          totalCount: part1.questions.length,
          score10: Number(((correctCount / part1.questions.length) * 10).toFixed(1)),
        };
      })()
    : null;

  const p2InstantScore = p2Done
    ? (() => {
        const correctCount = part2.statements.reduce(
          (acc, s, i) => acc + (p2Ans[i] === s.isTrue ? 1 : 0),
          0
        );
        return {
          correctCount,
          totalCount: part2.statements.length,
          score10: Number(((correctCount / part2.statements.length) * 10).toFixed(1)),
        };
      })()
    : null;

  const p3InstantScore = p3Done
    ? (() => {
        const correctCount = part3.questions.reduce(
          (acc, q, i) => acc + (p3Ans[i] === q.correctIndex ? 1 : 0),
          0
        );
        return {
          correctCount,
          totalCount: part3.questions.length,
          score10: Number(((correctCount / part3.questions.length) * 10).toFixed(1)),
        };
      })()
    : null;

  const submitPart1 = async () => {
    if (Object.keys(p1Ans).length < part1.questions.length || p1Loading) return;
    setP1Done(true);
    setP1Loading(true);
    setP1Err(null);
    setP1Synced(false);

    const correctCount = part1.questions.reduce(
      (acc, q, i) => acc + (p1Ans[i] === q.correctIndex ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / part1.questions.length) * 10).toFixed(1));
    const topicLabel = `Unit ${unit.unitNumber} - Reading (Phần 1: Thông báo)`;

    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: topicLabel,
      score: score10,
    }).then(() => {
      setP1Synced(true);
      onRecordSaved();
    });

    try {
      const res = await requestAiGrading({
        studentName: student.studentName,
        studentClass: student.studentClass,
        unitTitle: `Unit ${unit.unitNumber}: ${unit.titleEn}`,
        skillName: 'Reading Phần 1 (Thông báo/Quảng cáo ~100 từ)',
        items: part1.questions.map((q, i) => ({
          question: q.question,
          studentAnswer: q.options[p1Ans[i]] ?? '(Chưa chọn)',
          correctAnswer: q.options[q.correctIndex],
          context: part1.body,
        })),
      });
      setP1Ai(res);
    } catch (err) {
      setP1Err(err instanceof Error ? err.message : 'Lỗi chấm bài AI.');
    } finally {
      setP1Loading(false);
    }
  };

  const submitPart2 = async () => {
    if (Object.keys(p2Ans).length < part2.statements.length || p2Loading) return;
    setP2Done(true);
    setP2Loading(true);
    setP2Err(null);
    setP2Synced(false);

    const correctCount = part2.statements.reduce(
      (acc, s, i) => acc + (p2Ans[i] === s.isTrue ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / part2.statements.length) * 10).toFixed(1));
    const topicLabel = `Unit ${unit.unitNumber} - Reading (Phần 2: True/False)`;

    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: topicLabel,
      score: score10,
    }).then(() => {
      setP2Synced(true);
      onRecordSaved();
    });

    try {
      const res = await requestAiGrading({
        studentName: student.studentName,
        studentClass: student.studentClass,
        unitTitle: `Unit ${unit.unitNumber}: ${unit.titleEn}`,
        skillName: 'Reading Phần 2 (Đoạn văn 200-250 từ - True/False)',
        items: part2.statements.map((s, i) => ({
          question: s.statement,
          studentAnswer: p2Ans[i] ? 'True' : 'False',
          correctAnswer: s.isTrue ? 'True' : 'False',
          context: s.evidence || part2.paragraphs.join(' '),
        })),
      });
      setP2Ai(res);
    } catch (err) {
      setP2Err(err instanceof Error ? err.message : 'Lỗi chấm bài AI.');
    } finally {
      setP2Loading(false);
    }
  };

  const submitPart3 = async () => {
    if (Object.keys(p3Ans).length < part3.questions.length || p3Loading) return;
    setP3Done(true);
    setP3Loading(true);
    setP3Err(null);
    setP3Synced(false);

    const correctCount = part3.questions.reduce(
      (acc, q, i) => acc + (p3Ans[i] === q.correctIndex ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / part3.questions.length) * 10).toFixed(1));
    const topicLabel = `Unit ${unit.unitNumber} - Reading (Phần 3: Biển báo)`;

    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: topicLabel,
      score: score10,
    }).then(() => {
      setP3Synced(true);
      onRecordSaved();
    });

    const signFullText = `${part3.signTitle}: ${part3.signHeadline}. ${part3.signBullets.join(' | ')} (${part3.signFooter})`;

    try {
      const res = await requestAiGrading({
        studentName: student.studentName,
        studentClass: student.studentClass,
        unitTitle: `Unit ${unit.unitNumber}: ${unit.titleEn}`,
        skillName: 'Reading Phần 3 (Đọc biển báo / thông báo hình ảnh)',
        items: part3.questions.map((q, i) => ({
          question: q.question,
          studentAnswer: q.options[p3Ans[i]] ?? '(Chưa chọn)',
          correctAnswer: q.options[q.correctIndex],
          context: signFullText,
        })),
      });
      setP3Ai(res);
    } catch (err) {
      setP3Err(err instanceof Error ? err.message : 'Lỗi chấm bài AI.');
    } finally {
      setP3Loading(false);
    }
  };

  const signTheme =
    part3.signStyle === 'prohibition'
      ? { header: 'bg-rose-700 text-white', border: 'border-rose-300', bg: 'bg-rose-50/40', iconBg: 'bg-rose-100 text-rose-700', Emblem: ShieldAlert }
      : part3.signStyle === 'warning'
      ? { header: 'bg-amber-600 text-white', border: 'border-amber-300', bg: 'bg-amber-50/40', iconBg: 'bg-amber-100 text-amber-800', Emblem: AlertTriangle }
      : part3.signStyle === 'community'
      ? { header: 'bg-emerald-700 text-white', border: 'border-emerald-300', bg: 'bg-emerald-50/40', iconBg: 'bg-emerald-100 text-emerald-800', Emblem: Megaphone }
      : { header: 'bg-sky-700 text-white', border: 'border-sky-300', bg: 'bg-sky-50/40', iconBg: 'bg-sky-100 text-sky-800', Emblem: Info };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
            Kỹ năng Đọc hiểu (Reading) — Unit {unit.unitNumber}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Gồm 3 phần chuẩn đề thi THCS lớp 9 theo CT GDPT 2018. Hoàn thành từng phần để AI chấm điểm và giải thích lỗi sai.
          </p>
        </div>

        {/* Clean Segmented Tabs for Part 1 / Part 2 / Part 3 */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
          {[
            { id: 'part1' as const, label: 'Phần 1: Thông báo' },
            { id: 'part2' as const, label: 'Phần 2: Đoạn văn T/F' },
            { id: 'part3' as const, label: 'Phần 3: Biển báo' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-white text-sky-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ==================== PART 1: NOTICE (~100 WORDS) + 4 MCQ ==================== */}
      {activeTab === 'part1' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-300 bg-white overflow-hidden shadow-sm">
            <div className="bg-sky-700 text-white px-6 py-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs text-sky-100 font-medium">{part1.noticeKind}</div>
                <h3 className="text-lg font-bold font-display">{part1.title}</h3>
              </div>
              <div className="text-xs text-sky-100">{part1.issuer}</div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-slate-800 text-base leading-relaxed">{part1.body}</p>
              <div className="pt-3 border-t border-slate-200 text-xs font-medium text-slate-500">
                {part1.footerNote}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {part1.questions.map((q, qIdx) => {
              const exp = p1Ai?.explanations?.find((e) => e.index === qIdx)?.explanationVi;
              return (
                <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <p className="font-semibold text-slate-900 text-base">
                    <span className="text-sky-700 tabular-nums mr-1.5">Câu {qIdx + 1}.</span>
                    {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const chosen = p1Ans[qIdx] === optIdx;
                      const isRight = optIdx === q.correctIndex;
                      let style = 'bg-white border-slate-200 text-slate-800 hover:border-sky-400';
                      if (!p1Done && chosen) style = 'bg-sky-50 border-sky-600 text-sky-950 ring-1 ring-sky-600';
                      else if (p1Done && isRight) style = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                      else if (p1Done && chosen && !isRight) style = 'bg-rose-50 border-rose-500 text-rose-950';

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={p1Done}
                          onClick={() => setP1Ans((prev) => ({ ...prev, [qIdx]: optIdx }))}
                          className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-2 min-h-[46px] cursor-pointer disabled:cursor-default ${style}`}
                        >
                          <span>
                            <strong className="mr-2">{optionLabels[optIdx]}.</strong>
                            {opt}
                          </span>
                          {p1Done && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {p1Done && chosen && !isRight && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {p1Done && exp && (
                    <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                      <span className="font-semibold text-sky-800">Giải thích AI: </span>
                      {exp}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!p1Done && (
            <button
              type="button"
              disabled={Object.keys(p1Ans).length < part1.questions.length || p1Loading}
              onClick={submitPart1}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Nộp Phần 1 & Chấm điểm AI</span>
            </button>
          )}

          <AiFeedbackPanel
            studentName={student.studentName}
            studentClass={student.studentClass}
            topicLabel={`Unit ${unit.unitNumber} - Reading (Phần 1)`}
            loading={p1Loading}
            error={p1Err}
            result={p1Ai}
            instantScore={p1InstantScore}
            statsSynced={p1Synced}
            onRetry={() => {
              setP1Ans({});
              setP1Done(false);
              setP1Ai(null);
              setP1Err(null);
              setP1Synced(false);
            }}
          />
        </div>
      )}

      {/* ==================== PART 2: 200-250 WORD PASSAGE + 4 TRUE/FALSE ==================== */}
      {activeTab === 'part2' && (
        <div className="space-y-6">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200">
              <h3 className="text-xl font-bold text-slate-900 font-display">{part2.title}</h3>
              <span className="text-xs font-medium text-slate-500">
                Độ dài: {part2.wordCountLabel} · Chọn True / False
              </span>
            </div>
            <div className="space-y-4 text-slate-800 text-base leading-relaxed">
              {part2.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </article>

          <div className="space-y-3">
            {part2.statements.map((st, idx) => {
              const chosen = p2Ans[idx];
              const exp = p2Ai?.explanations?.find((e) => e.index === idx)?.explanationVi;

              return (
                <div key={st.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-base font-medium text-slate-900">
                      <span className="font-bold text-sky-700 tabular-nums mr-1.5">{idx + 1}.</span>
                      {st.statement}
                    </p>

                    <div className="flex items-center gap-2 shrink-0">
                      {[
                        { val: true, label: 'True (Đúng)' },
                        { val: false, label: 'False (Sai)' },
                      ].map((btn) => {
                        const isSelected = chosen === btn.val;
                        const isCorrectChoice = st.isTrue === btn.val;
                        let cls = 'bg-white border-slate-200 text-slate-700 hover:border-sky-400';
                        if (!p2Done && isSelected) cls = 'bg-sky-600 border-sky-600 text-white';
                        else if (p2Done && isCorrectChoice) cls = 'bg-emerald-600 border-emerald-600 text-white';
                        else if (p2Done && isSelected && !isCorrectChoice) cls = 'bg-rose-600 border-rose-600 text-white';

                        return (
                          <button
                            key={String(btn.val)}
                            type="button"
                            disabled={p2Done}
                            onClick={() => setP2Ans((prev) => ({ ...prev, [idx]: btn.val }))}
                            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:cursor-default min-h-[44px] ${cls}`}
                          >
                            {btn.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {p2Done && exp && (
                    <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                      <span className="font-semibold text-sky-800">Giải thích AI: </span>
                      {exp}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!p2Done && (
            <button
              type="button"
              disabled={Object.keys(p2Ans).length < part2.statements.length || p2Loading}
              onClick={submitPart2}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Nộp Phần 2 & Chấm điểm AI</span>
            </button>
          )}

          <AiFeedbackPanel
            studentName={student.studentName}
            studentClass={student.studentClass}
            topicLabel={`Unit ${unit.unitNumber} - Reading (Phần 2)`}
            loading={p2Loading}
            error={p2Err}
            result={p2Ai}
            instantScore={p2InstantScore}
            statsSynced={p2Synced}
            onRetry={() => {
              setP2Ans({});
              setP2Done(false);
              setP2Ai(null);
              setP2Err(null);
              setP2Synced(false);
            }}
          />
        </div>
      )}

      {/* ==================== PART 3: VISUAL COMMUNITY SIGN + 4 MCQ ==================== */}
      {activeTab === 'part3' && (
        <div className="space-y-6">
          {/* Authentic Illustrated Public Sign Board */}
          <div className={`max-w-2xl mx-auto rounded-2xl border-2 ${signTheme.border} ${signTheme.bg} overflow-hidden shadow-sm`}>
            <div className={`${signTheme.header} px-6 py-4 flex items-center justify-between gap-4`}>
              <div className="flex items-center gap-3">
                <signTheme.Emblem className="w-6 h-6 shrink-0" />
                <span className="font-display font-extrabold tracking-wide text-base sm:text-lg">
                  {part3.signTitle}
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <SignEmblem iconKey={part3.signIconKey} className="w-5 h-5 text-white" />
              </div>
            </div>

            <div className="p-6 bg-white/95 space-y-4">
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${signTheme.iconBg}`}>
                  <SignEmblem iconKey={part3.signIconKey} className="w-9 h-9" />
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 font-display leading-snug">
                  {part3.signHeadline}
                </h3>
              </div>

              <ul className="space-y-2.5 pt-2">
                {part3.signBullets.map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-800">
                    <span className="font-bold text-sky-700 mt-0.5">•</span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-3 border-t border-slate-200 text-xs font-semibold text-slate-500 text-center">
                {part3.signFooter}
              </div>
            </div>
          </div>

          {/* 4 Comprehension Questions A, B, C, D */}
          <div className="space-y-4">
            {part3.questions.map((q, qIdx) => {
              const exp = p3Ai?.explanations?.find((e) => e.index === qIdx)?.explanationVi;
              return (
                <div key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
                  <p className="font-semibold text-slate-900 text-base">
                    <span className="text-sky-700 tabular-nums mr-1.5">Câu {qIdx + 1}.</span>
                    {q.question}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {q.options.map((opt, optIdx) => {
                      const chosen = p3Ans[qIdx] === optIdx;
                      const isRight = optIdx === q.correctIndex;
                      let style = 'bg-white border-slate-200 text-slate-800 hover:border-sky-400';
                      if (!p3Done && chosen) style = 'bg-sky-50 border-sky-600 text-sky-950 ring-1 ring-sky-600';
                      else if (p3Done && isRight) style = 'bg-emerald-50 border-emerald-500 text-emerald-950';
                      else if (p3Done && chosen && !isRight) style = 'bg-rose-50 border-rose-500 text-rose-950';

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={p3Done}
                          onClick={() => setP3Ans((prev) => ({ ...prev, [qIdx]: optIdx }))}
                          className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-2 min-h-[46px] cursor-pointer disabled:cursor-default ${style}`}
                        >
                          <span>
                            <strong className="mr-2">{optionLabels[optIdx]}.</strong>
                            {opt}
                          </span>
                          {p3Done && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                          {p3Done && chosen && !isRight && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                  {p3Done && exp && (
                    <div className="text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                      <span className="font-semibold text-sky-800">Giải thích AI: </span>
                      {exp}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!p3Done && (
            <button
              type="button"
              disabled={Object.keys(p3Ans).length < part3.questions.length || p3Loading}
              onClick={submitPart3}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Nộp Phần 3 & Chấm điểm AI</span>
            </button>
          )}

          <AiFeedbackPanel
            studentName={student.studentName}
            studentClass={student.studentClass}
            topicLabel={`Unit ${unit.unitNumber} - Reading (Phần 3)`}
            loading={p3Loading}
            error={p3Err}
            result={p3Ai}
            instantScore={p3InstantScore}
            statsSynced={p3Synced}
            onRetry={() => {
              setP3Ans({});
              setP3Done(false);
              setP3Ai(null);
              setP3Err(null);
              setP3Synced(false);
            }}
          />
        </div>
      )}
    </div>
  );
};
