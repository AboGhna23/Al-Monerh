import React from 'react';
import { Menu, Moon, Sun, User } from 'lucide-react';
import { getSectionById, getVerseById } from '../data/munirahData';
import { ThemeMode } from '../hooks/useLearningProgress';
import { ActiveView } from './Sidebar';

interface TopBarProps {
  activeView: ActiveView;
  userName: string;
  theme: ThemeMode;
  onOpenMobileMenu: () => void;
  onGoHome: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  userName,
  theme,
  onOpenMobileMenu,
  onGoHome,
  onToggleTheme,
  onOpenSettings,
}) => {
  let heading = 'الرئيسية';
  let subheading = 'منظومة المنيرة في مهم علم السيرة';

  if (activeView.type === 'dashboard') {
    heading = 'لوحة المتابعة وفهرس الأبيات';
    subheading = '6 محاور · 20 بيتاً';
  } else if (activeView.type === 'full-poem') {
    heading = 'متن المنظومة واختبار الحفظ';
    subheading = 'العشرون بيتاً بالتشكيل للمراجعة والتسميع';
  } else if (activeView.type === 'verse') {
    const verse = getVerseById(activeView.verseId);
    const section = verse ? getSectionById(verse.sectionId) : undefined;
    heading = verse ? `البيت ${verse.id}: ${verse.title}` : 'درس البيت';
    subheading = section ? `المحور ${section.id}: ${section.title}` : '';
  }

  return (
    <header className="sticky top-0 z-30 bg-[#FBF9F4]/95 dark:bg-[#283544]/95 backdrop-blur-sm border-b border-[#E5DEC9] dark:border-[#364659]">
      <div className="max-w-4xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {/* زر القائمة الجانبية على الجوال */}
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] shrink-0"
            aria-label="فتح فهرس الأبيات"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* شعار المنيرة — زر العودة الفورية إلى الشاشة الرئيسية */}
          <button
            type="button"
            onClick={onGoHome}
            className="flex items-center gap-2 py-1 px-1.5 rounded-md hover:bg-[#EFE9DC]/70 dark:hover:bg-[#202B37]/70 transition-colors shrink-0"
            title="العودة إلى الشاشة الرئيسية"
            aria-label="العودة إلى الشاشة الرئيسية"
          >
            <img
              src={`${import.meta.env.BASE_URL}munirah-logo.png`}
              alt="المنيرة"
              className="h-9 sm:h-10 w-auto object-contain select-none"
            />
          </button>

          {/* فاصل وعنوان الصفحة الحالية */}
          <div className="hidden sm:block h-7 w-px bg-[#E5DEC9] dark:bg-[#364659] shrink-0" />
          <div className="min-w-0">
            <h1 className="text-xs sm:text-sm font-semibold text-[#1B4D3E] dark:text-[#F2EFE9] truncate">
              {heading}
            </h1>
            {subheading && (
              <p className="text-[11px] text-[#525B6B] dark:text-[#B4C0CE] truncate">
                {subheading}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
            title="إعدادات المتعلّم"
          >
            <User className="w-3.5 h-3.5 text-[#8C6D46] dark:text-[#D4B475]" />
            <span className="max-w-[76px] sm:max-w-[130px] truncate">{userName}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
            aria-label="تبديل وضع العرض"
            title={theme === 'light' ? 'التبديل إلى الوضع الليلي' : 'التبديل إلى الوضع النهاري'}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-[#1B4D3E]" />
            ) : (
              <Sun className="w-4 h-4 text-[#D4B475]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
