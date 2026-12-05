import React from 'react';
import {
  ArrowLeft,
  Award,
  BookMarked,
  CheckCircle2,
  Circle,
  ExternalLink,
  PlayCircle,
  ScrollText,
} from 'lucide-react';
import {
  MUNIRAH_SECTIONS,
  MUNIRAH_VERSES,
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

export const DashboardView: React.FC<DashboardViewProps> = ({
  progress,
  stats,
  onNavigate,
}) => {
  const resumeVerse = getVerseById(progress.lastVisitedVerseId) ?? MUNIRAH_VERSES[0];
  const hasStarted =
    stats.completedCount > 0 ||
    progress.lastVisitedVerseId > 1 ||
    stats.takenQuizzesCount > 0;

  return (
    <div className="space-y-8">
      {/* بطاقة الترحيب والتقدم الإجمالي */}
      <section className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] p-5 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#E5DEC9] dark:border-[#364659]">
          <div>
            <p className="text-xs font-medium text-[#8C6D46] dark:text-[#D4B475] mb-1">
              لوحة المتابعة وفهرس الإنجاز
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
              مرحباً، {progress.userName}
            </h2>
            <p className="text-sm text-[#525B6B] dark:text-[#B4C0CE] mt-1">
              منظومة «المنيرة في مهم علم السيرة» للشيخ د. صالح العصيمي — 20 بيتاً في 6 محاور.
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
              <span>آخر بيت زرته: البيت {resumeVerse.id} ({resumeVerse.title})</span>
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

      {/* فهرس المحاور الستة والأبيات العشرين */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-[#E5DEC9] dark:border-[#364659] pb-3">
          <div className="flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-[#1B4D3E] dark:text-[#D4B475]" />
            <h3 className="text-lg font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">
              فهرس المحاور والأبيات
            </h3>
          </div>
          <span className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
            6 محاور · 20 بيتاً
          </span>
        </div>

        <div className="space-y-6">
          {MUNIRAH_SECTIONS.map((section) => {
            const verses = MUNIRAH_VERSES.filter((v) => v.sectionId === section.id);
            const completedInSection = verses.filter((v) =>
              progress.completedVerses.includes(v.id)
            ).length;

            return (
              <div
                key={section.id}
                className="rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] overflow-hidden"
              >
                {/* رأس المحور */}
                <div className="px-5 py-4 bg-[#EFE9DC]/65 dark:bg-[#2F3E4F]/70 border-b border-[#E5DEC9] dark:border-[#364659] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[#1B4D3E] dark:bg-[#D4B475]/20 text-[#FBF9F4] dark:text-[#D4B475]">
                        المحور {section.id}
                      </span>
                      <span className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
                        الأبيات {section.verseRange[0]}–{section.verseRange[1]}
                      </span>
                    </div>
                    <h4 className="text-base font-bold text-[#1F242D] dark:text-[#F2EFE9] mt-1">
                      {section.title}
                    </h4>
                    <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE] mt-0.5">
                      {section.description}
                    </p>
                  </div>

                  <div className="shrink-0 text-xs font-medium px-3 py-1.5 rounded-md bg-[#FBF9F4] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] text-[#1B4D3E] dark:text-[#D4B475] self-start sm:self-center">
                    أُنجز {completedInSection} من {verses.length}
                  </div>
                </div>

                {/* شبكة بطاقات الأبيات */}
                <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                  {verses.map((verse) => {
                    const isCompleted = progress.completedVerses.includes(verse.id);
                    const quizResult = progress.quizResults[verse.id];
                    const isLastVisited = progress.lastVisitedVerseId === verse.id;

                    return (
                      <button
                        key={verse.id}
                        type="button"
                        onClick={() => onNavigate({ type: 'verse', verseId: verse.id })}
                        className={`text-right rounded-md p-4 border transition-colors flex flex-col justify-between gap-3 ${
                          isLastVisited
                            ? 'bg-[#E6F0EC]/45 dark:bg-[#202B37] border-[#1B4D3E]/55 dark:border-[#D4B475]/60'
                            : 'bg-[#F6F2E9]/80 dark:bg-[#202B37]/65 border-[#E5DEC9] dark:border-[#364659] hover:border-[#1B4D3E]/70 dark:hover:border-[#D4B475]/70'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D3E] dark:text-[#D4B475]">
                              <span>البيت {verse.id}</span>
                              {isLastVisited && (
                                <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#E6F0EC] dark:bg-[#D4B475]/15 text-[#1B4D3E] dark:text-[#D4B475]">
                                  آخر زيارة
                                </span>
                              )}
                            </span>

                            <span
                              className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded ${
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
                          <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE] line-clamp-1">
                            {verse.title}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-[#E5DEC9]/80 dark:border-[#364659]/80 flex items-center justify-between text-xs">
                          <span className="text-[#525B6B] dark:text-[#B4C0CE]">
                            {quizResult?.submitted ? (
                              <span>
                                درجة الاختبار:{' '}
                                <strong className="text-[#1B4D3E] dark:text-[#D4B475]">
                                  {quizResult.score} / {quizResult.total}
                                </strong>
                              </span>
                            ) : (
                              <span>{verse.quiz.length} أسئلة للتثبيت</span>
                            )}
                          </span>

                          <span className="inline-flex items-center gap-1 font-medium text-[#1B4D3E] dark:text-[#D4B475]">
                            <span>دراسة البيت</span>
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
