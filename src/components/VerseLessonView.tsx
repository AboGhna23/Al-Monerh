import React from 'react';
import {
  BookOpen,
  BookText,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  ListChecks,
  Quote,
  Sparkles,
  Video,
} from 'lucide-react';
import {
  EvidenceItem,
  MUNIRAH_VERSES,
  YOUTUBE_PLAYLIST_URL,
  VerseLesson,
  getSectionById,
  getVerseYoutubeEmbedUrl,
  getVerseYoutubeWatchUrl,
} from '../data/munirahData';
import { VerseQuizResult } from '../hooks/useLearningProgress';
import { VerseQuiz } from './VerseQuiz';

interface VerseLessonViewProps {
  verse: VerseLesson;
  isCompleted: boolean;
  quizResult?: VerseQuizResult;
  onToggleCompleted: (verseId: number) => void;
  onSaveQuizResult: (verseId: number, result: VerseQuizResult) => void;
  onResetQuiz: (verseId: number) => void;
  onGoToVerse: (verseId: number) => void;
}

function getEvidenceMeta(type: EvidenceItem['type']) {
  switch (type) {
    case 'quran':
      return {
        label: 'شاهد قرآني',
        icon: BookOpen,
        isClassicalText: true,
      };
    case 'hadith':
      return {
        label: 'شاهد نبوي',
        icon: Quote,
        isClassicalText: true,
      };
    case 'poetry':
      return {
        label: 'شاهد شعري / نظم',
        icon: FileText,
        isClassicalText: true,
      };
    case 'classification':
      return {
        label: 'تقسيم علمي',
        icon: ListChecks,
        isClassicalText: false,
      };
    case 'benefit':
    default:
      return {
        label: 'فائدة وتحرير',
        icon: Sparkles,
        isClassicalText: false,
      };
  }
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
  const section = getSectionById(verse.sectionId);
  const totalVerses = MUNIRAH_VERSES.length;
  const hasPrev = verse.id > 1;
  const hasNext = verse.id < totalVerses;

  const embedUrl = getVerseYoutubeEmbedUrl(verse);
  const watchUrl = getVerseYoutubeWatchUrl(verse);

  return (
    <div className="space-y-6 pb-6">
      {/* 1. بطاقة البيت الشعري */}
      <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] overflow-hidden">
        <div className="px-5 py-3.5 bg-[#EFE9DC]/65 dark:bg-[#1A2D4B]/60 border-b border-[#E5DEC9] dark:border-[#223656] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold bg-[#1B365D] dark:bg-[#D4B475] text-[#FBF9F4] dark:text-[#0C1628]">
              البيت {verse.id} من {totalVerses}
            </span>
            {section && (
              <span className="text-xs font-medium text-[#8C6D46] dark:text-[#D4B475]">
                المحور {section.id}: {section.title}
              </span>
            )}
          </div>

          <span
            className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded ${
              isCompleted
                ? 'bg-emerald-900/10 dark:bg-emerald-400/15 text-emerald-800 dark:text-emerald-300'
                : 'bg-[#FBF9F4] dark:bg-[#0C1628] border border-[#E5DEC9] dark:border-[#223656] text-[#525B6B] dark:text-[#A6B5C9]'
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
            <p className="font-poetry text-2xl sm:text-3xl font-bold text-[#1B365D] dark:text-[#F2EFE9]">
              {verse.sadr}
            </p>
            <p className="font-poetry text-2xl sm:text-3xl font-bold text-[#1B365D] dark:text-[#F2EFE9]">
              {verse.ajuz}
            </p>
          </div>
          <p className="mt-4 text-xs sm:text-sm text-[#525B6B] dark:text-[#A6B5C9]">
            {verse.title}
          </p>
        </div>

        {/* روابط قفز سريعة داخل الدرس */}
        <div className="px-5 py-2.5 bg-[#F6F2E9]/70 dark:bg-[#0C1628]/50 border-t border-[#E5DEC9] dark:border-[#223656] flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs">
          <a
            href="#verse-video"
            className="px-2.5 py-1 rounded text-[#525B6B] dark:text-[#A6B5C9] hover:text-[#1B365D] dark:hover:text-[#D4B475] hover:bg-[#EFE9DC] dark:hover:bg-[#1A2D4B] transition-colors"
          >
            الشرح المرئي
          </a>
          <span className="text-[#E5DEC9] dark:text-[#223656]">•</span>
          <a
            href="#verse-explanation"
            className="px-2.5 py-1 rounded text-[#525B6B] dark:text-[#A6B5C9] hover:text-[#1B365D] dark:hover:text-[#D4B475] hover:bg-[#EFE9DC] dark:hover:bg-[#1A2D4B] transition-colors"
          >
            الشرح الملخص
          </a>
          <span className="text-[#E5DEC9] dark:text-[#223656]">•</span>
          <a
            href="#verse-footnotes"
            className="px-2.5 py-1 rounded text-[#525B6B] dark:text-[#A6B5C9] hover:text-[#1B365D] dark:hover:text-[#D4B475] hover:bg-[#EFE9DC] dark:hover:bg-[#1A2D4B] transition-colors"
          >
            الحواشي والمفردات
          </a>
          <span className="text-[#E5DEC9] dark:text-[#223656]">•</span>
          <a
            href="#verse-evidences"
            className="px-2.5 py-1 rounded text-[#525B6B] dark:text-[#A6B5C9] hover:text-[#1B365D] dark:hover:text-[#D4B475] hover:bg-[#EFE9DC] dark:hover:bg-[#1A2D4B] transition-colors"
          >
            الشواهد والفوائد
          </a>
          <span className="text-[#E5DEC9] dark:text-[#223656]">•</span>
          <a
            href="#verse-quiz"
            className="px-2.5 py-1 rounded font-medium text-[#1B365D] dark:text-[#D4B475] hover:bg-[#EFE9DC] dark:hover:bg-[#1A2D4B] transition-colors"
          >
            الاختبار ({verse.quiz.length} أسئلة)
          </a>
        </div>
      </section>

      {/* 2. مشغل الفيديو المدمج (YouTube 16:9) */}
      <section
        id="verse-video"
        className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[#E5DEC9] dark:border-[#223656] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-[#1B365D] dark:text-[#D4B475]" />
            <h3 className="text-sm sm:text-base font-bold text-[#1B365D] dark:text-[#F2EFE9]">
              الدرس المرئي — {verse.videoLabel}
            </h3>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#1B365D] dark:text-[#D4B475] hover:underline"
            >
              <span>فتح في يوتيوب</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <span className="text-[#E5DEC9] dark:text-[#223656]">|</span>
            <a
              href={YOUTUBE_PLAYLIST_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#525B6B] dark:text-[#A6B5C9] hover:text-[#1B365D] dark:hover:text-[#D4B475] hover:underline"
            >
              القائمة الكاملة
            </a>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="relative w-full aspect-video rounded-md overflow-hidden border border-[#E5DEC9] dark:border-[#223656] bg-[#0C1628]">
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

      {/* 3. قسم الشرح الملخص المنظم */}
      <section
        id="verse-explanation"
        className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] overflow-hidden"
      >
        <div className="px-5 py-4 bg-[#EFE9DC]/65 dark:bg-[#1A2D4B]/60 border-b border-[#E5DEC9] dark:border-[#223656] flex items-center gap-2.5">
          <BookText className="w-5 h-5 text-[#1B365D] dark:text-[#D4B475]" />
          <div>
            <h3 className="text-base font-bold text-[#1B365D] dark:text-[#F2EFE9]">
              ملخص الشرح المنظم
            </h3>
            <p className="text-xs text-[#525B6B] dark:text-[#A6B5C9]">
              مستخلص من شرح الناظم الشيخ صالح العصيمي وشرح الشيخ محمد بن طوق المري
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* تمهيد موجز */}
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#1F242D] dark:text-[#F2EFE9] bg-[#F6F2E9] dark:bg-[#0C1628]/60 border-r-2 border-[#8C6D46] dark:border-[#D4B475] px-4 py-3 rounded-l-md">
            {verse.summaryIntro}
          </p>

          {/* نقاط الشرح الرئيسية */}
          <div className="space-y-4">
            {verse.explanationPoints.map((point, idx) => (
              <div
                key={idx}
                className="pb-4 last:pb-0 border-b last:border-b-0 border-[#E5DEC9]/75 dark:border-[#223656]/75"
              >
                <h4 className="text-sm sm:text-[15px] font-bold text-[#1B365D] dark:text-[#D4B475] mb-1.5 flex items-center gap-2">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded text-[11px] font-semibold bg-[#EFE9DC] dark:bg-[#1A2D4B] text-[#1B365D] dark:text-[#D4B475] shrink-0">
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

      {/* 4. قسم الحواشي ومعاني المفردات */}
      <section
        id="verse-footnotes"
        className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[#E5DEC9] dark:border-[#223656] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
            <h3 className="text-base font-bold text-[#1B365D] dark:text-[#F2EFE9]">
              الحواشي ومعاني المفردات
            </h3>
          </div>
          <span className="text-xs text-[#525B6B] dark:text-[#A6B5C9]">
            من ملف «المنيرة بالحواشي» والشروح
          </span>
        </div>

        <div className="p-5 grid grid-cols-1 gap-3">
          {verse.footnotes.map((fn, idx) => (
            <div
              key={idx}
              className="rounded-md p-3.5 bg-[#F6F2E9]/85 dark:bg-[#0C1628]/55 border border-[#E5DEC9] dark:border-[#223656] flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-3"
            >
              <div className="flex items-center gap-2 shrink-0">
                {fn.footnoteNumber !== undefined && (
                  <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-[#1B365D]/10 dark:bg-[#D4B475]/15 text-[#1B365D] dark:text-[#D4B475]">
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

      {/* 5. قسم الشواهد والفوائد */}
      <section
        id="verse-evidences"
        className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-[#E5DEC9] dark:border-[#223656] flex items-center gap-2">
          <Quote className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
          <h3 className="text-base font-bold text-[#1B365D] dark:text-[#F2EFE9]">
            أبرز الشواهد والتقسيمات والفوائد
          </h3>
        </div>

        <div className="p-5 space-y-3.5">
          {verse.evidences.map((ev, idx) => {
            const meta = getEvidenceMeta(ev.type);
            const Icon = meta.icon;

            return (
              <div
                key={idx}
                className="rounded-md p-4 bg-[#F6F2E9]/80 dark:bg-[#0C1628]/55 border border-[#E5DEC9] dark:border-[#223656] space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
                    <h4 className="text-sm font-bold text-[#1B365D] dark:text-[#F2EFE9]">
                      {ev.title}
                    </h4>
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#EFE9DC] dark:bg-[#1A2D4B] text-[#8C6D46] dark:text-[#D4B475]">
                    {meta.label}
                  </span>
                </div>

                <p
                  className={
                    meta.isClassicalText
                      ? 'font-poetry text-lg sm:text-xl text-[#1F242D] dark:text-[#F2EFE9] whitespace-pre-line'
                      : 'text-sm leading-relaxed text-[#1F242D] dark:text-[#F2EFE9]/90 whitespace-pre-line'
                  }
                >
                  {ev.content}
                </p>

                {ev.items && ev.items.length > 0 && (
                  <ol className="pr-5 pt-1 space-y-1.5 list-decimal text-sm leading-relaxed text-[#1F242D] dark:text-[#F2EFE9]/90 marker:text-[#8C6D46] dark:marker:text-[#D4B475]">
                    {ev.items.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ol>
                )}

                {ev.source && (
                  <p className="text-xs text-[#525B6B] dark:text-[#A6B5C9] pt-1">
                    المصدر: {ev.source}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. قسم الاختبار التفاعلي للبيت */}
      <VerseQuiz
        verse={verse}
        savedResult={quizResult}
        onSaveResult={onSaveQuizResult}
        onResetQuiz={onResetQuiz}
      />

      {/* 7. شريط التنقل السفلي وإتمام الدرس */}
      <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] p-4 sm:p-5 space-y-4">
        {/* زر تحديد البيت كمكتمل */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[#E5DEC9] dark:border-[#223656]">
          <div className="text-xs sm:text-sm text-[#525B6B] dark:text-[#A6B5C9]">
            {isCompleted
              ? 'تم تسجيل هذا البيت ضمن الأبيات المكتملة في مسارك.'
              : 'أنهيت مراجعة الشرح والاختبار؟ يمكنك تحديد هذا البيت كمكتمل.'}
          </div>

          <button
            type="button"
            onClick={() => onToggleCompleted(verse.id)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium border transition-colors shrink-0 ${
              isCompleted
                ? 'bg-emerald-900/10 dark:bg-emerald-500/15 border-emerald-700/40 dark:border-emerald-400/40 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-900/15'
                : 'bg-[#1B365D] hover:bg-[#152B4A] dark:bg-[#D4B475] dark:hover:bg-[#C5A260] border-transparent text-[#FBF9F4] dark:text-[#0C1628]'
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
            className="flex items-center justify-start gap-2 px-4 py-3 rounded-md border border-[#E5DEC9] dark:border-[#223656] bg-[#F6F2E9] dark:bg-[#0C1628] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#8C6D46] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-4 h-4 shrink-0 text-[#1B365D] dark:text-[#D4B475]" />
            <div className="text-right min-w-0">
              <div className="text-[11px] text-[#525B6B] dark:text-[#A6B5C9]">البيت السابق</div>
              <div className="text-xs sm:text-sm font-semibold truncate">
                {hasPrev ? `البيت ${verse.id - 1}` : 'بداية المنظومة'}
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={!hasNext}
            onClick={() => hasNext && onGoToVerse(verse.id + 1)}
            className="flex items-center justify-end gap-2 px-4 py-3 rounded-md border border-[#E5DEC9] dark:border-[#223656] bg-[#F6F2E9] dark:bg-[#0C1628] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#8C6D46] dark:hover:border-[#D4B475] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <div className="text-left min-w-0">
              <div className="text-[11px] text-[#525B6B] dark:text-[#A6B5C9]">البيت التالي</div>
              <div className="text-xs sm:text-sm font-semibold truncate">
                {hasNext ? `البيت ${verse.id + 1}` : 'ختام المنظومة'}
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 shrink-0 text-[#1B365D] dark:text-[#D4B475]" />
          </button>
        </div>
      </section>
    </div>
  );
};
