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
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  userName,
  theme,
  onOpenMobileMenu,
  onToggleTheme,
  onOpenSettings,
}) => {
  let heading = 'لوحة المتابعة وفهرس الأبيات';
  let subheading = 'منظومة المنيرة في مهم علم السيرة';

  if (activeView.type === 'full-poem') {
    heading = 'متن المنظومة كاملاً';
    subheading = 'العشرون بيتاً بالتشكيل للمراجعة والحفظ';
  } else if (activeView.type === 'verse') {
    const verse = getVerseById(activeView.verseId);
    const section = verse ? getSectionById(verse.sectionId) : undefined;
    heading = verse ? `البيت ${verse.id}: ${verse.title}` : 'درس البيت';
    subheading = section ? `المحور ${section.id}: ${section.title}` : '';
  }

  return (
    <header className="sticky top-0 z-30 bg-[#F6F2E9]/95 dark:bg-[#0C1628]/95 backdrop-blur-sm border-b border-[#E5DEC9] dark:border-[#223656]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-md border border-[#E5DEC9] dark:border-[#223656] bg-[#FBF9F4] dark:bg-[#13223A] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#8C6D46] dark:hover:border-[#D4B475]"
            aria-label="فتح فهرس الأبيات"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-semibold text-[#1B365D] dark:text-[#F2EFE9] truncate">
              {heading}
            </h1>
            {subheading && (
              <p className="text-xs text-[#525B6B] dark:text-[#A6B5C9] truncate">
                {subheading}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#223656] bg-[#FBF9F4] dark:bg-[#13223A] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#8C6D46] dark:hover:border-[#D4B475] transition-colors"
            title="إعدادات المتعلم"
          >
            <User className="w-3.5 h-3.5 text-[#8C6D46] dark:text-[#D4B475]" />
            <span className="max-w-[90px] sm:max-w-[140px] truncate">{userName}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-md border border-[#E5DEC9] dark:border-[#223656] bg-[#FBF9F4] dark:bg-[#13223A] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#8C6D46] dark:hover:border-[#D4B475] transition-colors"
            aria-label="تبديل وضع العرض"
            title={theme === 'light' ? 'الوضع الليلي (كحلي)' : 'الوضع النهاري (سكري)'}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-[#1B365D]" />
            ) : (
              <Sun className="w-4 h-4 text-[#D4B475]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
