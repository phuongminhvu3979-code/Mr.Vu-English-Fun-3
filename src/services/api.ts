import type {
  AiGradeResponse,
  AiQuizQuestion,
  AiSpeakingFeedback,
  CompletedRecord,
} from '../types/curriculum';

export const STATS_WEB_APP_URL =
  'https://script.google.com/macros/s/AKfycbwMRw9dv0mLnUGP2ZmEih41pFfvlRNUvii06GGRWQE4cqtF-LulxkwR-3rLv_meERAWZQ/exec';

export interface StatsPayload {
  studentName: string;
  studentClass: string;
  topic: string;
  score: number;
}

/**
 * Automatically and silently sends completion statistics (studentName, studentClass, topic, score)
 * via POST (mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' })
 * to the configured Google Apps Script Web App URL.
 */
export async function submitScoreStatistics(payload: StatsPayload): Promise<{ sent: boolean }> {
  const cleanPayload = {
    studentName: payload.studentName.trim(),
    studentClass: payload.studentClass.trim(),
    topic: payload.topic,
    score: payload.score,
  };

  // Persist local history for student reference
  try {
    const raw = localStorage.getItem('gs9_history');
    const history: CompletedRecord[] = raw ? JSON.parse(raw) : [];
    history.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ...cleanPayload,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem('gs9_history', JSON.stringify(history.slice(0, 50)));
  } catch {
    // Ignore storage quota issues
  }

  try {
    await fetch(STATS_WEB_APP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(cleanPayload),
    });
    return { sent: true };
  } catch {
    return { sent: false };
  }
}

export function getLocalHistory(): CompletedRecord[] {
  try {
    const raw = localStorage.getItem('gs9_history');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function requestAiGrading(params: {
  studentName: string;
  studentClass: string;
  unitTitle: string;
  skillName: string;
  items: {
    question: string;
    studentAnswer: string;
    correctAnswer: string;
    context?: string;
  }[];
}): Promise<AiGradeResponse> {
  const res = await fetch('/api/ai/grade', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Không thể chấm điểm bằng AI lúc này.');
  }
  return data as AiGradeResponse;
}

export async function requestAiGeneratedQuiz(params: {
  studentClass: string;
  unitNumber: number;
  unitTitle: string;
  unitTopicVi: string;
  vocabSample: string[];
  grammarSummary: string;
  focusArea?: string;
}): Promise<{ quizTitle: string; questions: AiQuizQuestion[] }> {
  const res = await fetch('/api/ai/generate-quiz', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Không thể tạo bộ câu hỏi AI lúc này.');
  }
  return data as { quizTitle: string; questions: AiQuizQuestion[] };
}

export async function requestAiSpeakingEvaluation(params: {
  studentName: string;
  studentClass: string;
  unitTitle: string;
  promptTopic: string;
  guidingQuestions: string[];
  studentTranscript: string;
}): Promise<AiSpeakingFeedback> {
  const res = await fetch('/api/ai/evaluate-speaking', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Không thể chấm bài nói bằng AI lúc này.');
  }
  return data as AiSpeakingFeedback;
}

/**
 * Browser instant English speech helper (zero-latency for single words & flashcards)
 */
export function speakBrowserEnglish(text: string, rate = 0.95): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;

    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /en[-_](GB|US)/i.test(v.lang) && /Google|Natural|Samantha|Daniel/i.test(v.name)) ||
      voices.find((v) => /^en/i.test(v.lang));
    if (preferred) {
      utterance.voice = preferred;
    }
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}

export function stopBrowserSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Fetch studio WAV audio from server-side Gemini TTS (gemini-3.8-flash-lite-tts)
 */
const clientAudioCache = new Map<string, string>();

export async function fetchGeminiTtsUrl(
  text: string,
  voice: 'Kore' | 'Puck' | 'Zephyr' | 'Charon' = 'Kore',
  style?: string
): Promise<string> {
  const key = `${voice}::${text}`;
  const existing = clientAudioCache.get(key);
  if (existing) return existing;

  const res = await fetch('/api/ai/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice, style }),
  });
  const data = await res.json();
  if (!res.ok || !data.audioBase64) {
    throw new Error(data.error || 'Không thể tải giọng đọc AI.');
  }

  const binary = atob(data.audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
  const objectUrl = URL.createObjectURL(blob);
  clientAudioCache.set(key, objectUrl);
  return objectUrl;
}
