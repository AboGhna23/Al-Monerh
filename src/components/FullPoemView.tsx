import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Highlighter,
  Layers,
  ListOrdered,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  FULL_POEM_RECITATIONS,
  MUNIRAH_SECTIONS,
  MUNIRAH_VERSES,
} from '../data/munirahData';
import { StoredProgress } from '../hooks/useLearningProgress';
import { ActiveView } from './Sidebar';

type HideMode = 'full' | 'hide-ajuz' | 'hide-both';

interface FullPoemViewProps {
  progress: StoredProgress;
  onNavigate: (view: ActiveView) => void;
  onToggleDifficultWord: (wordKey: string) => void;
  onClearDifficultWords: () => void;
}

export const FullPoemView: React.FC<FullPoemViewProps> = ({
  progress,
  onNavigate,
  onToggleDifficultWord,
  onClearDifficultWords,
}) => {
  const [groupBySection, setGroupBySection] = useState(false);
  const [hideMode, setHideMode] = useState<HideMode>('full');
  /**
   * درجة الكشف لكل بيت:
   * - في وضع hide-ajuz: 0 = العجز مخفي، 2 = البيت مكشوف كاملاً
   * - في وضع hide-both: 0 = الشطران مخفيان، 1 = الصدر مكشوف والعجز مخفي، 2 = البيت مكشوف كاملاً
   */
  const [revealStage, setRevealStage] = useState<Record<number, number>>({});
  const [markingMode, setMarkingMode] = useState(false);
  const [selectedRecitation, setSelectedRecitation] = useState<string | null>(null);

  const difficultWordsCount = Object.keys(progress.difficultWords).length;
  const hasAnyRevealed = Object.values(revealStage).some((v) => v > 0);
  const activeRecitation = FULL_POEM_RECITATIONS.find((r) => r.id === selectedRecitation);

  const handleChangeHideMode = (mode: HideMode) => {
    setHideMode(mode);
    setRevealStage({});
  };

  const revealNextStep = (verseId: number) => {
    setRevealStage((prev) => {
      const current = prev[verseId] ?? 0;
      if (hideMode === 'hide-ajuz') {
        return { ...prev, [verseId]: 2 };
      }
      if (hideMode === 'hide-both') {
        const next = current < 1 ? 1 : 2;
        return { ...prev, [verseId]: next };
      }
      return prev;
    });
  };

  const rehideVerse = (verseId: number) => {
    setRevealStage((prev) => {
      const next = { ...prev };
      delete next[verseId];
      return next;
    });
  };

  const renderHemistichText = (
    verseId: number,
    part: 'sadr' | 'ajuz',
    text: string
  ) => {
    const words = text.split(/\s+/).filter(Boolean);

    return (
      <p className="font-poetry text-xl sm:text-2xl text-[#1F242D] dark:text-[#F2EFE9] text-right select-none sm:select-text">
        {words.map((word, idx) => {
          const wordKey = `${verseId}:${part}:${idx}`;
          const isMarked = Boolean(progress.difficultWords[wordKey]);

          if (markingMode) {
            return (
              <React.Fragment key={wordKey}>
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleDifficultWord(wordKey);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      e.stopPropagation();
                      onToggleDifficultWord(wordKey);
                    }
                  }}
                  title={isMarked ? 'انقر لإلغاء التمييز' : 'انقر لتمييز الكلمة كصعبة'}
                  className={`cursor-pointer transition-colors hover:underline hover:decoration-dotted hover:underline-offset-4 ${
                    isMarked
                      ? 'text-[#B47B00] dark:text-[#FACC15] font-bold'
                      : 'hover:text-[#B47B00] dark:hover:text-[#FACC15]'
                  }`}
                >
                  {word}
                </span>
                {idx < words.length - 1 ? ' ' : ''}
              </React.Fragment>
            );
          }

          return (
            <React.Fragment key={wordKey}>
              <span
                className={
                  isMarked
                    ? 'text-[#B47B00] dark:text-[#FACC15] font-bold'
                    : undefined
                }
              >
                {word}
              </span>
              {idx < words.length - 1 ? ' ' : ''}
            </React.Fragment>
          );
        })}
      </p>
    );
  };

  const renderVerseRow = (verse: (typeof MUNIRAH_VERSES)[number]) => {
    const isCompleted = progress.completedVerses.includes(verse.id);
    const stage = revealStage[verse.id] ?? 0;

    const isSadrHidden = hideMode === 'hide-both' && stage < 1;
    const isAjuzHidden =
      (hideMode === 'hide-ajuz' && stage < 2) ||
      (hideMode === 'hide-both' && stage < 2);
    const canRehide = hideMode !== 'full' && stage > 0;

    return (
      <div
        key={verse.id}
        className="group py-4 px-4 sm:px-6 border-b last:border-b-0 border-[#E5DEC9]/80 dark:border-[#364659]/80 hover:bg-[#EFE9DC]/40 dark:hover:bg-[#2F3E4F]/35 transition-colors"
      >
        <div className="flex items-start gap-3 sm:gap-4">
          {/* رقم البيت */}
          <div className="flex flex-col items-center gap-1 pt-1.5 shrink-0 w-8">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-semibold bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] text-[#1B4D3E] dark:text-[#D4B475]">
              {verse.id}
            </span>
            {isCompleted && (
              <CheckCircle2
                className="w-3.5 h-3.5 text-[#1B4D3E] dark:text-emerald-400"
                aria-label="بيت مكتمل"
              />
            )}
          </div>

          {/* شطرا البيت */}
          <div className="flex-1 min-w-0">
            {hideMode === 'hide-both' && isSadrHidden ? (
              <button
                type="button"
                onClick={() => revealNextStep(verse.id)}
                className="w-full text-right px-4 py-3 rounded-md border border-dashed border-[#8C6D46]/55 dark:border-[#D4B475]/45 bg-[#F6F2E9] dark:bg-[#202B37]/75 hover:bg-[#EFE9DC] dark:hover:bg-[#2F3E4F] transition-colors flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs sm:text-sm font-medium text-[#8C6D46] dark:text-[#D4B475]">
                    البيت {verse.id} مخفيّ الشطرين — انقر لإظهار الصدر أولاً
                  </p>
                  <p className="text-[11px] text-[#525B6B] dark:text-[#B4C0CE] mt-0.5">
                    موضوع البيت: {verse.title}
                  </p>
                </div>
                <Eye className="w-4 h-4 shrink-0 text-[#8C6D46] dark:text-[#D4B475]" />
              </button>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-8 items-center">
                {/* الصدر */}
                <div>{renderHemistichText(verse.id, 'sadr', verse.sadr)}</div>

                {/* العجز */}
                {isAjuzHidden ? (
                  <button
                    type="button"
                    onClick={() => revealNextStep(verse.id)}
                    className="w-full text-right px-3.5 py-2 rounded-md border border-dashed border-[#8C6D46]/55 dark:border-[#D4B475]/45 bg-[#F6F2E9] dark:bg-[#202B37]/75 text-xs font-medium text-[#8C6D46] dark:text-[#D4B475] hover:bg-[#EFE9DC] dark:hover:bg-[#2F3E4F] transition-colors flex items-center justify-between gap-2"
                  >
                    <span>انقر لإظهار العجز واختبار حفظك</span>
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                  </button>
                ) : (
                  <div>{renderHemistichText(verse.id, 'ajuz', verse.ajuz)}</div>
                )}
              </div>
            )}

            {/* زر إعادة إخفاء البيت منفرداً بعد كشفه */}
            {canRehide && (
              <div className="mt-2 flex items-center">
                <button
                  type="button"
                  onClick={() => rehideVerse(verse.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525B6B] dark:text-[#B4C0CE] hover:text-[#1B4D3E] dark:hover:text-[#D4B475] transition-colors"
                >
                  <EyeOff className="w-3 h-3" />
                  <span>إعادة الإخفاء</span>
                </button>
              </div>
            )}
          </div>

          {/* الانتقال للشرح */}
          <button
            type="button"
            onClick={() => onNavigate({ type: 'verse', verseId: verse.id })}
            className="shrink-0 mt-1.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1B4D3E] dark:text-[#D4B475] hover:bg-[#1B4D3E] hover:text-[#FBF9F4] dark:hover:bg-[#D4B475] dark:hover:text-[#202B37] transition-colors"
            title={`الانتقال إلى شرح البيت ${verse.id}`}
          >
            <span className="hidden sm:inline">الشرح</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* لوحة التحكم في أوضاع الحفظ والتسميع وتحديد الكلمات الصعبة */}
      <div className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-amiri text-2xl font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
              متن منظومة المنيرة واختبار الحفظ
            </h2>
            <p className="text-xs sm:text-sm text-[#525B6B] dark:text-[#B4C0CE] mt-0.5">
              عشرون بيتاً بالتشكيل الدقيق — اختر وضع الإخفاء المناسب أو فعّل تحديد الكلمات الصعبة.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setGroupBySection((prev) => !prev)}
            className={`self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
              groupBySection
                ? 'bg-[#1B4D3E] text-[#FBF9F4] border-[#1B4D3E] dark:bg-[#D4B475] dark:text-[#202B37] dark:border-[#D4B475]'
                : 'bg-[#F6F2E9] dark:bg-[#202B37] border-[#E5DEC9] dark:border-[#364659] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475]'
            }`}
          >
            {groupBySection ? (
              <>
                <ListOrdered className="w-3.5 h-3.5" />
                <span>عرض متصل</span>
              </>
            ) : (
              <>
                <Layers className="w-3.5 h-3.5" />
                <span>تصنيف بالمحاور</span>
              </>
            )}
          </button>
        </div>

        {/* شريط أوضاع الإخفاء الثلاثة + زر تحديد الكلمات الصعبة */}
        <div className="pt-3 border-t border-[#E5DEC9] dark:border-[#364659] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* أزرار أوضاع الإخفاء */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="أوضاع إخفاء الأبيات">
            <button
              type="button"
              onClick={() => handleChangeHideMode('full')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                hideMode === 'full'
                  ? 'bg-[#1B4D3E] text-[#FBF9F4] border-[#1B4D3E] dark:bg-[#D4B475] dark:text-[#202B37] dark:border-[#D4B475]'
                  : 'bg-[#F6F2E9] dark:bg-[#202B37] border-[#E5DEC9] dark:border-[#364659] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475]'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>عرض المتن كاملاً</span>
            </button>

            <button
              type="button"
              onClick={() => handleChangeHideMode('hide-ajuz')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                hideMode === 'hide-ajuz'
                  ? 'bg-[#1B4D3E] text-[#FBF9F4] border-[#1B4D3E] dark:bg-[#D4B475] dark:text-[#202B37] dark:border-[#D4B475]'
                  : 'bg-[#F6F2E9] dark:bg-[#202B37] border-[#E5DEC9] dark:border-[#364659] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475]'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>إخفاء العجز فقط</span>
            </button>

            <button
              type="button"
              onClick={() => handleChangeHideMode('hide-both')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                hideMode === 'hide-both'
                  ? 'bg-[#1B4D3E] text-[#FBF9F4] border-[#1B4D3E] dark:bg-[#D4B475] dark:text-[#202B37] dark:border-[#D4B475]'
                  : 'bg-[#F6F2E9] dark:bg-[#202B37] border-[#E5DEC9] dark:border-[#364659] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475]'
              }`}
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>إخفاء الشطرين</span>
            </button>

            {hideMode !== 'full' && hasAnyRevealed && (
              <button
                type="button"
                onClick={() => setRevealStage({})}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-[#8C6D46] dark:text-[#D4B475] hover:bg-[#EFE9DC] dark:hover:bg-[#2F3E4F] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة إخفاء الكل</span>
              </button>
            )}
          </div>

          {/* زر تحديد الكلمات الصعبة */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMarkingMode((prev) => !prev)}
              aria-pressed={markingMode}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium border transition-colors ${
                markingMode
                  ? 'bg-[#8C6D46] text-[#FBF9F4] border-[#8C6D46] dark:bg-[#FACC15] dark:text-[#202B37] dark:border-[#FACC15]'
                  : 'bg-[#F6F2E9] dark:bg-[#202B37] border-[#E5DEC9] dark:border-[#364659] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#8C6D46] dark:hover:border-[#FACC15]'
              }`}
            >
              <Highlighter className="w-3.5 h-3.5" />
              <span>تحديد الكلمات الصعبة</span>
              {difficultWordsCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                    markingMode
                      ? 'bg-[#FBF9F4]/20 dark:bg-[#202B37]/20'
                      : 'bg-[#EFE9DC] dark:bg-[#2F3E4F] text-[#B47B00] dark:text-[#FACC15]'
                  }`}
                >
                  {difficultWordsCount}
                </span>
              )}
            </button>

            {difficultWordsCount > 0 && markingMode && (
              <button
                type="button"
                onClick={onClearDifficultWords}
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#525B6B] dark:text-[#B4C0CE] hover:text-red-700 dark:hover:text-red-300 transition-colors"
                title="مسح جميع الكلمات المحددة"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>مسح التحديدات</span>
              </button>
            )}
          </div>
        </div>

        {/* شريط إرشادي هادئ عند تفعيل وضع تحديد الكلمات الصعبة */}
        {markingMode && (
          <div className="rounded-md px-3.5 py-2.5 text-xs bg-[#EFE9DC]/75 dark:bg-[#202B37] border border-[#8C6D46]/35 dark:border-[#FACC15]/35 text-[#1F242D] dark:text-[#F2EFE9] flex items-center justify-between gap-3">
            <p className="leading-relaxed">
              وضع التحديد مفعّل: انقر على أي كلمة في الأبيات لتمييز لونها{' '}
              <span className="font-bold text-[#B47B00] dark:text-[#FACC15]">بالأصفر</span>{' '}
              والرجوع إليها لاحقاً، وانقر مرة أخرى لإزالة التمييز (يُحفظ تلقائياً).
            </p>
            <button
              type="button"
              onClick={() => setMarkingMode(false)}
              className="shrink-0 text-xs font-semibold text-[#1B4D3E] dark:text-[#D4B475] hover:underline"
            >
              إنهاء التحديد
            </button>
          </div>
        )}
      </div>

      {/* قسم الاستماع لقراءة المنظومة كاملة من القائمة */}
      <div className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Headphones className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
            <span className="text-sm font-semibold text-[#1B4D3E] dark:text-[#F2EFE9]">
              الاستماع إلى قراءة المنظومة كاملةً
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {FULL_POEM_RECITATIONS.map((item) => {
              const isSelected = selectedRecitation === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedRecitation(isSelected ? null : item.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                    isSelected
                      ? 'bg-[#1B4D3E] text-[#FBF9F4] border-[#1B4D3E] dark:bg-[#D4B475] dark:text-[#202B37] dark:border-[#D4B475]'
                      : 'bg-[#F6F2E9] dark:bg-[#202B37] border-[#E5DEC9] dark:border-[#364659] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475]'
                  }`}
                >
                  {isSelected ? `إخفاء: ${item.reciter}` : `قراءة ${item.reciter}`}
                </button>
              );
            })}
          </div>
        </div>

        {activeRecitation && (
          <div className="pt-2">
            <div className="relative w-full aspect-video rounded-md overflow-hidden border border-[#E5DEC9] dark:border-[#364659] bg-[#202B37]">
              <iframe
                src={`https://www.youtube.com/embed/${activeRecitation.youtubeVideoId}?rel=0`}
                title={activeRecitation.title}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}
      </div>

      {/* ورقة المتن الكامل */}
      <article className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] overflow-hidden">
        {/* الترويسة التراثية */}
        <div className="text-center px-6 py-7 border-b border-[#E5DEC9] dark:border-[#364659] bg-[#EFE9DC]/45 dark:bg-[#2F3E4F]/45">
          <p className="font-amiri text-2xl text-[#8C6D46] dark:text-[#D4B475] mb-2">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
            للشيخ د. صالح بن عبد الله بن حمد العصيمي حفظه الله
          </p>
        </div>

        {/* الأبيات العشرون */}
        {!groupBySection ? (
          <div>{MUNIRAH_VERSES.map((verse) => renderVerseRow(verse))}</div>
        ) : (
          <div>
            {MUNIRAH_SECTIONS.map((section) => {
              const verses = MUNIRAH_VERSES.filter((v) => v.sectionId === section.id);
              return (
                <div key={section.id}>
                  <div className="px-5 py-2.5 bg-[#EFE9DC]/70 dark:bg-[#2F3E4F]/70 border-y border-[#E5DEC9] dark:border-[#364659] flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-bold text-[#1B4D3E] dark:text-[#D4B475]">
                      {section.id}. {section.title}
                    </h3>
                    <span className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
                      الأبيات {section.verseRange[0]}–{section.verseRange[1]}
                    </span>
                  </div>
                  {verses.map((verse) => renderVerseRow(verse))}
                </div>
              );
            })}
          </div>
        )}

        {/* خاتمة المتن */}
        <div className="px-6 py-4 text-center border-t border-[#E5DEC9] dark:border-[#364659] bg-[#EFE9DC]/35 dark:bg-[#2F3E4F]/35">
          <p className="font-amiri text-base text-[#525B6B] dark:text-[#B4C0CE]">
            تَمَّتِ المُنِيرَةُ بِحَمْدِ اللَّهِ — عِشْرُونَ بَيْتًا (عَشْرَةٌ قَبْلَ البَعْثَةِ وَعَشْرَةٌ بَعْدَهَا)
          </p>
        </div>
      </article>
    </div>
  );
};
