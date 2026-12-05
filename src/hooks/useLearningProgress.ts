import { useCallback, useEffect, useMemo, useState } from 'react';
import { MUNIRAH_VERSES } from '../data/munirahData';

export type ThemeMode = 'light' | 'dark';

export interface VerseQuizResult {
  answers: Record<string, number>;
  score: number;
  total: number;
  submitted: boolean;
  updatedAt: string;
}

export interface StoredProgress {
  userName: string;
  completedVerses: number[];
  quizResults: Record<number, VerseQuizResult>;
  lastVisitedVerseId: number;
  /** مفاتيح الكلمات المحددة ككلمات صعبة في صفحة المتن (مثل: "1:sadr:2") */
  difficultWords: Record<string, boolean>;
}

const PROGRESS_STORAGE_KEY = 'munirah_learning_progress_v1';
const THEME_STORAGE_KEY = 'munirah_theme';

const DEFAULT_PROGRESS: StoredProgress = {
  userName: '',
  completedVerses: [],
  quizResults: {},
  lastVisitedVerseId: 1,
  difficultWords: {},
};

function loadInitialProgress(): StoredProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      userName: typeof parsed.userName === 'string' ? parsed.userName : '',
      completedVerses: Array.isArray(parsed.completedVerses)
        ? parsed.completedVerses.filter((n): n is number => typeof n === 'number')
        : [],
      quizResults:
        parsed.quizResults && typeof parsed.quizResults === 'object' ? parsed.quizResults : {},
      lastVisitedVerseId:
        typeof parsed.lastVisitedVerseId === 'number' &&
        parsed.lastVisitedVerseId >= 1 &&
        parsed.lastVisitedVerseId <= MUNIRAH_VERSES.length
          ? parsed.lastVisitedVerseId
          : 1,
      difficultWords:
        parsed.difficultWords && typeof parsed.difficultWords === 'object'
          ? Object.fromEntries(
              Object.entries(parsed.difficultWords).filter(
                ([, val]) => val === true
              )
            )
          : {},
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // تجاهل أخطاء الوصول للتخزين المحلي
  }
  return 'light';
}

export function useLearningProgress() {
  const [progress, setProgress] = useState<StoredProgress>(loadInitialProgress);
  const [theme, setTheme] = useState<ThemeMode>(loadInitialTheme);

  // حفظ التقدم تلقائياً في localStorage
  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // في حال امتلاء التخزين المحلي أو تعطيله
    }
  }, [progress]);

  // مزامنة الثيم مع عنصر html و localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // تجاهل
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const setUserName = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setProgress((prev) => ({ ...prev, userName: trimmed }));
  }, []);

  const setLastVisitedVerse = useCallback((verseId: number) => {
    setProgress((prev) => {
      if (prev.lastVisitedVerseId === verseId) return prev;
      return { ...prev, lastVisitedVerseId: verseId };
    });
  }, []);

  const toggleVerseCompleted = useCallback((verseId: number) => {
    setProgress((prev) => {
      const exists = prev.completedVerses.includes(verseId);
      const next = exists
        ? prev.completedVerses.filter((id) => id !== verseId)
        : [...prev.completedVerses, verseId].sort((a, b) => a - b);
      return { ...prev, completedVerses: next };
    });
  }, []);

  const markVerseCompleted = useCallback((verseId: number) => {
    setProgress((prev) => {
      if (prev.completedVerses.includes(verseId)) return prev;
      return {
        ...prev,
        completedVerses: [...prev.completedVerses, verseId].sort((a, b) => a - b),
      };
    });
  }, []);

  const saveQuizResult = useCallback(
    (verseId: number, result: VerseQuizResult, autoCompleteOnPass = true) => {
      setProgress((prev) => {
        const passed = result.submitted && result.total > 0 && result.score / result.total >= 0.6;
        const shouldComplete = autoCompleteOnPass && passed && !prev.completedVerses.includes(verseId);
        return {
          ...prev,
          quizResults: {
            ...prev.quizResults,
            [verseId]: result,
          },
          completedVerses: shouldComplete
            ? [...prev.completedVerses, verseId].sort((a, b) => a - b)
            : prev.completedVerses,
        };
      });
    },
    []
  );

  const resetVerseQuiz = useCallback((verseId: number) => {
    setProgress((prev) => {
      const nextResults = { ...prev.quizResults };
      delete nextResults[verseId];
      return {
        ...prev,
        quizResults: nextResults,
      };
    });
  }, []);

  const toggleDifficultWord = useCallback((wordKey: string) => {
    setProgress((prev) => {
      const next = { ...prev.difficultWords };
      if (next[wordKey]) {
        delete next[wordKey];
      } else {
        next[wordKey] = true;
      }
      return {
        ...prev,
        difficultWords: next,
      };
    });
  }, []);

  const clearDifficultWords = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      difficultWords: {},
    }));
  }, []);

  const resetAllProgress = useCallback((keepName = true) => {
    setProgress((prev) => ({
      ...DEFAULT_PROGRESS,
      userName: keepName ? prev.userName : '',
    }));
  }, []);

  const stats = useMemo(() => {
    const totalVerses = MUNIRAH_VERSES.length;
    const completedCount = progress.completedVerses.length;
    const completionPercent = Math.round((completedCount / totalVerses) * 100);

    const submittedQuizzes = Object.values(progress.quizResults).filter(
      (r) => r.submitted && r.total > 0
    );
    const takenQuizzesCount = submittedQuizzes.length;

    let averageQuizPercent: number | null = null;
    if (takenQuizzesCount > 0) {
      const sumPercent = submittedQuizzes.reduce((acc, r) => acc + (r.score / r.total) * 100, 0);
      averageQuizPercent = Math.round(sumPercent / takenQuizzesCount);
    }

    const difficultWordsCount = Object.keys(progress.difficultWords).length;

    return {
      totalVerses,
      completedCount,
      completionPercent,
      takenQuizzesCount,
      averageQuizPercent,
      difficultWordsCount,
    };
  }, [progress]);

  return {
    progress,
    theme,
    stats,
    toggleTheme,
    setUserName,
    setLastVisitedVerse,
    toggleVerseCompleted,
    markVerseCompleted,
    saveQuizResult,
    resetVerseQuiz,
    toggleDifficultWord,
    clearDifficultWords,
    resetAllProgress,
  };
}
