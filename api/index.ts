import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY chưa được cấu hình trên máy chủ.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function getAudioAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY chưa được cấu hình trên máy chủ.");
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: "v1beta",
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

// Simple in-memory LRU cache for TTS WAV clips to reduce repeated latency
const ttsCache = new Map<string, string>();
const MAX_TTS_CACHE = 40;

function formatApiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("GEMINI_API_KEY")) {
    return {
      status: 500,
      message: "Chưa cấu hình khóa GEMINI_API_KEY trên máy chủ. Vui lòng thêm biến môi trường GEMINI_API_KEY.",
    };
  }
  if (raw.includes("403") || raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "Khóa API Gemini chưa hợp lệ hoặc chưa có quyền truy cập. Vui lòng kiểm tra lại GEMINI_API_KEY.",
    };
  }
  if (raw.includes("429") || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Hệ thống AI đang quá tải tạm thời. Em vui lòng chờ vài giây rồi thử lại nhé.",
    };
  }
  return {
    status: 500,
    message: "Không thể kết nối tới gia sư AI lúc này. Em hãy thử lại sau ít giây nhé.",
  };
}

interface GradeItemInput {
  question: string;
  studentAnswer: string;
  correctAnswer: string;
  context?: string;
}

export function createApiApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "1mb" }));

  // Health check
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Direct attachment download for the brand image (static path only)
  app.get("/api/download-brand-image", (_req, res) => {
    const candidates = [
      path.resolve(projectRoot, "dist/assets/aistudio/Mr_Vu_English_Fun_5640c041.jpg"),
      path.resolve(projectRoot, "public/assets/aistudio/Mr_Vu_English_Fun_5640c041.jpg"),
    ];
    const existing = candidates.find((p) => fs.existsSync(p));
    if (!existing) {
      res.redirect(302, "/assets/aistudio/Mr_Vu_English_Fun_5640c041.jpg");
      return;
    }
    res.download(existing, "Mr_Vu_English_Fun.jpg", (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({ error: "Không tìm thấy tệp tranh để tải xuống." });
      }
    });
  });

  // 1. AI Grading & Vietnamese Error Explanation + Encouragement
  app.post("/api/ai/grade", async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        studentName?: unknown;
        studentClass?: unknown;
        unitTitle?: unknown;
        skillName?: unknown;
        items?: GradeItemInput[];
      };

      const studentName = String(body.studentName || "em").trim().slice(0, 80) || "em";
      const studentClass = String(body.studentClass || "9").trim().slice(0, 20) || "9";
      const unitTitle = String(body.unitTitle || "").trim().slice(0, 150);
      const skillName = String(body.skillName || "").trim().slice(0, 150);
      const items = body.items;

      if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
        res.status(400).json({ error: "Danh sách câu hỏi cần chấm không hợp lệ." });
        return;
      }

      const ai = getAiClient();

      const serializedItems = items.map((item, idx) => ({
        index: idx,
        question: String(item?.question || "").slice(0, 600),
        studentAnswer: String(item?.studentAnswer || "(Chưa trả lời)").slice(0, 400),
        correctAnswer: String(item?.correctAnswer || "").slice(0, 400),
        isCorrect:
          String(item?.studentAnswer || "").trim().toLowerCase() ===
          String(item?.correctAnswer || "").trim().toLowerCase(),
        context: item?.context ? String(item.context).slice(0, 600) : undefined,
      }));

      const correctCount = serializedItems.filter((i) => i.isCorrect).length;
      const score10 = Number(((correctCount / serializedItems.length) * 10).toFixed(1));

      const prompt = [
        `Học sinh: ${studentName} (Lớp ${studentClass}, THCS Việt Nam, sách Tiếng Anh 9 Global Success).`,
        `Bài học: ${unitTitle} - Kỹ năng: ${skillName}.`,
        `Kết quả: Đúng ${correctCount}/${serializedItems.length} câu (${score10}/10 điểm).`,
        `Danh sách câu làm bài:\n${JSON.stringify(serializedItems, null, 2)}`,
        `Yêu cầu:`,
        `1. Viết "overallEncouragement" bằng tiếng Việt thân thiện, gần gũi như thầy/cô giáo khích lệ trực tiếp học sinh "${studentName}" (1-2 câu, ghi nhận nỗ lực và động viên tiến bộ).`,
        `2. Viết "studyTip" (1 câu mẹo học ngắn gọn, thiết thực bằng tiếng Việt cho chủ điểm này).`,
        `3. Với mỗi câu trong danh sách (theo đúng "index"), viết "explanationVi" bằng tiếng Việt cực kỳ dễ hiểu cho học sinh lớp 9:`,
        `   - Nếu học sinh làm SAI: giải thích nhẹ nhàng vì sao đáp án em chọn chưa chính xác, và giải thích rõ tại sao đáp án đúng mới phù hợp (nêu nghĩa từ/cấu trúc ngữ pháp/dẫn chứng).`,
        `   - Nếu học sinh làm ĐÚNG: khen ngắn gọn và củng cố nhanh lý do đúng hoặc nghĩa tiếng Việt để em nhớ lâu.`,
      ].join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "Bạn là giáo viên Tiếng Anh lớp 9 tận tâm theo chương trình Global Success (CT GDPT 2018) tại Việt Nam. Luôn giải thích ngắn gọn, rõ ràng, dễ hiểu bằng tiếng Việt, không dùng ngôn từ máy móc, luôn khích lệ tinh thần học tập của học sinh THCS.",
        input: prompt,
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              overallEncouragement: { type: "string" },
              studyTip: { type: "string" },
              explanations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    index: { type: "integer" },
                    explanationVi: { type: "string" },
                  },
                  required: ["index", "explanationVi"],
                },
              },
            },
            required: ["overallEncouragement", "studyTip", "explanations"],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error("AI không trả về nội dung nhận xét.");
      }
      const parsed = JSON.parse(rawText);
      res.json({
        correctCount,
        totalCount: serializedItems.length,
        score10,
        ...parsed,
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 2. AI Generate 4 Random Multiple-Choice Questions for Grade 9 Global Success
  app.post("/api/ai/generate-quiz", async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        studentClass?: unknown;
        unitNumber?: unknown;
        unitTitle?: unknown;
        unitTopicVi?: unknown;
        vocabSample?: unknown;
        grammarSummary?: unknown;
        focusArea?: unknown;
      };

      const studentClass = String(body.studentClass || "9.1").trim().slice(0, 20) || "9.1";
      const unitNumber = Math.max(1, Math.min(12, Number(body.unitNumber) || 1));
      const unitTitle = String(body.unitTitle || "Local Community").trim().slice(0, 120);
      const unitTopicVi = String(body.unitTopicVi || "Cộng đồng địa phương").trim().slice(0, 120);
      const vocabSample = Array.isArray(body.vocabSample)
        ? body.vocabSample.slice(0, 25).map((v) => String(v || "").trim().slice(0, 60)).filter(Boolean)
        : [];
      const grammarSummary = String(body.grammarSummary || "").trim().slice(0, 500);
      const focusArea =
        String(body.focusArea || "Tổng hợp (Từ vựng, Ngữ pháp, Giao tiếp, Đọc hiểu ngắn)")
          .trim()
          .slice(0, 150);

      const ai = getAiClient();
      const seedNonce = Math.floor(Math.random() * 100000);

      const prompt = [
        `Hãy tạo ngẫu nhiên ĐÚNG 4 câu hỏi trắc nghiệm tiếng Anh (4 lựa chọn A, B, C, D) hoàn toàn mới (mã ngẫu nhiên #${seedNonce}) phù hợp với học sinh lớp ${studentClass} (Lớp 9 THCS, chương trình Global Success - CT GDPT 2018).`,
        `Chủ đề: Unit ${unitNumber}: ${unitTitle} (${unitTopicVi}).`,
        `Trọng tâm kiểm tra: ${focusArea}.`,
        vocabSample.length > 0 ? `Từ vựng trọng tâm của Unit: ${vocabSample.join(", ")}.` : "",
        grammarSummary ? `Ngữ pháp trọng tâm của Unit: ${grammarSummary}.` : "",
        `Yêu cầu chất lượng câu hỏi:`,
        `- Đảm bảo đúng 4 câu hỏi đa dạng (ví dụ: 1 câu từ vựng theo ngữ cảnh, 1 câu ngữ pháp trọng tâm của Unit, 1 câu giao tiếp / biển báo ngắn, 1 câu hoàn thành câu / cụm động từ hoặc tìm từ đồng nghĩa/trái nghĩa).`,
        `- Mỗi câu có đúng 4 đáp án ngắn gọn, rõ ràng (không thêm chữ A., B., C., D. vào đầu chuỗi lựa chọn vì giao diện sẽ tự đánh nhãn).`,
        `- Chỉ có DUY NHẤT 1 đáp án đúng (correctIndex từ 0 đến 3).`,
        `- Kèm theo "skillTag" ngắn bằng tiếng Việt (ví dụ: "Từ vựng", "Ngữ pháp", "Giao tiếp", "Cụm động từ") và "hintVi" (gợi ý nhẹ bằng tiếng Việt, không lộ đáp án).`,
      ]
        .filter(Boolean)
        .join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "Bạn là chuyên gia ra đề kiểm tra Tiếng Anh lớp 9 theo bộ sách Global Success (NXB Giáo dục Việt Nam, CT GDPT 2018). Đề bài phải chính xác tuyệt đối về ngữ pháp tiếng Anh, phù hợp trình độ học sinh THCS lớp 9 Việt Nam.",
        input: prompt,
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              quizTitle: { type: "string" },
              questions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    question: { type: "string" },
                    options: {
                      type: "array",
                      items: { type: "string" },
                    },
                    correctIndex: { type: "integer" },
                    skillTag: { type: "string" },
                    hintVi: { type: "string" },
                  },
                  required: ["question", "options", "correctIndex", "skillTag", "hintVi"],
                },
              },
            },
            required: ["quizTitle", "questions"],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error("AI không trả về bộ câu hỏi.");
      }
      const parsed = JSON.parse(rawText);
      if (!Array.isArray(parsed.questions) || parsed.questions.length < 4) {
        throw new Error("Bộ câu hỏi AI tạo chưa đủ 4 câu. Vui lòng thử tạo lại.");
      }
      res.json({
        quizTitle: parsed.quizTitle || `Đề luyện AI - Unit ${unitNumber}`,
        questions: parsed.questions.slice(0, 4).map((q: {
          question: string;
          options: string[];
          correctIndex: number;
          skillTag: string;
          hintVi: string;
        }) => ({
          ...q,
          options: (q.options || []).slice(0, 4),
          correctIndex: Math.max(0, Math.min(3, Number(q.correctIndex) || 0)),
        })),
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 3. AI Speaking Coach Evaluation
  app.post("/api/ai/evaluate-speaking", async (req, res) => {
    try {
      const body = (req.body ?? {}) as {
        studentName?: unknown;
        studentClass?: unknown;
        unitTitle?: unknown;
        promptTopic?: unknown;
        guidingQuestions?: unknown;
        studentTranscript?: unknown;
      };

      const studentName = String(body.studentName || "em").trim().slice(0, 80) || "em";
      const studentClass = String(body.studentClass || "9").trim().slice(0, 20) || "9";
      const unitTitle = String(body.unitTitle || "").trim().slice(0, 150);
      const promptTopic = String(body.promptTopic || "").trim().slice(0, 200);
      const guidingQuestions = Array.isArray(body.guidingQuestions)
        ? body.guidingQuestions.slice(0, 8).map((q) => String(q || "").trim().slice(0, 200)).filter(Boolean)
        : [];
      const studentTranscript = String(body.studentTranscript || "").trim();

      if (studentTranscript.length < 5) {
        res.status(400).json({ error: "Em hãy nói hoặc nhập ít nhất 1 câu tiếng Anh trước khi chấm nhé." });
        return;
      }

      const ai = getAiClient();

      const prompt = [
        `Học sinh: ${studentName} (Lớp ${studentClass}, Tiếng Anh 9 Global Success).`,
        `Chủ đề nói (${unitTitle}): ${promptTopic}`,
        `Các câu hỏi gợi ý: ${guidingQuestions.join(" | ")}`,
        `Bài nói của học sinh: "${studentTranscript.slice(0, 1500)}"`,
        `Hãy chấm điểm theo thang 10 (số thực 1 chữ số thập phân, ví dụ 8.0, 8.5, 9.0) công tâm và khích lệ học sinh THCS:`,
        `- strengthsVi: Khen những điểm em làm tốt bằng tiếng Việt (từ vựng, ý tưởng, sự tự tin).`,
        `- improvementsVi: Chỉ ra lỗi ngữ pháp/từ vựng (nếu có) và cách diễn đạt tự nhiên hơn bằng tiếng Việt dễ hiểu.`,
        `- correctedVersionEn: Gợi ý phiên bản tiếng Anh tự nhiên, chuẩn lớp 9 dựa trên chính ý của học sinh.`,
        `- encouragementVi: Lời khích lệ ấm áp gửi riêng đến ${studentName}.`,
      ].join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "Bạn là giáo viên chấm kỹ năng Nói Tiếng Anh lớp 9 thân thiện, luôn tìm điểm tích cực để khích lệ học sinh THCS mạnh dạn giao tiếp và sửa lỗi thật dễ hiểu bằng tiếng Việt.",
        input: prompt,
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              score: { type: "number" },
              strengthsVi: { type: "string" },
              improvementsVi: { type: "string" },
              correctedVersionEn: { type: "string" },
              encouragementVi: { type: "string" },
            },
            required: ["score", "strengthsVi", "improvementsVi", "correctedVersionEn", "encouragementVi"],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error("AI không trả về nhận xét bài nói.");
      }
      const parsed = JSON.parse(rawText);
      const boundedScore = Math.max(1, Math.min(10, Math.round(Number(parsed.score || 7) * 10) / 10));
      res.json({
        ...parsed,
        score: boundedScore,
      });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  // 4. Gemini Studio TTS Audio Endpoint (gemini-3.8-flash-lite-tts)
  app.post("/api/ai/tts", async (req, res) => {
    try {
      const body = (req.body ?? {}) as { text?: unknown; style?: unknown; voice?: unknown };
      const cleanText = String(body.text || "").trim();
      const style =
        String(body.style || "Clear, friendly British-English teacher speaking naturally for middle school students")
          .trim()
          .slice(0, 250);
      const voice = String(body.voice || "Kore").trim();

      if (!cleanText || cleanText.length > 2500) {
        res.status(400).json({ error: "Nội dung văn bản đọc không hợp lệ." });
        return;
      }

      const allowedVoices = new Set(["Kore", "Puck", "Charon", "Fenrir", "Zephyr"]);
      const selectedVoice = allowedVoices.has(voice) ? voice : "Kore";
      const cacheKey = `${selectedVoice}::${style}::${cleanText}`;

      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: "audio/wav" });
        return;
      }

      const audioAi = getAudioAiClient();
      const interaction = await audioAi.interactions.create({
        model: "gemini-3.8-flash-lite-tts",
        input: [
          {
            type: "text",
            text: cleanText,
            annotations: [
              {
                type: "speech_metadata",
                style,
              },
            ],
          },
        ],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: [
            {
              language: "en-US",
              voice: selectedVoice,
            },
          ],
        },
        store: false,
      });

      const audioData = interaction.output_audio?.data;
      if (!audioData) {
        throw new Error("Không tạo được tệp âm thanh từ Gemini TTS.");
      }

      if (ttsCache.size >= MAX_TTS_CACHE) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, audioData);

      res.json({ audioBase64: audioData, mimeType: "audio/wav" });
    } catch (err) {
      const { status, message } = formatApiError(err);
      res.status(status).json({ error: message });
    }
  });

  return app;
}

const app = createApiApp();
export default app;
