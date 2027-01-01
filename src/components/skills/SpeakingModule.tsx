import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  Mic,
  Square,
  Volume2,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';
import type {
  AiGradeResponse,
  AiSpeakingFeedback,
  StudentProfile,
  UnitData,
} from '../../types/curriculum';
import { AiFeedbackPanel } from '../AiFeedbackPanel';
import {
  requestAiGrading,
  requestAiSpeakingEvaluation,
  speakBrowserEnglish,
  submitScoreStatistics,
} from '../../services/api';

interface SpeakingModuleProps {
  unit: UnitData;
  student: StudentProfile;
  onRecordSaved: () => void;
}

interface SpeechRecEvent {
  results: {
    [index: number]: {
      [index: number]: { transcript: string };
    };
    length: number;
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((ev: SpeechRecEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export const SpeakingModule: React.FC<SpeakingModuleProps> = ({
  unit,
  student,
  onRecordSaved,
}) => {
  const [subTab, setSubTab] = useState<'dialogue' | 'picture'>('dialogue');

  // Part 1: Scrambled Dialogue Ordering
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiGradeResponse | null>(null);

  // Part 2: Guided Picture Speaking
  const [transcript, setTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [speakingFb, setSpeakingFb] = useState<AiSpeakingFeedback | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  const optionLabels = ['A', 'B', 'C', 'D'];
  const { dialogueOrder, picturePrompt } = unit.speaking;

  const dialogueInstantScore = done
    ? (() => {
        const correctCount = dialogueOrder.reduce(
          (acc, d, i) => acc + (answers[i] === d.correctIndex ? 1 : 0),
          0
        );
        return {
          correctCount,
          totalCount: dialogueOrder.length,
          score10: Number(((correctCount / dialogueOrder.length) * 10).toFixed(1)),
        };
      })()
    : null;

  const handleSubmitDialogue = async () => {
    if (Object.keys(answers).length < dialogueOrder.length || loading) return;
    setDone(true);
    setLoading(true);
    setErr(null);

    const correctCount = dialogueOrder.reduce(
      (acc, d, i) => acc + (answers[i] === d.correctIndex ? 1 : 0),
      0
    );
    const score10 = Number(((correctCount / dialogueOrder.length) * 10).toFixed(1));

    submitScoreStatistics({
      studentName: student.studentName,
      studentClass: student.studentClass,
      topic: `Unit ${unit.unitNumber} - Speaking (Sắp xếp hội thoại)`,
      score: score10,
    }).then(() => {
      onRecordSaved();
    });

    try {
      const res = await requestAiGrading({
        studentName: student.studentName,
        studentClass: student.studentClass,
        unitTitle: `Unit ${unit.unitNumber}: ${unit.titleEn}`,
        skillName: 'Speaking - Sắp xếp đoạn hội thoại bị xáo trộn',
        items: dialogueOrder.map((d, i) => ({
          question: `Tình huống: ${d.scenarioVi}\n${d.turns.map((t) => `${t.label}. ${t.speaker}: ${t.text}`).join('\n')}`,
          studentAnswer: d.options[answers[i]] ?? '(Chưa chọn)',
          correctAnswer: d.options[d.correctIndex],
        })),
      });
      setAiResult(res);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Lỗi kết nối AI.');
    } finally {
      setLoading(false);
    }
  };

  const toggleRecording = () => {
    setMicNote(null);
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicNote(
        'Trình duyệt hiện tại không hỗ trợ thu âm trực tiếp. Em hãy gõ câu trả lời tiếng Anh vào ô bên dưới để AI nhận xét nhé!'
      );
      return;
    }

    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (event) => {
      let spoken = '';
      for (let i = 0; i < event.results.length; i++) {
        spoken += event.results[i][0].transcript + ' ';
      }
      setTranscript((prev) => `${prev.trim()} ${spoken.trim()}`.trim());
    };
    rec.onerror = () => {
      setIsRecording(false);
      setMicNote('Không thể truy cập micro. Em có thể nhập bài nói tiếng Anh vào ô bên dưới.');
    };
    rec.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = rec;
    setIsRecording(true);
    rec.start();
  };

  const handleEvaluateSpeaking = async () => {
    if (transcript.trim().length < 5 || evalLoading) return;
    setEvalLoading(true);
    setEvalError(null);

    try {
      const fb = await requestAiSpeakingEvaluation({
        studentName: student.studentName,
        studentClass: student.studentClass,
        unitTitle: `Unit ${unit.unitNumber}: ${unit.titleEn}`,
        promptTopic: picturePrompt.title,
        guidingQuestions: picturePrompt.guidingQuestions,
        studentTranscript: transcript.trim(),
      });
      setSpeakingFb(fb);

      await submitScoreStatistics({
        studentName: student.studentName,
        studentClass: student.studentClass,
        topic: `Unit ${unit.unitNumber} - Speaking (Nói theo tranh)`,
        score: fb.score,
      });
      onRecordSaved();
    } catch (e) {
      setEvalError(e instanceof Error ? e.message : 'Lỗi chấm bài nói AI.');
    } finally {
      setEvalLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display">
            Kỹ năng Nói (Speaking) — Unit {unit.unitNumber}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Luyện sắp xếp đoạn hội thoại giao tiếp đúng trình tự và thực hành nói theo tranh gợi ý chủ điểm.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start">
          <button
            type="button"
            onClick={() => setSubTab('dialogue')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'dialogue' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Phần 1: Sắp xếp hội thoại
          </button>
          <button
            type="button"
            onClick={() => setSubTab('picture')}
            className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'picture' ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Phần 2: Nói theo tranh & gợi ý
          </button>
        </div>
      </div>

      {/* PART 1: SCRAMBLED DIALOGUE ORDERING */}
      {subTab === 'dialogue' && (
        <div className="space-y-5">
          {dialogueOrder.map((d, idx) => {
            const exp = aiResult?.explanations?.find((e) => e.index === idx)?.explanationVi;
            return (
              <div key={d.id} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    <span className="text-sky-700 tabular-nums mr-1.5">Hội thoại {idx + 1}.</span>
                    {d.scenarioVi}
                  </h3>
                  {done && (
                    <button
                      type="button"
                      onClick={() => {
                        const orderLabels = d.options[d.correctIndex].split(' - ');
                        const orderedScript = orderLabels
                          .map((lbl) => d.turns.find((t) => t.label === lbl)?.text || '')
                          .join(' ');
                        speakBrowserEnglish(orderedScript, 0.92);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Nghe hội thoại đúng</span>
                    </button>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5 text-sm sm:text-base">
                  {d.turns.map((turn) => (
                    <p key={turn.label} className="text-slate-800 leading-relaxed">
                      <span className="font-mono font-bold text-sky-700 mr-2">{turn.label}.</span>
                      <strong className="text-slate-900">{turn.speaker}:</strong> {turn.text}
                    </p>
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {d.options.map((opt, optIdx) => {
                    const chosen = answers[idx] === optIdx;
                    const isRight = optIdx === d.correctIndex;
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

          {!done && (
            <button
              type="button"
              disabled={Object.keys(answers).length < dialogueOrder.length || loading}
              onClick={handleSubmitDialogue}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
            >
              <Sparkles className="w-4 h-4" />
              <span>Nộp bài hội thoại & Chấm điểm AI</span>
            </button>
          )}

          <AiFeedbackPanel
            studentName={student.studentName}
            studentClass={student.studentClass}
            topicLabel={`Unit ${unit.unitNumber} - Speaking (Hội thoại)`}
            loading={loading}
            error={err}
            result={aiResult}
            instantScore={dialogueInstantScore}
            onRetry={() => {
              setAnswers({});
              setDone(false);
              setAiResult(null);
              setErr(null);
            }}
          />
        </div>
      )}

      {/* PART 2: PICTURE & GUIDED SPEAKING PROMPT */}
      {subTab === 'picture' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-5 rounded-2xl overflow-hidden border border-slate-200 bg-white flex flex-col">
              <div className="relative flex-1 min-h-[240px] bg-sky-50">
                {!imgFailed ? (
                  <img
                    src={picturePrompt.sceneImage}
                    alt={picturePrompt.sceneAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-6 text-slate-500">
                    <ImageIcon className="w-10 h-10" />
                  </div>
                )}
              </div>
              <div className="p-5 bg-white border-t border-slate-200">
                <h3 className="font-display font-bold text-slate-900 text-lg">{picturePrompt.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{picturePrompt.contextVi}</p>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 space-y-5 flex flex-col justify-between">
              <div className="space-y-5">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2">Câu hỏi gợi ý (Guiding Questions)</h4>
                  <ul className="space-y-2 text-sm text-slate-700">
                    {picturePrompt.guidingQuestions.map((q, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-bold text-sky-700 tabular-nums">{i + 1}.</span>
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2">Mẫu câu hữu ích (Useful Structures)</h4>
                  <div className="space-y-1.5">
                    {picturePrompt.usefulPhrases.map((phrase, i) => (
                      <div key={i} className="flex items-center justify-between gap-2 text-sm text-slate-800 bg-slate-50 rounded-xl px-3.5 py-2 border border-slate-200">
                        <span>{phrase}</span>
                        <button
                          type="button"
                          onClick={() => speakBrowserEnglish(phrase.replace(/\.\.\./g, ''), 0.9)}
                          className="text-sky-700 hover:text-sky-900 p-1 cursor-pointer shrink-0"
                          aria-label="Nghe mẫu câu"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1.5">Từ vựng gợi ý nên dùng</h4>
                  <p className="text-sm text-sky-800 font-medium">
                    {picturePrompt.targetVocabulary.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Student Speaking Input (Microphone + Textarea) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-bold text-slate-900">Bài nói của {student.studentName}</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Bấm nút Micro để nói trực tiếp bằng tiếng Anh (hoặc gõ bài nói của em vào khung dưới).
                </p>
              </div>

              <button
                type="button"
                onClick={toggleRecording}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer min-h-[44px] ${
                  isRecording
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-sky-50 text-sky-800 border border-sky-200 hover:bg-sky-100'
                }`}
              >
                {isRecording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isRecording ? 'Đang ghi âm... Bấm để dừng' : 'Nói bằng Micro (English)'}</span>
              </button>
            </div>

            {micNote && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{micNote}</span>
              </p>
            )}

            <textarea
              rows={4}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Ví dụ: In my local community, artisans play a very important role. They make beautiful pottery and pass down their skills..."
              className="w-full p-4 text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-colors"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleEvaluateSpeaking}
                disabled={transcript.trim().length < 5 || evalLoading}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 disabled:text-slate-500 rounded-xl transition-colors cursor-pointer min-h-[48px]"
              >
                <Sparkles className="w-4 h-4" />
                <span>{evalLoading ? 'Gia sư AI đang chấm bài nói...' : 'Chấm điểm & Nhận xét bài nói AI'}</span>
              </button>

              {transcript && (
                <button
                  type="button"
                  onClick={() => {
                    setTranscript('');
                    setSpeakingFb(null);
                    setEvalError(null);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Xóa nội dung
                </button>
              )}
            </div>

            {evalError && (
              <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-4">
                {evalError}
              </p>
            )}

            {speakingFb && (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-sky-50/50 p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <div className="text-xs font-semibold text-sky-700">Kết quả bài nói · {student.studentName}</div>
                    <h4 className="text-lg font-bold text-slate-900 font-display mt-0.5">
                      Nhận xét từ Gia sư AI
                    </h4>
                  </div>
                  <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold text-xl tabular-nums font-display">
                    {speakingFb.score.toFixed(1)} <span className="text-sm font-normal">/ 10</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1.5">
                    <div className="font-bold text-emerald-800">Điểm làm tốt</div>
                    <p className="text-slate-700 leading-relaxed">{speakingFb.strengthsVi}</p>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-1.5">
                    <div className="font-bold text-amber-800">Gợi ý cải thiện</div>
                    <p className="text-slate-700 leading-relaxed">{speakingFb.improvementsVi}</p>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-sky-800">Phiên bản gợi ý tự nhiên hơn (English)</span>
                    <button
                      type="button"
                      onClick={() => speakBrowserEnglish(speakingFb.correctedVersionEn, 0.9)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Nghe bản mẫu</span>
                    </button>
                  </div>
                  <p className="text-base text-slate-900 leading-relaxed">“{speakingFb.correctedVersionEn}”</p>
                </div>

                <p className="text-sm font-medium text-slate-900">{speakingFb.encouragementVi}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
