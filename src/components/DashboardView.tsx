import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookMarked,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Download,
  ExternalLink,
  Eye,
  FileText,
  PlayCircle,
  ScrollText,
  X,
} from 'lucide-react';
import {
  MUNIRAH_PDF_FILES,
  MUNIRAH_VERSES,
  PdfResource,
  YOUTUBE_PLAYLIST_URL,
  getVerseById,
} from '../data/munirahData';
import { StoredProgress } from '../hooks/useLearningProgress';
import { ActiveView } from './Sidebar';

interface DashboardViewProps {
  progress: StoredProgress;
  stats: {
    totalVerses: number;
    completedCount: number;
    completionPercent: number;
    takenQuizzesCount: number;
    averageQuizPercent: number | null;
  };
  onNavigate: (view: ActiveView) => void;
}

const VERSES_PER_SLIDE = 4;
const TOTAL_SLIDES = Math.ceil(MUNIRAH_VERSES.length / VERSES_PER_SLIDE);

const getPdfUrl = (fileName: string): string =>
  `${import.meta.env.BASE_URL}pdfs/${fileName}`;

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  stats,
  onNavigate,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [activePdf, setActivePdf] = useState<PdfResource | null>(null);

  const resumeVerse = getVerseById(progress.lastVisitedVerseId) ?? MUNIRAH_VERSES[0];
  const hasStarted =
    stats.completedCount > 0 ||
    progress.lastVisitedVerseId > 1 ||
    stats.takenQuizzesCount > 0;

  const slideStartIndex = currentSlide * VERSES_PER_SLIDE;
  const visibleVerses = MUNIRAH_VERSES.slice(
    slideStartIndex,
    slideStartIndex + VERSES_PER_SLIDE
  );
  const rangeStart = slideStartIndex + 1;
  const rangeEnd = Math.min(slideStartIndex + VERSES_PER_SLIDE, MUNIRAH_VERSES.length);

  const canGoPrev = currentSlide > 0;
  const canGoNext = currentSlide < TOTAL_SLIDES - 1;

  const handlePrevSlide = () => {
    setCurrentSlide((prev) => Math.max(0, prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlide((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1));
  };

  // إغلاق عارض PDF بزر Escape ومنع تمرير الخلفية أثناء فتحه
  useEffect(() => {
    if (!activePdf) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePdf(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePdf]);

  const activePdfUrl = activePdf ? getPdfUrl(activePdf.fileName) : '';

  return (
    <div className="space-y-8">
      {/* بطاقة الترحيب والتقدم الإجمالي */}
      <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#E5DEC9] dark:border-[#364659]">
          <div>
            <p className="text-xs font-medium text-[#8C6D46] dark:text-[#D4B475] mb-1">
              فهرس المحتويات ومتابعة الإنجاز
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
              مرحباً، {progress.userName}
            </h2>
            <p className="text-sm text-[#525B6B] dark:text-[#B4C0CE] mt-1">
              منظومة «المنيرة في مهم علم السيرة» للشيخ د. صالح العصيمي — 20 بيتاً.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate({ type: 'verse', verseId: resumeVerse.id })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium bg-[#1B4D3E] hover:bg-[#143B2F] dark:bg-[#D4B475] dark:hover:bg-[#C5A260] text-[#FBF9F4] dark:text-[#202B37] transition-colors"
            >
              <PlayCircle className="w-4 h-4" />
              <span>
                {hasStarted
                  ? `متابعة من البيت ${resumeVerse.id}`
                  : 'ابدأ الدراسة من البيت الأول'}
              </span>
              <ArrowLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate({ type: 'full-poem' })}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
            >
              <ScrollText className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
              <span>متن المنظومة واختبار الحفظ</span>
            </button>
          </div>
        </div>

        {/* مؤشرات التقدم والإحصاءات */}
        <div className="pt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* شريط الإنجاز الإجمالي */}
          <div className="md:col-span-2 rounded-md bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-medium text-[#525B6B] dark:text-[#B4C0CE]">
                نسبة الإنجاز في الأبيات
              </span>
              <span className="text-sm font-bold text-[#1B4D3E] dark:text-[#D4B475]">
                {stats.completedCount} من {stats.totalVerses} بيتاً ({stats.completionPercent}%)
              </span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-[#E5DEC9] dark:bg-[#364659] overflow-hidden my-1">
              <div
                className="h-full rounded-full bg-[#1B4D3E] dark:bg-[#D4B475] transition-all duration-300"
                style={{ width: `${stats.completionPercent}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525B6B] dark:text-[#B4C0CE] mt-2">
              <span>
                آخر بيت زرته: البيت {resumeVerse.id} ({resumeVerse.title})
              </span>
              <a
                href={YOUTUBE_PLAYLIST_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#1B4D3E] dark:text-[#D4B475] hover:underline shrink-0"
              >
                <span>قائمة الشرح المرئي</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* معدل درجات الاختبارات */}
          <div className="rounded-md bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#525B6B] dark:text-[#B4C0CE]">
                معدل درجات الاختبارات
              </span>
              <Award className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
            </div>

            <div className="my-2">
              <span className="text-2xl font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
                {stats.averageQuizPercent !== null ? `${stats.averageQuizPercent}%` : '—'}
              </span>
            </div>

            <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
              {stats.takenQuizzesCount > 0
                ? `أُجيز ${stats.takenQuizzesCount} من أصل ${stats.totalVerses} اختباراً`
                : 'لم تُجرِ أي اختبار بعد'}
            </p>
          </div>
        </div>
      </section>

      {/* فهرس الأبيات — شرائح أفقية (4 أبيات في كل شريحة) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 border-b border-[#E5DEC9] dark:border-[#364659] pb-3">
          <div className="flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-[#1B4D3E] dark:text-[#D4B475] shrink-0" />
            <h3 className="text-lg font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
              فهرس الأبيات
            </h3>
          </div>
          <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
            منظومة المنيرة في مهم علم السيرة — للشيخ د. صالح العصيمي · 20 بيتاً
          </p>
        </div>

        <div className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] p-4 sm:p-5 space-y-4">
          {/* الشريحة الأفقية مع أسهم التنقل الجانبية (RTL: اليمين للسابق، اليسار للتالي) */}
          <div className="flex items-stretch gap-2.5 sm:gap-3">
            {/* السهم الأيمن في RTL: يرجع للشريحة السابقة */}
            <button
              type="button"
              onClick={handlePrevSlide}
              disabled={!canGoPrev}
              aria-label="الشريحة السابقة"
              title="الأبيات السابقة"
              className="hidden sm:inline-flex items-center justify-center w-9 shrink-0 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1B4D3E] dark:text-[#D4B475] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] hover:bg-[#E6F0EC] dark:hover:bg-[#2F3E4F] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            {/* بطاقات الأبيات الأربعة في الشريحة الحالية */}
            <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {visibleVerses.map((verse) => {
                const isCompleted = progress.completedVerses.includes(verse.id);
                const quizResult = progress.quizResults[verse.id];
                const isLastVisited = progress.lastVisitedVerseId === verse.id;

                return (
                  <button
                    key={verse.id}
                    type="button"
                    onClick={() => onNavigate({ type: 'verse', verseId: verse.id })}
                    className={`h-full text-right rounded-md p-4 border transition-colors flex flex-col justify-between gap-3 ${
                      isLastVisited
                        ? 'bg-[#E6F0EC]/45 dark:bg-[#202B37] border-[#1B4D3E]/55 dark:border-[#D4B475]/60'
                        : 'bg-[#F6F2E9]/85 dark:bg-[#202B37]/65 border-[#E5DEC9] dark:border-[#364659] hover:border-[#1B4D3E]/70 dark:hover:border-[#D4B475]/70'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D3E] dark:text-[#D4B475]">
                          <span>البيت {verse.id}</span>
                          {isLastVisited && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#E6F0EC] dark:bg-[#D4B475]/15 text-[#1B4D3E] dark:text-[#D4B475]">
                              آخر زيارة
                            </span>
                          )}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded shrink-0 ${
                            isCompleted
                              ? 'bg-[#E6F0EC] dark:bg-emerald-400/15 text-[#1B4D3E] dark:text-emerald-300'
                              : 'bg-[#EFE9DC] dark:bg-[#2F3E4F] text-[#525B6B] dark:text-[#B4C0CE]'
                          }`}
                        >
                          {isCompleted ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" />
                              <span>مكتمل</span>
                            </>
                          ) : (
                            <>
                              <Circle className="w-3 h-3" />
                              <span>لم يبدأ</span>
                            </>
                          )}
                        </span>
                      </div>

                      <p className="font-amiri text-lg font-bold text-[#1F242D] dark:text-[#F2EFE9] leading-relaxed">
                        {verse.sadr}
                      </p>
                      <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE] line-clamp-2 leading-relaxed">
                        {verse.title}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#E5DEC9]/80 dark:border-[#364659]/80 flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#525B6B] dark:text-[#B4C0CE] truncate">
                        {quizResult?.submitted ? (
                          <span>
                            الاختبار:{' '}
                            <strong className="text-[#1B4D3E] dark:text-[#D4B475]">
                              {quizResult.score}/{quizResult.total}
                            </strong>
                          </span>
                        ) : (
                          <span>{verse.quiz.length} أسئلة</span>
                        )}
                      </span>

                      <span className="inline-flex items-center gap-1 font-medium text-[#1B4D3E] dark:text-[#D4B475] shrink-0">
                        <span>دراسة البيت</span>
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* السهم الأيسر في RTL: ينقل للشريحة التالية */}
            <button
              type="button"
              onClick={handleNextSlide}
              disabled={!canGoNext}
              aria-label="الشريحة التالية"
              title="الأبيات التالية"
              className="hidden sm:inline-flex items-center justify-center w-9 shrink-0 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1B4D3E] dark:text-[#D4B475] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] hover:bg-[#E6F0EC] dark:hover:bg-[#2F3E4F] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          </div>

          {/* مؤشر الشرائح وأرقام الصفحات للتنقل المباشر */}
          <div className="pt-3 border-t border-[#E5DEC9] dark:border-[#364659] flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#525B6B] dark:text-[#B4C0CE]">
              الأبيات {rangeStart}–{rangeEnd} من {MUNIRAH_VERSES.length}
            </span>

            <div className="flex items-center gap-1.5" role="navigation" aria-label="التنقل بين شرائح الأبيات">
              {/* السهم الأيمن للجوال (السابق) */}
              <button
                type="button"
                onClick={handlePrevSlide}
                disabled={!canGoPrev}
                aria-label="الشريحة السابقة"
                className="sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1B4D3E] dark:text-[#D4B475] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {Array.from({ length: TOTAL_SLIDES }, (_, slideIdx) => {
                const start = slideIdx * VERSES_PER_SLIDE + 1;
                const end = Math.min((slideIdx + 1) * VERSES_PER_SLIDE, MUNIRAH_VERSES.length);
                const isActive = currentSlide === slideIdx;

                return (
                  <button
                    key={slideIdx}
                    type="button"
                    onClick={() => setCurrentSlide(slideIdx)}
                    aria-current={isActive ? 'page' : undefined}
                    title={`الأبيات ${start}–${end}`}
                    className={`min-w-[2rem] h-8 px-2.5 rounded-md text-xs font-semibold border transition-colors ${
                      isActive
                        ? 'bg-[#1B4D3E] text-[#FBF9F4] border-[#1B4D3E] dark:bg-[#D4B475] dark:text-[#202B37] dark:border-[#D4B475]'
                        : 'bg-[#F6F2E9] dark:bg-[#202B37] border-[#E5DEC9] dark:border-[#364659] text-[#525B6B] dark:text-[#B4C0CE] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] hover:text-[#1B4D3E] dark:hover:text-[#F2EFE9]'
                    }`}
                  >
                    {slideIdx + 1}
                  </button>
                );
              })}

              {/* السهم الأيسر للجوال (التالي) */}
              <button
                type="button"
                onClick={handleNextSlide}
                disabled={!canGoNext}
                aria-label="الشريحة التالية"
                className="sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1B4D3E] dark:text-[#D4B475] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* قسم ملفات المنظومة والشروح (PDF) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 border-b border-[#E5DEC9] dark:border-[#364659] pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#1B4D3E] dark:text-[#D4B475] shrink-0" />
            <h3 className="text-lg font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
              ملفات المنظومة والشروح (PDF)
            </h3>
          </div>
          <span className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
            {MUNIRAH_PDF_FILES.length} ملفات للعرض المباشر أو التنزيل
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {MUNIRAH_PDF_FILES.map((file) => {
            const pdfUrl = getPdfUrl(file.fileName);

            return (
              <div
                key={file.id}
                className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] p-4 sm:p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-md bg-[#E6F0EC] dark:bg-[#202B37] border border-[#1B4D3E]/20 dark:border-[#364659] flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-[#1B4D3E] dark:text-[#D4B475]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="text-sm sm:text-[15px] font-bold text-[#1F242D] dark:text-[#F2EFE9] leading-snug">
                        {file.title}
                      </h4>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] text-[#8C6D46] dark:text-[#D4B475] shrink-0">
                        {file.pagesLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE] mt-1 leading-relaxed">
                      {file.subtitle}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E5DEC9]/80 dark:border-[#364659]/80 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActivePdf(file)}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium bg-[#1B4D3E] hover:bg-[#143B2F] dark:bg-[#D4B475] dark:hover:bg-[#C5A260] text-[#FBF9F4] dark:text-[#202B37] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>عرض الملف</span>
                  </button>

                  <a
                    href={pdfUrl}
                    download={file.fileName}
                    className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
                  >
                    <Download className="w-3.5 h-3.5 text-[#8C6D46] dark:text-[#D4B475]" />
                    <span>تنزيل</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* عارض PDF مدمج داخل نافذة واسعة */}
      {activePdf && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-5 bg-[#202B37]/75 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdf-viewer-title"
          onClick={() => setActivePdf(null)}
        >
          <div
            className="w-full max-w-5xl h-[88vh] rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] shadow-xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* شريط أدوات عارض الملف */}
            <div className="px-4 py-3 bg-[#EFE9DC]/75 dark:bg-[#2F3E4F]/85 border-b border-[#E5DEC9] dark:border-[#364659] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-4 h-4 text-[#1B4D3E] dark:text-[#D4B475] shrink-0" />
                <div className="min-w-0">
                  <h4
                    id="pdf-viewer-title"
                    className="text-xs sm:text-sm font-bold text-[#1B4D3E] dark:text-[#F2EFE9] truncate"
                  >
                    {activePdf.title}
                  </h4>
                  <p className="text-[11px] text-[#525B6B] dark:text-[#B4C0CE] truncate">
                    {activePdf.pagesLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <a
                  href={activePdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#202B37] text-[#1B4D3E] dark:text-[#D4B475] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>فتح في تبويب جديد</span>
                </a>

                <a
                  href={activePdfUrl}
                  download={activePdf.fileName}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-[#8C6D46] dark:text-[#D4B475]" />
                  <span className="hidden sm:inline">تنزيل</span>
                </a>

                <button
                  type="button"
                  onClick={() => setActivePdf(null)}
                  className="p-1.5 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#202B37] text-[#525B6B] dark:text-[#B4C0CE] hover:text-[#1F242D] dark:hover:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
                  aria-label="إغلاق العارض"
                  title="إغلاق"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* مساحة عرض ملف PDF */}
            <div className="flex-1 min-h-0 bg-[#EFE9DC] dark:bg-[#202B37]">
              <iframe
                key={activePdfUrl}
                src={activePdfUrl}
                title={activePdf.title}
                className="w-full h-full border-0"
              />
            </div>

            {/* ملاحظة مساعدة لمتصفحات الجوال */}
            <div className="px-4 py-2 bg-[#F6F2E9] dark:bg-[#202B37] border-t border-[#E5DEC9] dark:border-[#364659] text-[11px] text-[#525B6B] dark:text-[#B4C0CE] text-center">
              إذا لم يظهر الملف داخل النافذة على متصفح الجوال، استخدم زر «فتح في تبويب جديد» أو
              «تنزيل» بالأعلى.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
