import React, { useState } from 'react';
import {
  BookOpen,
  Volume2,
  Layers,
  FileText,
  Headphones,
  Mic,
  BookMarked,
  PenTool,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import { ALL_UNITS, APP_BRAND_IMAGE, SKILL_LIST, getUnitByNumber } from '../data/curriculum';
import type { SkillKey, StudentProfile } from '../types/curriculum';
import { VocabularyModule } from './skills/VocabularyModule';
import { PronunciationModule } from './skills/PronunciationModule';
import { FlashcardModule } from './skills/FlashcardModule';
import { ReadingModule } from './skills/ReadingModule';
import { ListeningModule } from './skills/ListeningModule';
import { SpeakingModule } from './skills/SpeakingModule';
import { GrammarModule } from './skills/GrammarModule';
import { WritingModule } from './skills/WritingModule';
import { AiQuizModule } from './skills/AiQuizModule';

interface LearningWorkspaceProps {
  student: StudentProfile;
  unitNumber: number;
  skill: SkillKey;
  onChangeUnit: (unitNumber: number) => void;
  onChangeSkill: (skill: SkillKey) => void;
  onBackToStart: () => void;
  onRecordSaved: () => void;
}

const SKILL_ICON: Record<SkillKey, React.FC<{ className?: string }>> = {
  vocabulary: BookOpen,
  pronunciation: Volume2,
  flashcard: Layers,
  reading: FileText,
  listening: Headphones,
  speaking: Mic,
  grammar: BookMarked,
  writing: PenTool,
  'ai-quiz': Sparkles,
};

export const LearningWorkspace: React.FC<LearningWorkspaceProps> = ({
  student,
  unitNumber,
  skill,
  onChangeUnit,
  onChangeSkill,
  onBackToStart,
  onRecordSaved,
}) => {
  const unit = getUnitByNumber(unitNumber);
  const [bannerError, setBannerError] = useState(false);

  return (
    <div className="relative isolate min-h-screen text-slate-900">
      {/* Full-page wallpaper background with soft readability veil */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <img
          src={APP_BRAND_IMAGE}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#F8FAFC]/88 backdrop-blur-[2px]" />
      </div>

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={onBackToStart}
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0 cursor-pointer hover:text-sky-700 transition-colors"
          >
            <img
              src={APP_BRAND_IMAGE}
              alt="Ảnh đại diện Mr. Vu English Fun"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <span>Mr. Vu English Fun</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => onChangeSkill('vocabulary')}
              className={`hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                skill === 'vocabulary' ? 'text-sky-700 font-semibold' : ''
              }`}
            >
              Từ vựng
            </button>
            <button
              type="button"
              onClick={() => onChangeSkill('reading')}
              className={`hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                skill === 'reading' ? 'text-sky-700 font-semibold' : ''
              }`}
            >
              Đọc hiểu
            </button>
            <button
              type="button"
              onClick={() => onChangeSkill('listening')}
              className={`hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                skill === 'listening' ? 'text-sky-700 font-semibold' : ''
              }`}
            >
              Nghe hiểu
            </button>
            <button
              type="button"
              onClick={() => onChangeSkill('grammar')}
              className={`hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                skill === 'grammar' ? 'text-sky-700 font-semibold' : ''
              }`}
            >
              Ngữ pháp
            </button>
            <button
              type="button"
              onClick={() => onChangeSkill('ai-quiz')}
              className={`hover:text-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                skill === 'ai-quiz' ? 'text-sky-700 font-semibold' : ''
              }`}
            >
              Đề AI
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onBackToStart}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Đổi thông tin</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Clean Unit & Student Context Bar (Unboxed metadata + Unit Switcher) */}
        <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                  <span className="font-semibold text-slate-800">{student.studentName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Lớp {student.studentClass}</span>
                  <span aria-hidden="true">·</span>
                  <span>Global Success Lớp 9</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display mt-1.5">
                  Unit {unit.unitNumber}: {unit.titleEn}
                </h1>
                <p className="text-sm text-slate-600 mt-1">
                  {unit.titleVi} — {unit.shortDescVi}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label htmlFor="workspace-unit-select" className="text-xs font-semibold text-slate-600">
                  Chuyển nhanh Unit:
                </label>
                <select
                  id="workspace-unit-select"
                  value={unit.unitNumber}
                  onChange={(e) => {
                    setBannerError(false);
                    onChangeUnit(Number(e.target.value));
                  }}
                  className="min-h-[40px] px-3.5 py-1.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer max-w-full"
                >
                  {ALL_UNITS.map((u) => (
                    <option key={u.unitNumber} value={u.unitNumber}>
                      Unit {u.unitNumber}: {u.titleEn} ({u.titleVi})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="hidden md:block md:col-span-4 relative bg-sky-50 min-h-[150px]">
              {!bannerError ? (
                <img
                  src={unit.bannerImage}
                  alt={`Minh họa chủ đề Unit ${unit.unitNumber}: ${unit.titleEn}`}
                  referrerPolicy="no-referrer"
                  onError={() => setBannerError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-sky-100 to-emerald-50">
                  <BookOpen className="w-10 h-10 text-sky-600" />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Mobile Horizontal Skill Selector */}
        <div className="lg:hidden overflow-x-auto pb-1 -mx-4 px-4">
          <div className="flex items-center gap-2 w-max">
            {SKILL_LIST.map((s) => {
              const Icon = SKILL_ICON[s.key];
              const active = skill === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onChangeSkill(s.key)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer min-h-[44px] ${
                    active
                      ? 'bg-sky-600 border-sky-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{s.labelEn}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Workspace Split: Skill Sidebar (Desktop) + Active Interactive Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Skill Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-20 rounded-2xl border border-slate-200 bg-white p-3 space-y-1">
            <div className="px-3 py-2 text-xs font-semibold text-slate-500">
              Kỹ năng · Unit {unit.unitNumber}
            </div>
            {SKILL_LIST.map((s) => {
              const Icon = SKILL_ICON[s.key];
              const active = skill === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => onChangeSkill(s.key)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors flex items-center gap-3 cursor-pointer ${
                    active
                      ? 'bg-sky-50 text-sky-950 font-bold ring-1 ring-sky-200'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-sky-600' : 'text-slate-400'}`} />
                  <div className="min-w-0">
                    <div className="text-sm truncate">{s.labelEn}</div>
                    <div className="text-xs text-slate-500 font-normal truncate">{s.badgeText}</div>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Active Learning Module Stage */}
          <main className="lg:col-span-9 min-w-0 pb-12" key={`${unit.unitNumber}-${skill}`}>
            {skill === 'vocabulary' && (
              <VocabularyModule unit={unit} student={student} onRecordSaved={onRecordSaved} />
            )}
            {skill === 'pronunciation' && <PronunciationModule unit={unit} />}
            {skill === 'flashcard' && <FlashcardModule unit={unit} />}
            {skill === 'reading' && (
              <ReadingModule unit={unit} student={student} onRecordSaved={onRecordSaved} />
            )}
            {skill === 'listening' && (
              <ListeningModule unit={unit} student={student} onRecordSaved={onRecordSaved} />
            )}
            {skill === 'speaking' && (
              <SpeakingModule unit={unit} student={student} onRecordSaved={onRecordSaved} />
            )}
            {skill === 'grammar' && (
              <GrammarModule unit={unit} student={student} onRecordSaved={onRecordSaved} />
            )}
            {skill === 'writing' && (
              <WritingModule unit={unit} student={student} onRecordSaved={onRecordSaved} />
            )}
            {skill === 'ai-quiz' && (
              <AiQuizModule unit={unit} student={student} onRecordSaved={onRecordSaved} />
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
