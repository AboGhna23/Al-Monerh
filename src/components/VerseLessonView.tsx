import React, { useEffect, useState } from 'react';
import {
  BookText,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Video,
} from 'lucide-react';
import {
  MUNIRAH_VERSES,
  YOUTUBE_PLAYLIST_URL,
  VerseLesson,
  getVerseYoutubeEmbedUrl,
  getVerseYoutubeWatchUrl,
} from '../data/munirahData';
import { VerseQuizResult } from '../hooks/useLearningProgress';
import { VerseQuiz } from './VerseQuiz';

type LessonTab = 'video' | 'explanation' | 'footnotes' | 'quiz';

interface VerseLessonViewProps {
  verse: VerseLesson;
  isCompleted: boolean;
  quizResult?: VerseQuizResult;
  onToggleCompleted: (verseId: number) => void;
  onSaveQuizResult: (verseId: number, result: VerseQuizResult) => void;
  onResetQuiz: (verseId: number) => void;
  onGoToVerse: (verseId: number) => void;
}

export const VerseLessonView: React.FC<VerseLessonViewProps> = ({
  verse,
  isCompleted,
  quizResult,
  onToggleCompleted,
  onSaveQuizResult,
  onResetQuiz,
  onGoToVerse,
}) => {
  const [activeTab, setActiveTab] = useState<LessonTab>('video');

  // فتح تبويب «الشرح المرئي» افتراضياً عند الدخول إلى أي بيت
  useEffect(() => {
    setActiveTab('video');
  }, [verse.id]);

  const totalVerses = MUNIRAH_VERSES.length;
  const hasPrev = verse.id > 1;
  const hasNext = verse.id < totalVerses;

  const embedUrl = getVerseYoutubeEmbedUrl(verse);
  const watchUrl = getVerseYoutubeWatchUrl(verse);

  const tabs: Array<{
    id: LessonTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
    badgeTone?: 'done' | 'default';
  }> = [
    {
      id: 'video',
      label: 'الشرح المرئي',
      icon: <Video className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'explanation',
      label: 'الشرح الملخص',
      icon: <BookText className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'footnotes',
      label: 'الحواشي والمفردات',
      icon: <FileText className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'quiz',
      label: 'الاختبار',
      icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
      badge: quizResult?.submitted
        ? `${quizResult.score}/${quizResult.total}`
        : `${verse.quiz.length} أسئلة`,
      badgeTone: quizResult?.submitted ? 'done' : 'default',
    },
  ];

  return (
    <div className="space-y-6 pb-6">
      {/* 1. بطاقة البيت الشعري + شريط التبويبات التفاعلي */}
      <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] overflow-hidden">
        <div className="px-5 py-3.5 bg-[#EFE9DC]/65 dark:bg-[#2F3E4F]/65 border-b border-[#E5DEC9] dark:border-[#364659] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-[#1B4D3E] dark:bg-[#D4B475] text-[#FBF9F4] dark:text-[#202B37]">
              البيت {verse.id} من {totalVerses}
            </span>
            <span className="text-xs sm:text-sm font-medium text-[#8C6D46] dark:text-[#D4B475]">
              {verse.title}
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded ${
              isCompleted
                ? 'bg-[#E6F0EC] dark:bg-emerald-400/15 text-[#1B4D3E] dark:text-emerald-300'
                : 'bg-[#FBF9F4] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] text-[#525B6B] dark:text-[#B4C0CE]'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>بيت مكتمل</span>
              </>
            ) : (
              <span>قيد الدراسة</span>
            )}
          </span>
        </div>

        {/* نص البيت بالتشكيل الدقيق */}
        <div className="px-5 sm:px-8 py-7 sm:py-9 text-center">
          <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-10 items-center">
            <p className="font-poetry text-2xl sm:text-3xl font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
              {verse.sadr}
            </p>
            <p className="font-poetry text-2xl sm:text-3xl font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
              {verse.ajuz}
            </p>
          </div>
        </div>

        {/* شريط التبويبات التفاعلي لأقسام الدرس الأربعة */}
        <div
          role="tablist"
          aria-label="أقسام درس البيت"
          className="grid grid-cols-2 sm:grid-cols-4 border-t border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9]/85 dark:bg-[#202B37]/65"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-3.5 text-xs sm:text-sm border-b-2 transition-colors ${
                  isActive
                    ? 'bg-[#E6F0EC] dark:bg-[#2F3E4F] text-[#1B4D3E] dark:text-[#D4B475] border-[#1B4D3E] dark:border-[#D4B475] font-bold'
                    : 'bg-transparent text-[#525B6B] dark:text-[#B4C0CE] border-transparent hover:bg-[#EFE9DC]/65 dark:hover:bg-[#2F3E4F]/45 hover:text-[#1B4D3E] dark:hover:text-[#F2EFE9] font-medium'
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`text-[10px] sm:text-[11px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${
                      tab.badgeTone === 'done'
                        ? 'bg-[#1B4D3E] text-[#FBF9F4] dark:bg-emerald-500/20 dark:text-emerald-300'
                        : isActive
                          ? 'bg-[#1B4D3E]/15 text-[#1B4D3E] dark:bg-[#D4B475]/20 dark:text-[#D4B475]'
                          : 'bg-[#EFE9DC] dark:bg-[#283544] text-[#525B6B] dark:text-[#B4C0CE]'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. محتوى التبويب النشط فقط */}
      <div
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
      >
        {/* تبويب: الشرح المرئي */}
        {activeTab === 'video' && (
          <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5DEC9] dark:border-[#364659] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-[#1B4D3E] dark:text-[#D4B475]" />
                <h3 className="text-sm sm:text-base font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
                  الدرس المرئي — {verse.videoLabel}
                </h3>
              </div>

              <div className="flex items-center gap-3 text-xs">
                <a
                  href={watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#1B4D3E] dark:text-[#D4B475] hover:underline"
                >
                  <span>فتح في يوتيوب</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <span className="text-[#E5DEC9] dark:text-[#364659]">|</span>
                <a
                  href={YOUTUBE_PLAYLIST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#525B6B] dark:text-[#B4C0CE] hover:text-[#1B4D3E] dark:hover:text-[#D4B475] hover:underline"
                >
                  القائمة الكاملة
                </a>
              </div>
            </div>

            <div className="p-4 sm:p-5">
              <div className="relative w-full aspect-video rounded-md overflow-hidden border border-[#E5DEC9] dark:border-[#364659] bg-[#202B37]">
                <iframe
                  key={embedUrl}
                  src={embedUrl}
                  title={`شرح البيت ${verse.id} — ${verse.title}`}
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>
            </div>
          </section>
        )}

        {/* تبويب: الشرح الملخص */}
        {activeTab === 'explanation' && (
          <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] overflow-hidden">
            <div className="px-5 py-4 bg-[#EFE9DC]/65 dark:bg-[#2F3E4F]/65 border-b border-[#E5DEC9] dark:border-[#364659] flex items-center gap-2.5">
              <BookText className="w-5 h-5 text-[#1B4D3E] dark:text-[#D4B475]" />
              <div>
                <h3 className="text-base font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
                  ملخص الشرح المنظم
                </h3>
                <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
                  مستخلص من شرح الناظم الشيخ صالح العصيمي وشرح الشيخ محمد بن طوق المري
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              {/* تمهيد موجز */}
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#1F242D] dark:text-[#F2EFE9] bg-[#F6F2E9] dark:bg-[#202B37] border-r-2 border-[#1B4D3E] dark:border-[#D4B475] px-4 py-3 rounded-l-md">
                {verse.summaryIntro}
              </p>

              {/* نقاط الشرح الرئيسية */}
              <div className="space-y-4">
                {verse.explanationPoints.map((point, idx) => (
                  <div
                    key={idx}
                    className="pb-4 last:pb-0 border-b last:border-b-0 border-[#E5DEC9]/75 dark:border-[#364659]/75"
                  >
                    <h4 className="text-sm sm:text-[15px] font-bold text-[#1B4D3E] dark:text-[#D4B475] mb-1.5 flex items-center gap-2">
                      <span className="inline-flex items-center justify-center w-5 h-5 rounded text-[11px] font-semibold bg-[#E6F0EC] dark:bg-[#202B37] text-[#1B4D3E] dark:text-[#D4B475] shrink-0">
                        {idx + 1}
                      </span>
                      <span>{point.heading}</span>
                    </h4>
                    <p className="text-sm sm:text-[15px] leading-[1.9] text-[#1F242D] dark:text-[#F2EFE9]/90 pr-7">
                      {point.body}
                    </p>

                    {point.subPoints && point.subPoints.length > 0 && (
                      <ul className="mt-2.5 pr-11 space-y-1.5 list-disc text-sm leading-relaxed text-[#1F242D]/90 dark:text-[#F2EFE9]/85 marker:text-[#8C6D46] dark:marker:text-[#D4B475]">
                        {point.subPoints.map((sub, subIdx) => (
                          <li key={subIdx}>{sub}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* تبويب: الحواشي والمفردات */}
        {activeTab === 'footnotes' && (
          <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E5DEC9] dark:border-[#364659] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
                <h3 className="text-base font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
                  الحواشي ومعاني المفردات
                </h3>
              </div>
              <span className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
                من ملف «المنيرة بالحواشي» والشروح
              </span>
            </div>

            <div className="p-5 grid grid-cols-1 gap-3">
              {verse.footnotes.map((fn, idx) => (
                <div
                  key={idx}
                  className="rounded-md p-3.5 bg-[#F6F2E9]/85 dark:bg-[#202B37]/75 border border-[#E5DEC9] dark:border-[#364659] flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-3"
                >
                  <div className="flex items-center gap-2 shrink-0">
                    {fn.footnoteNumber !== undefined && (
                      <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#E6F0EC] dark:bg-[#D4B475]/15 text-[#1B4D3E] dark:text-[#D4B475]">
                        حاشية {fn.footnoteNumber}
                      </span>
                    )}
                    <span className="font-amiri text-base font-bold text-[#8C6D46] dark:text-[#D4B475]">
                      {fn.term}:
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#1F242D] dark:text-[#F2EFE9]/90">
                    {fn.meaning}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* تبويب: الاختبار */}
        {activeTab === 'quiz' && (
          <VerseQuiz
            verse={verse}
            savedResult={quizResult}
            onSaveResult={onSaveQuizResult}
            onResetQuiz={onResetQuiz}
          />
        )}
      </div>

      {/* 3. شريط إتمام البيت والتنقل بين الأبيات */}
      <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] p-4 sm:p-5 space-y-4">
        {/* زر تحديد البيت كمكتمل */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E5DEC9] dark:border-[#364659]">
          <div className="text-xs sm:text-sm text-[#525B6B] dark:text-[#B4C0CE]">
            {isCompleted
              ? 'أتممت إتقان هذا البيت بنجاح.'
              : 'هل أتقنت هذا البيت؟ يمكنك تحديده كمكتمل لحفظ تقدمك.'}
          </div>

          <button
            type="button"
            onClick={() => onToggleCompleted(verse.id)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium border transition-colors shrink-0 ${
              isCompleted
                ? 'bg-[#E6F0EC] dark:bg-emerald-500/15 border-[#1B4D3E]/35 dark:border-emerald-400/40 text-[#1B4D3E] dark:text-emerald-200 hover:bg-[#E6F0EC]/80'
                : 'bg-[#1B4D3E] hover:bg-[#143B2F] dark:bg-[#D4B475] dark:hover:bg-[#C5A260] border-transparent text-[#FBF9F4] dark:text-[#202B37]'
            }`}
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>{isCompleted ? 'مكتمل (انقر لإلغاء التحديد)' : 'تحديد البيت كمكتمل'}</span>
          </button>
        </div>

        {/* أزرار البيت السابق والتالي — مريحة للاستخدام بيد واحدة على الجوال */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!hasPrev}
            onClick={() => hasPrev && onGoToVerse(verse.id - 1)}
            className="flex items-center justify-start gap-2 px-4 py-3 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4 shrink-0 text-[#1B4D3E] dark:text-[#D4B475]" />
            <div className="text-right min-w-0">
              <div className="text-[11px] text-[#525B6B] dark:text-[#B4C0CE]">البيت السابق</div>
              <div className="text-xs sm:text-sm font-semibold truncate">
                {hasPrev ? `البيت ${verse.id - 1}` : 'بداية المنظومة'}
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onGoToVerse(verse.id + 1)}
            className="flex items-center justify-end gap-2 px-4 py-3 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <div className="text-left min-w-0">
              <div className="text-[11px] text-[#525B6B] dark:text-[#B4C0CE]">البيت التالي</div>
              <div className="text-xs sm:text-sm font-semibold truncate">
                {hasNext ? `البيت ${verse.id + 1}` : 'ختام المنظومة'}
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 shrink-0 text-[#1B4D3E] dark:text-[#D4B475]" />
          </button>
        </div>
      </section>
    </div>
  );
};
