import React, { useCallback, useEffect, useState } from 'react';
import { MUNIRAH_VERSES, getVerseById } from './data/munirahData';
import { useLearningProgress } from './hooks/useLearningProgress';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ActiveView, Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { HomeView } from './components/HomeView';
import { DashboardView } from './components/DashboardView';
import { FullPoemView } from './components/FullPoemView';
import { VerseLessonView } from './components/VerseLessonView';
import { SettingsModal } from './components/SettingsModal';

export const App: React.FC = () => {
  const {
    progress,
    theme,
    stats,
    toggleTheme,
    setUserName,
    setLastVisitedVerse,
    toggleVerseCompleted,
    saveQuizResult,
    resetVerseQuiz,
    toggleDifficultWord,
    clearDifficultWords,
    resetAllProgress,
  } = useLearningProgress();

  // الشاشة الرئيسية المستقلة هي نقطة البداية الافتراضية بعد تسجيل الاسم
  const [activeView, setActiveView] = useState<ActiveView>({ type: 'home' });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleNavigate = useCallback(
    (nextView: ActiveView) => {
      setActiveView(nextView);
      if (nextView.type === 'verse') {
        setLastVisitedVerse(nextView.verseId);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [setLastVisitedVerse]
  );

  // إغلاق قائمة الجوال عند تغيير العرض إلى شاشة كبيرة
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // في أول زيارة (لا يوجد اسم محفوظ) تظهر شاشة الدخول البسيطة
  if (!progress.userName) {
    return (
      <WelcomeScreen
        theme={theme}
        onToggleTheme={toggleTheme}
        onSubmitName={(name) => {
          setUserName(name);
          setActiveView({ type: 'home' });
        }}
      />
    );
  }

  const currentVerse =
    activeView.type === 'verse'
      ? getVerseById(activeView.verseId) ?? MUNIRAH_VERSES[0]
      : undefined;

  return (
    <div className="min-h-screen flex bg-islamic-pattern text-[#1F242D] dark:text-[#F2EFE9] transition-colors">
      {/* القائمة الجانبية على اليمين (ثابتة في الحاسوب، منسدلة في الجوال) */}
      <Sidebar
        activeView={activeView}
        progress={progress}
        completionPercent={stats.completionPercent}
        completedCount={stats.completedCount}
        theme={theme}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onNavigate={handleNavigate}
        onToggleTheme={toggleTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* مساحة المحتوى الرئيسية */}
      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          activeView={activeView}
          userName={progress.userName}
          theme={theme}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onGoHome={() => handleNavigate({ type: 'home' })}
          onToggleTheme={toggleTheme}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {activeView.type === 'home' && (
            <HomeView progress={progress} stats={stats} onNavigate={handleNavigate} />
          )}

          {activeView.type === 'dashboard' && (
            <DashboardView
              progress={progress}
              stats={stats}
              onNavigate={handleNavigate}
            />
          )}

          {activeView.type === 'full-poem' && (
            <FullPoemView
              progress={progress}
              onNavigate={handleNavigate}
              onToggleDifficultWord={toggleDifficultWord}
              onClearDifficultWords={clearDifficultWords}
            />
          )}

          {activeView.type === 'verse' && currentVerse && (
            <VerseLessonView
              verse={currentVerse}
              isCompleted={progress.completedVerses.includes(currentVerse.id)}
              quizResult={progress.quizResults[currentVerse.id]}
              onToggleCompleted={toggleVerseCompleted}
              onSaveQuizResult={saveQuizResult}
              onResetQuiz={resetVerseQuiz}
              onGoToVerse={(verseId) => handleNavigate({ type: 'verse', verseId })}
            />
          )}
        </main>

        <footer className="border-t border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4]/80 dark:bg-[#283544]/80 backdrop-blur-[1px] py-4 px-4 sm:px-6 text-center text-xs text-[#525B6B] dark:text-[#B4C0CE]">
          منظومة «المنيرة في مهم علم السيرة» للشيخ د. صالح بن عبد الله العصيمي — جميع التقدم يُحفظ
          محلياً على متصفحك.
        </footer>
      </div>

      {/* نافذة الإعدادات */}
      <SettingsModal
        key={`${settingsOpen}-${progress.userName}`}
        isOpen={settingsOpen}
        userName={progress.userName}
        theme={theme}
        onClose={() => setSettingsOpen(false)}
        onSaveName={setUserName}
        onToggleTheme={toggleTheme}
        onResetProgress={(keepName) => {
          resetAllProgress(keepName);
          setActiveView({ type: 'home' });
        }}
      />
    </div>
  );
};

export default App;
