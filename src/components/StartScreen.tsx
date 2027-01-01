import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Download,
  History,
  AlertCircle,
  Maximize2,
  X,
} from 'lucide-react';
import { ALL_UNITS, APP_BRAND_IMAGE, CLASS_OPTIONS, HERO_CLASSROOM_IMAGE, SKILL_LIST } from '../data/curriculum';
import type { CompletedRecord, SkillKey } from '../types/curriculum';

interface StartScreenProps {
  initialName: string;
  initialClass: string;
  initialUnit: number;
  initialSkill: SkillKey;
  history: CompletedRecord[];
  onStart: (config: {
    studentName: string;
    studentClass: string;
    unitNumber: number;
    skill: SkillKey;
  }) => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  initialName,
  initialClass,
  initialUnit,
  initialSkill,
  history,
  onStart,
}) => {
  const [studentName, setStudentName] = useState(initialName);
  const [studentClass, setStudentClass] = useState<string>(initialClass || '9.1');
  const [unitNumber, setUnitNumber] = useState<number>(initialUnit);
  const [skill, setSkill] = useState<SkillKey>(initialSkill);
  const [formError, setFormError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [downloadingImage, setDownloadingImage] = useState(false);
  const [downloadedImage, setDownloadedImage] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleDownloadBrandImage = async () => {
    if (downloadingImage) return;
    setDownloadingImage(true);
    try {
      const response = await fetch(HERO_CLASSROOM_IMAGE);
      if (!response.ok) throw new Error('Fetch failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'Mr_Vu_English_Fun.jpg';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
      setDownloadedImage(true);
      setTimeout(() => setDownloadedImage(false), 2500);
    } catch {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = '/api/download-brand-image';
      fallbackLink.download = 'Mr_Vu_English_Fun.jpg';
      document.body.appendChild(fallbackLink);
      fallbackLink.click();
      document.body.removeChild(fallbackLink);
    } finally {
      setDownloadingImage(false);
    }
  };

  const selectedUnit = ALL_UNITS.find((u) => u.unitNumber === unitNumber) || ALL_UNITS[0];
  const selectedSkill = SKILL_LIST.find((s) => s.key === skill) || SKILL_LIST[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = studentName.trim();
    const cleanedClass = studentClass.trim();
    if (cleanedName.length < 2) {
      setFormError('Em hãy nhập đầy đủ Họ và tên trước khi bắt đầu nhé.');
      return;
    }
    if (!cleanedClass) {
      setFormError('Em hãy chọn hoặc nhập Lớp của mình trước khi bắt đầu nhé.');
      return;
    }
    setFormError(null);
    onStart({
      studentName: cleanedName,
      studentClass: cleanedClass,
      unitNumber,
      skill,
    });
  };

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
        <div className="absolute inset-0 bg-[#F8FAFC]/82 backdrop-blur-[2px]" />
      </div>

      {/* Clean 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#setup-form"
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
          >
            <img
              src={APP_BRAND_IMAGE}
              alt="Ảnh đại diện Mr. Vu English Fun"
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-xl object-cover border border-slate-200 shrink-0"
            />
            <span>Mr. Vu English Fun</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#setup-form" className="hover:text-sky-700 transition-colors whitespace-nowrap shrink-0">
              Vào làm bài
            </a>
            <a href="#units-directory" className="hover:text-sky-700 transition-colors whitespace-nowrap shrink-0">
              12 Unit
            </a>
            {history.length > 0 && (
              <a href="#recent-results" className="hover:text-sky-700 transition-colors whitespace-nowrap shrink-0">
                Điểm gần đây
              </a>
            )}
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="#setup-form"
              className="px-4 py-2 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Bắt đầu ngay
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-14">
        {/* Compact Pre-Start Entry Card + Visual Welcome */}
        <section id="setup-form" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Compact Student Info Box: Full Name, Class, Topic (Unit + Skill) */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-7 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-sky-700 mb-2">
                Vào học tự do · Không cần đăng nhập tài khoản Google
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display tracking-tight leading-tight">
                Thông tin trước khi làm bài
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Nhập Họ và tên, Lớp và chọn Chủ đề để bắt đầu luyện tập Tiếng Anh lớp 9 Global Success ngay.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* 1. Họ và tên */}
                <div>
                  <label htmlFor="student-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    Họ và tên <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    value={studentName}
                    onChange={(e) => {
                      setStudentName(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="Nhập họ và tên của em..."
                    className="w-full min-h-[44px] px-4 py-2 text-base text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 focus:bg-white transition-colors"
                  />
                </div>

                {/* 2. Lớp */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="student-class-input" className="text-sm font-semibold text-slate-800">
                      Lớp <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="student-class-input"
                      type="text"
                      value={studentClass}
                      onChange={(e) => {
                        setStudentClass(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      placeholder="Hoặc gõ lớp (vd: 9.1)"
                      className="w-36 px-3 py-1 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white tabular-nums"
                    />
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {CLASS_OPTIONS.map((cls) => {
                      const active = studentClass === cls;
                      return (
                        <button
                          key={cls}
                          type="button"
                          onClick={() => {
                            setStudentClass(cls);
                            if (formError) setFormError(null);
                          }}
                          className={`min-h-[40px] rounded-xl text-sm font-semibold tabular-nums border transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-sky-600 text-white border-sky-600'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400 hover:text-sky-700'
                          }`}
                        >
                          {cls}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Chọn Chủ đề (Unit + Kỹ năng) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="unit-select" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Chọn Unit (1 – 12)
                    </label>
                    <select
                      id="unit-select"
                      value={unitNumber}
                      onChange={(e) => setUnitNumber(Number(e.target.value))}
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white cursor-pointer"
                    >
                      {ALL_UNITS.map((u) => (
                        <option key={u.unitNumber} value={u.unitNumber}>
                          Unit {u.unitNumber}: {u.titleEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="skill-select" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      Chọn Chủ đề / Kỹ năng
                    </label>
                    <select
                      id="skill-select"
                      value={skill}
                      onChange={(e) => setSkill(e.target.value as SkillKey)}
                      className="w-full min-h-[44px] px-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white cursor-pointer"
                    >
                      {SKILL_LIST.map((s) => (
                        <option key={s.key} value={s.key}>
                          {s.labelEn} — {s.labelVi}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {formError && (
                  <p className="text-sm text-rose-600 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-base font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-sm transition-colors cursor-pointer min-h-[48px] whitespace-nowrap"
                >
                  <span>
                    Vào làm bài · Unit {unitNumber} ({selectedSkill.labelEn})
                  </span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </form>
            </div>
          </div>

          {/* Right: Mr. Vu English Fun Hero Card */}
          <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-slate-200 bg-white flex flex-col shadow-sm">
            <div className="relative w-full aspect-[1150/582] bg-sky-50 shrink-0">
              {!heroImgFailed ? (
                <img
                  src={HERO_CLASSROOM_IMAGE}
                  alt="Mr. Vu English Fun — Học sinh lớp 9 học tiếng Anh tương tác"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover object-left-top"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center bg-gradient-to-br from-sky-100 to-emerald-50">
                  <div className="space-y-2">
                    <BookOpen className="w-12 h-12 text-sky-600 mx-auto" />
                    <p className="font-display font-bold text-slate-800">Mr. Vu English Fun</p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-sky-700">
                  Đang chọn · Unit {selectedUnit.unitNumber} · {selectedSkill.labelEn}
                </div>
                <h2 className="text-xl font-bold text-slate-900 font-display">
                  {selectedUnit.titleEn} — {selectedUnit.titleVi}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {selectedSkill.shortDescVi}
                </p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {selectedUnit.shortDescVi}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-500 tabular-nums">
                  {selectedUnit.vocabulary.length} từ vựng · 9 kỹ năng · Chấm điểm AI
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Xem lớn</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadBrandImage}
                    disabled={downloadingImage}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {downloadedImage ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Đã tải tranh</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>{downloadingImage ? 'Đang tải...' : 'Tải tranh'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Full 12-Unit Quick Directory */}
        <section id="units-directory" className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 font-display">
              12 Unit Tiếng Anh 9 Global Success
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Nhấn vào bất kỳ Unit nào để chọn nhanh vào khung bắt đầu bên trên.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {ALL_UNITS.map((u) => {
              const isSelected = u.unitNumber === unitNumber;
              return (
                <button
                  key={u.unitNumber}
                  type="button"
                  onClick={() => {
                    setUnitNumber(u.unitNumber);
                    document.getElementById('setup-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`text-left p-5 rounded-2xl border transition-colors cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-sky-50 border-sky-500 ring-1 ring-sky-500'
                      : 'bg-white border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold text-sky-700 tabular-nums">
                      Unit {String(u.unitNumber).padStart(2, '0')} · {u.vocabulary.length} từ vựng
                    </div>
                    <h3 className="text-base font-bold text-slate-900 font-display mt-1">
                      {u.titleEn}
                    </h3>
                    <p className="text-sm font-medium text-slate-700 mt-0.5">{u.titleVi}</p>
                    <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-2">
                      {u.shortDescVi}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Local Completed History (if any) */}
        {history.length > 0 && (
          <section id="recent-results" className="space-y-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-sky-600" />
              <h2 className="text-xl font-bold text-slate-900 font-display">
                Điểm bài làm gần đây
              </h2>
            </div>

            <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-xs">
                    <th className="py-3 px-4 font-semibold">Học sinh</th>
                    <th className="py-3 px-4 font-semibold">Lớp</th>
                    <th className="py-3 px-4 font-semibold">Chủ đề đã làm</th>
                    <th className="py-3 px-4 font-semibold text-right">Điểm số</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.slice(0, 8).map((rec) => (
                    <tr key={rec.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-medium text-slate-900">{rec.studentName}</td>
                      <td className="py-3 px-4 text-slate-600 tabular-nums">{rec.studentClass}</td>
                      <td className="py-3 px-4 text-slate-700">{rec.topic}</td>
                      <td className="py-3 px-4 text-right font-bold text-sky-700 tabular-nums">
                        {rec.score.toFixed(1)} / 10
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* Full-size painting preview & download modal */}
      {previewOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Xem và tải tranh Mr. Vu English Fun"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 max-w-4xl w-full overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200">
              <div className="text-sm font-bold text-slate-900 font-display">
                Mr. Vu English Fun (1150 × 582 px)
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadBrandImage}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải về máy (.JPG)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Đóng cửa sổ xem ảnh"
                  className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-4 bg-slate-50">
              <img
                src={HERO_CLASSROOM_IMAGE}
                alt="Tranh Mr. Vu English Fun"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-xl border border-slate-200"
              />
              <p className="mt-3 text-xs text-slate-500 text-center">
                Bấm nút “Tải về máy (.JPG)” hoặc nhấp chuột phải vào tranh → “Lưu hình ảnh thành...”
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
