import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  Circle,
  Home,
  LayoutDashboard,
  Moon,
  ScrollText,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { MUNIRAH_SECTIONS, MUNIRAH_VERSES } from '../data/munirahData';
import { StoredProgress, ThemeMode } from '../hooks/useLearningProgress';

export type ActiveView =
  | { type: 'home' }
  | { type: 'dashboard' }
  | { type: 'full-poem' }
  | { type: 'verse'; verseId: number };

interface SidebarProps {
  activeView: ActiveView;
  progress: StoredProgress;
  completionPercent: number;
  completedCount: number;
  theme: ThemeMode;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (view: ActiveView) => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  progress,
  completionPercent,
  completedCount,
  theme,
  mobileOpen,
  onCloseMobile,
  onNavigate,
  onToggleTheme,
  onOpenSettings,
}) => {
  // جميع المحاور الستة مغلقة افتراضياً (Collapsed by default) ولا تُفتح إلا بنقر المستخدم
  const [expandedSections, setExpandedSections] = useState<Record<number, boolean>>({});

  const toggleSection = (sectionId: number) => {
    setExpandedSections((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  const handleSelectView = (view: ActiveView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FBF9F4] dark:bg-[#283544] border-l border-[#E5DEC9] dark:border-[#364659]">
      {/* رأس القائمة الجانبية */}
      <div className="p-4 border-b border-[#E5DEC9] dark:border-[#364659]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={() => handleSelectView({ type: 'home' })}
            className="flex items-center gap-2.5 text-right group"
            title="العودة إلى الشاشة الرئيسية"
          >
            <img
              src={`${import.meta.env.BASE_URL}munirah-logo.png`}
              alt="شعار المنيرة"
              className="h-10 w-auto object-contain shrink-0 select-none"
            />
            <div>
              <h2 className="font-amiri text-lg font-bold leading-tight text-[#1B4D3E] dark:text-[#F2EFE9] group-hover:text-[#8C6D46] dark:group-hover:text-[#D4B475] transition-colors">
                منظومة المنيرة
              </h2>
              <p className="text-[11px] text-[#525B6B] dark:text-[#B4C0CE]">
                في مهم علم السيرة · 20 بيتاً
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-md text-[#525B6B] dark:text-[#B4C0CE] hover:bg-[#EFE9DC] dark:hover:bg-[#2F3E4F]"
            aria-label="إغلاق القائمة"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* مؤشر التقدم */}
        <div className="bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] rounded-md p-2.5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-[#525B6B] dark:text-[#B4C0CE]">التقدم الإجمالي</span>
            <span className="font-semibold text-[#1B4D3E] dark:text-[#D4B475]">
              {completedCount} / {MUNIRAH_VERSES.length} ({completionPercent}%)
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#E5DEC9] dark:bg-[#364659] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1B4D3E] dark:bg-[#D4B475] transition-all duration-300"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* روابط الصفحات الرئيسية */}
      <div className="px-3 pt-3 pb-2.5 space-y-1 border-b border-[#E5DEC9] dark:border-[#364659]">
        <button
          type="button"
          onClick={() => handleSelectView({ type: 'home' })}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            activeView.type === 'home'
              ? 'bg-[#1B4D3E] text-[#FBF9F4] dark:bg-[#D4B475] dark:text-[#202B37]'
              : 'text-[#1F242D] dark:text-[#F2EFE9] hover:bg-[#E6F0EC] dark:hover:bg-[#2F3E4F]'
          }`}
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>الشاشة الرئيسية</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectView({ type: 'dashboard' })}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            activeView.type === 'dashboard'
              ? 'bg-[#1B4D3E] text-[#FBF9F4] dark:bg-[#D4B475] dark:text-[#202B37]'
              : 'text-[#1F242D] dark:text-[#F2EFE9] hover:bg-[#E6F0EC] dark:hover:bg-[#2F3E4F]'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          <span>لوحة المتابعة والفهرس</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectView({ type: 'full-poem' })}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
            activeView.type === 'full-poem'
              ? 'bg-[#1B4D3E] text-[#FBF9F4] dark:bg-[#D4B475] dark:text-[#202B37]'
              : 'text-[#1F242D] dark:text-[#F2EFE9] hover:bg-[#E6F0EC] dark:hover:bg-[#2F3E4F]'
          }`}
        >
          <ScrollText className="w-4 h-4 shrink-0" />
          <span>متن المنظومة واختبار الحفظ</span>
        </button>
      </div>

      {/* قائمة المحاور الستة (مغلقة افتراضياً) */}
      <nav
        aria-label="فهرس الأبيات والمحاور"
        className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5"
      >
        <p className="px-2 pb-1 text-[11px] font-medium text-[#525B6B] dark:text-[#B4C0CE]">
          المحاور الستة (انقر لفتح الأبيات)
        </p>

        {MUNIRAH_SECTIONS.map((section) => {
          const verses = MUNIRAH_VERSES.filter((v) => v.sectionId === section.id);
          const sectionCompleted = verses.filter((v) =>
            progress.completedVerses.includes(v.id)
          ).length;
          const isExpanded = Boolean(expandedSections[section.id]);

          return (
            <div key={section.id} className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                aria-expanded={isExpanded}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md text-right border transition-colors ${
                  isExpanded
                    ? 'bg-[#E6F0EC]/75 dark:bg-[#202B37] border-[#1B4D3E]/25 dark:border-[#364659]'
                    : 'bg-[#F6F2E9]/70 dark:bg-[#202B37]/45 border-[#E5DEC9]/70 dark:border-[#364659]/70 hover:bg-[#E6F0EC]/50 dark:hover:bg-[#2F3E4F]/70'
                }`}
              >
                <div className="flex items-center gap-1.5 min-w-0">
                  {isExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 text-[#1B4D3E] dark:text-[#D4B475]" />
                  ) : (
                    <ChevronLeft className="w-3.5 h-3.5 shrink-0 text-[#8C6D46] dark:text-[#D4B475]" />
                  )}
                  <span className="text-xs font-semibold text-[#1B4D3E] dark:text-[#F2EFE9] truncate">
                    {section.id}. {section.shortTitle}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-[#525B6B] dark:text-[#B4C0CE] shrink-0">
                  {sectionCompleted}/{verses.length}
                </span>
              </button>

              {isExpanded && (
                <div className="space-y-0.5 pr-1.5 pt-0.5">
                  {verses.map((verse) => {
                    const isCompleted = progress.completedVerses.includes(verse.id);
                    const isActive =
                      activeView.type === 'verse' && activeView.verseId === verse.id;
                    const quizRes = progress.quizResults[verse.id];

                    return (
                      <button
                        key={verse.id}
                        type="button"
                        onClick={() => handleSelectView({ type: 'verse', verseId: verse.id })}
                        className={`w-full flex items-start gap-2 px-2.5 py-2 rounded-md text-right transition-colors ${
                          isActive
                            ? 'bg-[#E6F0EC] dark:bg-[#2F3E4F] border border-[#1B4D3E]/35 dark:border-[#D4B475]/45 text-[#1B4D3E] dark:text-[#F2EFE9]'
                            : 'border border-transparent text-[#1F242D] dark:text-[#F2EFE9]/90 hover:bg-[#EFE9DC]/65 dark:hover:bg-[#2F3E4F]/55'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {isCompleted ? (
                            <CheckCircle2 className="w-4 h-4 text-[#1B4D3E] dark:text-emerald-400" />
                          ) : (
                            <Circle
                              className={`w-4 h-4 ${
                                isActive
                                  ? 'text-[#1B4D3E] dark:text-[#D4B475]'
                                  : 'text-[#525B6B]/45 dark:text-[#B4C0CE]/45'
                              }`}
                            />
                          )}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className="text-xs font-medium truncate">
                              البيت {verse.id}
                            </span>
                            {quizRes?.submitted && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] text-[#525B6B] dark:text-[#B4C0CE]">
                                {quizRes.score}/{quizRes.total}
                              </span>
                            )}
                          </div>
                          <p className="font-amiri text-[13px] text-[#525B6B] dark:text-[#B4C0CE] truncate mt-0.5">
                            {verse.sadr}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* تذييل القائمة الجانبية */}
      <div className="p-3 border-t border-[#E5DEC9] dark:border-[#364659] flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onOpenSettings();
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
        >
          <Settings className="w-3.5 h-3.5" />
          <span>الإعدادات</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
          aria-label="تبديل المظهر"
          title={theme === 'light' ? 'التبديل إلى الوضع الليلي' : 'التبديل إلى الوضع النهاري'}
        >
          {theme === 'light' ? (
            <Moon className="w-3.5 h-3.5 text-[#1B4D3E]" />
          ) : (
            <Sun className="w-3.5 h-3.5 text-[#D4B475]" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* القائمة الثابتة على الحاسوب */}
      <aside className="hidden lg:block w-80 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* القائمة المنسدلة (Drawer) على الجوال */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#202B37]/65 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-80 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
