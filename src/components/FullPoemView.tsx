import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Layers,
  ListOrdered,
} from 'lucide-react';
import {
  FULL_POEM_RECITATIONS,
  MUNIRAH_SECTIONS,
  MUNIRAH_VERSES,
} from '../data/munirahData';
import { StoredProgress } from '../hooks/useLearningProgress';
import { ActiveView } from './Sidebar';

interface FullPoemViewProps {
  progress: StoredProgress;
  onNavigate: (view: ActiveView) => void;
}

export const FullPoemView: React.FC<FullPoemViewProps> = ({ progress, onNavigate }) => {
  const [groupBySection, setGroupBySection] = useState(false);
  const [hideAjuz, setHideAjuz] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [selectedRecitation, setSelectedRecitation] = useState<string | null>(null);

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const activeRecitation = FULL_POEM_RECITATIONS.find((r) => r.id === selectedRecitation);

  const renderVerseRow = (verse: (typeof MUNIRAH_VERSES)[number]) => {
    const isCompleted = progress.completedVerses.includes(verse.id);
    const isAjuzHidden = hideAjuz && !revealedIds[verse.id];

    return (
      <div
        key={verse.id}
        className="group py-4 px-4 sm:px-6 border-b last:border-b-0 border-[#E5DEC9]/80 dark:border-[#223656]/80 hover:bg-[#EFE9DC]/45 dark:hover:bg-[#1A2D4B]/40 transition-colors"
      >
        <div className="flex items-start gap-3 sm:gap-4">
          {/* رقم البيت */}
          <div className="flex flex-col items-center gap-1 pt-1.5 shrink-0 w-8">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-semibold bg-[#F6F2E9] dark:bg-[#0C1628] border border-[#E5DEC9] dark:border-[#223656] text-[#1B365D] dark:text-[#D4B475]">
              {verse.id}
            </span>
            {isCompleted && (
              <CheckCircle2
                className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400"
                aria-label="بيت مكتمل"
              />
            )}
          </div>

          {/* شطرا البيت */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-8 items-center">
            <p className="font-poetry text-xl sm:text-2xl text-[#1F242D] dark:text-[#F2EFE9] text-right">
              {verse.sadr}
            </p>

            {isAjuzHidden ? (
              <button
                type="button"
                onClick={() => toggleReveal(verse.id)}
                className="text-right md:text-right px-3 py-1.5 rounded-md border border-dashed border-[#8C6D46]/50 dark:border-[#D4B475]/40 bg-[#F6F2E9] dark:bg-[#0C1628]/60 text-xs font-medium text-[#8C6D46] dark:text-[#D4B475] hover:bg-[#EFE9DC] dark:hover:bg-[#1A2D4B] transition-colors"
              >
                انقر لإظهار العجز واختبار حفظك
              </button>
            ) : (
              <p
                onClick={() => (hideAjuz ? toggleReveal(verse.id) : undefined)}
                className={`font-poetry text-xl sm:text-2xl text-[#1F242D] dark:text-[#F2EFE9] text-right ${
                  hideAjuz ? 'cursor-pointer' : ''
                }`}
              >
                {verse.ajuz}
              </p>
            )}
          </div>

          {/* الانتقال للشرح */}
          <button
            type="button"
            onClick={() => onNavigate({ type: 'verse', verseId: verse.id })}
            className="shrink-0 mt-1.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#223656] bg-[#F6F2E9] dark:bg-[#0C1628] text-[#1B365D] dark:text-[#D4B475] hover:bg-[#1B365D] hover:text-[#FBF9F4] dark:hover:bg-[#D4B475] dark:hover:text-[#0C1628] transition-colors"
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
    <div className="space-y-6">
      {/* شريط الأدوات والتحكم بالمراجعة */}
      <div className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="font-amiri text-2xl font-bold text-[#1B365D] dark:text-[#F2EFE9]">
            متن منظومة المنيرة في مهم علم السيرة
          </h2>
          <p className="text-xs sm:text-sm text-[#525B6B] dark:text-[#A6B5C9] mt-0.5">
            عشرون بيتاً بالتشكيل الدقيق للمراجعة والحفظ — انقر على أي بيت للانتقال إلى شرحه واختباره.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setGroupBySection((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
              groupBySection
                ? 'bg-[#1B365D] text-[#FBF9F4] border-[#1B365D] dark:bg-[#D4B475] dark:text-[#0C1628] dark:border-[#D4B475]'
                : 'bg-[#F6F2E9] dark:bg-[#0C1628] border-[#E5DEC9] dark:border-[#223656] text-[#1F242D] dark:text-[#F2EFE9]'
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

          <button
            type="button"
            onClick={() => {
              setHideAjuz((prev) => !prev);
              setRevealedIds({});
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
              hideAjuz
                ? 'bg-[#8C6D46] text-[#FBF9F4] border-[#8C6D46] dark:bg-[#D4B475] dark:text-[#0C1628] dark:border-[#D4B475]'
                : 'bg-[#F6F2E9] dark:bg-[#0C1628] border-[#E5DEC9] dark:border-[#223656] text-[#1F242D] dark:text-[#F2EFE9]'
            }`}
          >
            {hideAjuz ? (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>إظهار العجز كاملاً</span>
              </>
            ) : (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>إخفاء العجز للتسميع</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* قسم الاستماع لقراءة المنظومة كاملة من القائمة */}
      <div className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Headphones className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
            <span className="text-sm font-semibold text-[#1B365D] dark:text-[#F2EFE9]">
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
                      ? 'bg-[#1B365D] text-[#FBF9F4] border-[#1B365D] dark:bg-[#D4B475] dark:text-[#0C1628] dark:border-[#D4B475]'
                      : 'bg-[#F6F2E9] dark:bg-[#0C1628] border-[#E5DEC9] dark:border-[#223656] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#8C6D46] dark:hover:border-[#D4B475]'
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
            <div className="relative w-full aspect-video rounded-md overflow-hidden border border-[#E5DEC9] dark:border-[#223656] bg-[#0C1628]">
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
      <article className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] overflow-hidden">
        {/* الترويسة التراثية */}
        <div className="text-center px-6 py-7 border-b border-[#E5DEC9] dark:border-[#223656] bg-[#EFE9DC]/45 dark:bg-[#1A2D4B]/40">
          <p className="font-amiri text-2xl text-[#8C6D46] dark:text-[#D4B475] mb-2">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
          <p className="text-xs text-[#525B6B] dark:text-[#A6B5C9]">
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
                  <div className="px-5 py-2.5 bg-[#EFE9DC]/70 dark:bg-[#1A2D4B]/70 border-y border-[#E5DEC9] dark:border-[#223656] flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-bold text-[#1B365D] dark:text-[#D4B475]">
                      {section.id}. {section.title}
                    </h3>
                    <span className="text-xs text-[#525B6B] dark:text-[#A6B5C9]">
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
        <div className="px-6 py-4 text-center border-t border-[#E5DEC9] dark:border-[#223656] bg-[#EFE9DC]/35 dark:bg-[#1A2D4B]/30">
          <p className="font-amiri text-base text-[#525B6B] dark:text-[#A6B5C9]">
            تَمَّتِ المُنِيرَةُ بِحَمْدِ اللَّهِ — عِشْرُونَ بَيْتًا (عَشْرَةٌ قَبْلَ البَعْثَةِ وَعَشْرَةٌ بَعْدَهَا)
          </p>
        </div>
      </article>
    </div>
  );
};
