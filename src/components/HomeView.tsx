import React from 'react';
import {
  ArrowLeft,
  LayoutDashboard,
  PlayCircle,
  ScrollText,
  ExternalLink,
} from 'lucide-react';
import {
  MUNIRAH_VERSES,
  YOUTUBE_PLAYLIST_URL,
  getVerseById,
} from '../data/munirahData';
import { StoredProgress } from '../hooks/useLearningProgress';
import { ActiveView } from './Sidebar';

interface HomeViewProps {
  progress: StoredProgress;
  stats: {
    totalVerses: number;
    completedCount: number;
    completionPercent: number;
    takenQuizzesCount: number;
    averageQuizPercent: number | null;
    difficultWordsCount: number;
  };
  onNavigate: (view: ActiveView) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ progress, stats, onNavigate }) => {
  const resumeVerse = getVerseById(progress.lastVisitedVerseId) ?? MUNIRAH_VERSES[0];
  const hasStarted =
    stats.completedCount > 0 ||
    progress.lastVisitedVerseId > 1 ||
    stats.takenQuizzesCount > 0;

  return (
    <div className="space-y-7 py-2 sm:py-4">
      {/* بطاقة الترحيب الرئيسية بشعار المنيرة */}
      <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] px-6 py-8 sm:px-10 sm:py-10 text-center">
        <div className="flex justify-center mb-4">
          <img
            src={`${import.meta.env.BASE_URL}munirah-logo.png`}
            alt="شعار منظومة المنيرة"
            className="h-20 sm:h-24 w-auto object-contain select-none"
          />
        </div>

        <p className="text-xs sm:text-sm font-medium text-[#8C6D46] dark:text-[#D4B475] mb-1.5">
          مرحباً، {progress.userName}
        </p>

        <h2 className="font-amiri text-2xl sm:text-3xl font-bold text-[#1B4D3E] dark:text-[#F2EFE9] leading-snug">
          المُنِيرَةُ فِي مُهِمِّ عِلْمِ السِّيرَة
        </h2>

        <p className="mt-2.5 max-w-xl mx-auto text-sm sm:text-[15px] leading-relaxed text-[#525B6B] dark:text-[#B4C0CE]">
          منظومة مختصرة تقع في عشرين بيتاً للشيخ د. صالح بن عبد الله العصيمي، تجمع مهمات سيرة
          النبي ﷺ في ستة محاور مرتّبة للدراسة والحفظ والمراجعة.
        </p>

        {/* شريط حالة مختصر جداً */}
        <div className="mt-6 pt-5 border-t border-[#E5DEC9] dark:border-[#364659] flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-[#525B6B] dark:text-[#B4C0CE]">
          <span>
            الإنجاز الحالي:{' '}
            <strong className="text-[#1B4D3E] dark:text-[#D4B475]">
              {stats.completedCount} من {stats.totalVerses} بيتاً ({stats.completionPercent}%)
            </strong>
          </span>
          {stats.averageQuizPercent !== null && (
            <span>
              معدل الاختبارات:{' '}
              <strong className="text-[#1B4D3E] dark:text-[#D4B475]">
                {stats.averageQuizPercent}%
              </strong>
            </span>
          )}
          <a
            href={YOUTUBE_PLAYLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#1B4D3E] dark:text-[#D4B475] hover:underline"
          >
            <span>قائمة الشرح المرئي</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </section>

      {/* بطاقات الدخول الثلاث للأقسام الأساسية */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* 1. لوحة المتابعة وفهرس الأبيات */}
        <button
          type="button"
          onClick={() => onNavigate({ type: 'dashboard' })}
          className="group text-right rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] p-5 flex flex-col justify-between gap-4 transition-colors"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-md bg-[#E6F0EC] dark:bg-[#202B37] border border-[#1B4D3E]/20 dark:border-[#364659] flex items-center justify-center">
              <LayoutDashboard className="w-5 h-5 text-[#1B4D3E] dark:text-[#D4B475]" />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
                لوحة المتابعة وفهرس الأبيات
              </h3>
              <p className="text-xs sm:text-sm text-[#525B6B] dark:text-[#B4C0CE] mt-1 leading-relaxed">
                استعرض المحاور الستة والأبيات العشرين، وتابع نسبة الإنجاز ودرجات اختباراتك.
              </p>
            </div>

            {/* شريط إنجاز مختصر */}
            <div className="pt-1 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#525B6B] dark:text-[#B4C0CE]">التقدم الإجمالي</span>
                <span className="font-semibold text-[#1B4D3E] dark:text-[#D4B475]">
                  {stats.completionPercent}%
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-[#E5DEC9] dark:bg-[#202B37] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1B4D3E] dark:bg-[#D4B475] transition-all duration-300"
                  style={{ width: `${stats.completionPercent}%` }}
                />
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5DEC9] dark:border-[#364659] flex items-center justify-between text-xs font-semibold text-[#1B4D3E] dark:text-[#D4B475]">
            <span>فتح لوحة المتابعة</span>
            <ArrowLeft className="w-4 h-4" />
          </div>
        </button>

        {/* 2. متن المنظومة واختبار الحفظ */}
        <button
          type="button"
          onClick={() => onNavigate({ type: 'full-poem' })}
          className="group text-right rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] p-5 flex flex-col justify-between gap-4 transition-colors"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-md bg-[#E6F0EC] dark:bg-[#202B37] border border-[#1B4D3E]/20 dark:border-[#364659] flex items-center justify-center">
              <ScrollText className="w-5 h-5 text-[#1B4D3E] dark:text-[#D4B475]" />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
                متن المنظومة واختبار الحفظ
              </h3>
              <p className="text-xs sm:text-sm text-[#525B6B] dark:text-[#B4C0CE] mt-1 leading-relaxed">
                اقرأ الأبيات العشرين بالتشكيل، واختبر حفظك بإخفاء العجز أو الشطرين، وميّز الكلمات
                الصعبة.
              </p>
            </div>

            <div className="pt-1 flex flex-wrap gap-1.5 text-[11px]">
              <span className="px-2 py-0.5 rounded bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] text-[#525B6B] dark:text-[#B4C0CE]">
                20 بيتاً مشكولاً
              </span>
              {stats.difficultWordsCount > 0 && (
                <span className="px-2 py-0.5 rounded bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] text-[#B47B00] dark:text-[#FACC15] font-medium">
                  {stats.difficultWordsCount} كلمة مميزة
                </span>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5DEC9] dark:border-[#364659] flex items-center justify-between text-xs font-semibold text-[#1B4D3E] dark:text-[#D4B475]">
            <span>قراءة المتن واختبار الحفظ</span>
            <ArrowLeft className="w-4 h-4" />
          </div>
        </button>

        {/* 3. متابعة الدراسة مباشرة */}
        <button
          type="button"
          onClick={() => onNavigate({ type: 'verse', verseId: resumeVerse.id })}
          className="group text-right rounded-lg bg-[#1B4D3E] hover:bg-[#143B2F] dark:bg-[#283544] dark:hover:bg-[#2F3E4F] border border-[#1B4D3E] dark:border-[#D4B475]/55 p-5 flex flex-col justify-between gap-4 transition-colors"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-md bg-[#FBF9F4]/15 dark:bg-[#D4B475]/15 border border-[#FBF9F4]/25 dark:border-[#D4B475]/35 flex items-center justify-center">
              <PlayCircle className="w-5 h-5 text-[#FBF9F4] dark:text-[#D4B475]" />
            </div>

            <div>
              <h3 className="text-base font-bold text-[#FBF9F4] dark:text-[#F2EFE9]">
                {hasStarted ? 'متابعة الدراسة' : 'ابدأ الدراسة الآن'}
              </h3>
              <p className="text-xs sm:text-sm text-[#FBF9F4]/85 dark:text-[#B4C0CE] mt-1 leading-relaxed">
                {hasStarted
                  ? `الانتقال المباشر إلى آخر بيت وصلت إليه: البيت ${resumeVerse.id}.`
                  : 'البدء مباشرة من البيت الأول بالدرس المرئي والشرح الملخص والاختبار.'}
              </p>
            </div>

            <div className="rounded-md px-3 py-2 bg-[#143B2F]/70 dark:bg-[#202B37]/80 border border-[#FBF9F4]/15 dark:border-[#364659]">
              <p className="text-[11px] text-[#FBF9F4]/75 dark:text-[#D4B475]">
                البيت {resumeVerse.id}: {resumeVerse.title}
              </p>
              <p className="font-amiri text-base text-[#FBF9F4] dark:text-[#F2EFE9] truncate mt-0.5">
                {resumeVerse.sadr}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-[#FBF9F4]/20 dark:border-[#364659] flex items-center justify-between text-xs font-semibold text-[#FBF9F4] dark:text-[#D4B475]">
            <span>
              {hasStarted ? `الانتقال للبيت ${resumeVerse.id}` : 'البدء من البيت الأول'}
            </span>
            <ArrowLeft className="w-4 h-4" />
          </div>
        </button>
      </section>
    </div>
  );
};
