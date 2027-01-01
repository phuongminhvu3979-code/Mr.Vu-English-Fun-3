import type { ClassName, SkillKey, UnitData } from '../types/curriculum';
import { UNITS_1_TO_4 } from './units1to4';
import { UNITS_5_TO_8 } from './units5to8';
import { UNITS_9_TO_12 } from './units9to12';

export const APP_BRAND_IMAGE = '/assets/aistudio/Mr_Vu_English_Fun_5640c041.jpg';
export const HERO_CLASSROOM_IMAGE = '/assets/aistudio/Mr_Vu_English_Fun_5640c041.jpg';

export const CLASS_OPTIONS: ClassName[] = ['9.1', '9.2', '9.3', '9.4', '9.5', '9.6', '9.7'];

export interface SkillMeta {
  key: SkillKey;
  labelEn: string;
  labelVi: string;
  shortDescVi: string;
  badgeText: string;
}

export const SKILL_LIST: SkillMeta[] = [
  {
    key: 'vocabulary',
    labelEn: 'Vocabulary',
    labelVi: 'Từ vựng (Tranh + 4 lựa chọn)',
    shortDescVi: 'Nhìn tranh gợi ý, chọn 1 từ đúng trong 4 đáp án đồng thời · AI chấm & giải thích.',
    badgeText: '10 từ / Unit',
  },
  {
    key: 'pronunciation',
    labelEn: 'Pronunciation',
    labelVi: 'Phát âm chuẩn IPA',
    shortDescVi: 'Đầy đủ từ vựng, phiên âm quốc tế, nghĩa tiếng Việt, âm thanh nghe và câu ví dụ.',
    badgeText: 'IPA + Audio',
  },
  {
    key: 'flashcard',
    labelEn: 'Flashcard',
    labelVi: 'Thẻ từ vựng hình ảnh',
    shortDescVi: 'Học toàn bộ từ vựng Unit qua thẻ lật có minh họa sinh động kèm giọng đọc tiếng Anh.',
    badgeText: 'Tranh + Âm thanh',
  },
  {
    key: 'reading',
    labelEn: 'Reading',
    labelVi: 'Đọc hiểu 3 phần (GDPT 2018)',
    shortDescVi: 'Phần 1 Thông báo (~100 từ), Phần 2 Đoạn văn T/F (200–250 từ), Phần 3 Biển báo.',
    badgeText: '3 phần · 12 câu',
  },
  {
    key: 'listening',
    labelEn: 'Listening',
    labelVi: 'Nghe hiểu (T/F & A-B-C-D)',
    shortDescVi: 'Giọng đọc tiếng Anh chuẩn kèm 2 bài tập: Tick True/False và Trắc nghiệm 4 lựa chọn.',
    badgeText: '2 bài tập · 8 câu',
  },
  {
    key: 'speaking',
    labelEn: 'Speaking',
    labelVi: 'Nói & Sắp xếp hội thoại',
    shortDescVi: 'Sắp xếp hội thoại xáo trộn và luyện nói theo tranh gợi ý chủ điểm với gia sư AI.',
    badgeText: 'Hội thoại + Tranh',
  },
  {
    key: 'grammar',
    labelEn: 'Grammar',
    labelVi: 'Ngữ pháp trọng tâm',
    shortDescVi: 'Tóm tắt công thức, ví dụ minh họa rõ ràng, lưu ý tránh sai và bài tập nhanh.',
    badgeText: 'Tóm tắt + Luyện tập',
  },
  {
    key: 'writing',
    labelEn: 'Writing',
    labelVi: 'Viết (Sắp xếp đoạn văn/thư)',
    shortDescVi: 'Sắp xếp lại 4 câu bị xáo trộn thành đoạn văn hoặc lá thư có nghĩa (chọn A, B, C, D).',
    badgeText: '4 bài · Chọn A-D',
  },
  {
    key: 'ai-quiz',
    labelEn: 'AI Quiz',
    labelVi: 'Trắc nghiệm ngẫu nhiên AI',
    shortDescVi: 'Gemini AI tạo ngẫu nhiên 4 câu hỏi mới phù hợp lớp 9 và Unit đã chọn, chấm & giải thích.',
    badgeText: 'Gemini AI · 4 câu',
  },
];

export const ALL_UNITS: UnitData[] = [
  ...UNITS_1_TO_4,
  ...UNITS_5_TO_8,
  ...UNITS_9_TO_12,
];

export function getUnitByNumber(unitNumber: number): UnitData {
  return ALL_UNITS.find((u) => u.unitNumber === unitNumber) || ALL_UNITS[0];
}

export function getSkillMeta(key: SkillKey): SkillMeta {
  return SKILL_LIST.find((s) => s.key === key) || SKILL_LIST[0];
}
