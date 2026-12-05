import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import { VerseLesson } from '../data/munirahData';
import { VerseQuizResult } from '../hooks/useLearningProgress';

interface VerseQuizProps {
  verse: VerseLesson;
  savedResult?: VerseQuizResult;
  onSaveResult: (verseId: number, result: VerseQuizResult) => void;
  onResetQuiz: (verseId: number) => void;
}

export const VerseQuiz: React.FC<VerseQuizProps> = ({
  verse,
  savedResult,
  onSaveResult,
  onResetQuiz,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>(savedResult?.answers ?? {});

  // مزامنة الإجابات عند الانتقال إلى بيت آخر أو إعادة تعيين الاختبار
  useEffect(() => {
    setAnswers(savedResult?.answers ?? {});
  }, [verse.id, savedResult]);

  const totalQuestions = verse.quiz.length;
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === totalQuestions;

  const correctCount = verse.quiz.reduce((acc, q) => {
    return answers[q.id] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = percentage >= 60;

  const handleSelectOption = (questionId: string, optionIndex: number) => {
    // منع تعديل الإجابة بعد اختيارها لضمان مصداقية التصحيح الفوري، مع إتاحة إعادة الاختبار
    if (answers[questionId] !== undefined) return;

    const nextAnswers = {
      ...answers,
      [questionId]: optionIndex,
    };
    setAnswers(nextAnswers);

    const nextAnsweredCount = Object.keys(nextAnswers).length;
    const nextScore = verse.quiz.reduce(
      (acc, q) => (nextAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
      0
    );

    const isComplete = nextAnsweredCount === totalQuestions;
    onSaveResult(verse.id, {
      answers: nextAnswers,
      score: nextScore,
      total: totalQuestions,
      submitted: isComplete,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleReset = () => {
    setAnswers({});
    onResetQuiz(verse.id);
  };

  return (
    <section
      id="verse-quiz"
      className="rounded-lg bg-[#FBF9F4] dark:bg-[#13223A] border border-[#E5DEC9] dark:border-[#223656] overflow-hidden"
    >
      {/* رأس قسم الاختبار */}
      <div className="px-5 py-4 bg-[#EFE9DC]/65 dark:bg-[#1A2D4B]/60 border-b border-[#E5DEC9] dark:border-[#223656] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <HelpCircle className="w-5 h-5 text-[#1B365D] dark:text-[#D4B475]" />
          <div>
            <h3 className="text-base font-bold text-[#1B365D] dark:text-[#F2EFE9]">
              اختبار تثبيت الفهم — البيت {verse.id}
            </h3>
            <p className="text-xs text-[#525B6B] dark:text-[#A6B5C9]">
              {totalQuestions} أسئلة متنوعة (اختيار من متعدد وصح أم خطأ) بتصحيح فوري
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-xs font-semibold px-2.5 py-1 rounded bg-[#FBF9F4] dark:bg-[#0C1628] border border-[#E5DEC9] dark:border-[#223656] text-[#1B365D] dark:text-[#D4B475]">
            {answeredCount} / {totalQuestions}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#223656] bg-[#FBF9F4] dark:bg-[#0C1628] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#8C6D46] dark:hover:border-[#D4B475] transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة الاختبار</span>
            </button>
          )}
        </div>
      </div>

      {/* قائمة الأسئلة */}
      <div className="p-5 space-y-5">
        {verse.quiz.map((q, qIdx) => {
          const selectedIdx = answers[q.id];
          const isAnswered = selectedIdx !== undefined;
          const isCorrect = isAnswered && selectedIdx === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-md p-4 bg-[#F6F2E9]/80 dark:bg-[#0C1628]/55 border border-[#E5DEC9] dark:border-[#223656] space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm sm:text-[15px] font-semibold text-[#1F242D] dark:text-[#F2EFE9] leading-relaxed">
                  <span className="text-[#8C6D46] dark:text-[#D4B475] ml-1.5">
                    {qIdx + 1}.
                  </span>
                  {q.question}
                </p>
                <span className="shrink-0 text-[11px] px-2 py-0.5 rounded bg-[#EFE9DC] dark:bg-[#1A2D4B] text-[#525B6B] dark:text-[#A6B5C9]">
                  {q.type === 'boolean' ? 'صح أم خطأ' : 'اختيار من متعدد'}
                </span>
              </div>

              {/* الخيارات */}
              <div
                className={`grid gap-2 ${
                  q.type === 'boolean' ? 'grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selectedIdx === optIdx;
                  const isThisCorrect = optIdx === q.correctIndex;

                  let btnClasses =
                    'bg-[#FBF9F4] dark:bg-[#13223A] border-[#E5DEC9] dark:border-[#223656] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B365D] dark:hover:border-[#D4B475]';

                  if (isAnswered) {
                    if (isThisCorrect) {
                      btnClasses =
                        'bg-emerald-900/10 dark:bg-emerald-500/15 border-emerald-700/60 dark:border-emerald-400/60 text-emerald-950 dark:text-emerald-200 font-medium';
                    } else if (isThisSelected && !isThisCorrect) {
                      btnClasses =
                        'bg-red-900/10 dark:bg-red-500/15 border-red-700/60 dark:border-red-400/60 text-red-950 dark:text-red-200';
                    } else {
                      btnClasses =
                        'bg-[#FBF9F4]/60 dark:bg-[#13223A]/50 border-[#E5DEC9]/70 dark:border-[#223656]/70 text-[#525B6B] dark:text-[#A6B5C9]/70 opacity-75';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(q.id, optIdx)}
                      className={`w-full text-right px-3.5 py-2.5 rounded-md border text-sm transition-colors flex items-center justify-between gap-2.5 ${btnClasses} ${
                        isAnswered ? 'cursor-default' : 'cursor-pointer'
                      }`}
                    >
                      <span className="leading-relaxed">{opt}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      )}
                      {isAnswered && isThisSelected && !isThisCorrect && (
                        <XCircle className="w-4 h-4 shrink-0 text-red-700 dark:text-red-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* التعليل الفوري */}
              {isAnswered && (
                <div
                  className={`rounded-md px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed border ${
                    isCorrect
                      ? 'bg-emerald-900/5 dark:bg-emerald-500/10 border-emerald-700/30 dark:border-emerald-400/30 text-emerald-950 dark:text-emerald-100'
                      : 'bg-amber-900/5 dark:bg-amber-500/10 border-amber-700/30 dark:border-amber-400/30 text-[#1F242D] dark:text-[#F2EFE9]'
                  }`}
                >
                  <span className="font-bold ml-1.5">
                    {isCorrect ? 'إجابة صحيحة:' : 'تنبيه وتصويب:'}
                  </span>
                  <span>{q.explanation}</span>
                </div>
              )}
            </div>
          );
        })}

        {/* بطاقة النتيجة النهائية عند استكمال جميع الأسئلة */}
        {allAnswered && (
          <div className="rounded-md p-4 sm:p-5 bg-[#EFE9DC]/80 dark:bg-[#1A2D4B]/80 border border-[#8C6D46]/40 dark:border-[#D4B475]/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-md bg-[#1B365D] dark:bg-[#D4B475] text-[#FBF9F4] dark:text-[#0C1628] shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-[#1B365D] dark:text-[#F2EFE9]">
                  نتيجة الاختبار: {correctCount} من {totalQuestions} ({percentage}%)
                </h4>
                <p className="text-xs sm:text-sm text-[#525B6B] dark:text-[#A6B5C9] mt-0.5">
                  {passed
                    ? 'أحسنت؛ تم اجتياز اختبار هذا البيت وحفظ نتيجتك وتحديد البيت كمكتمل تلقائياً.'
                    : 'حُفظت نتيجتك؛ يُنصح بمراجعة الشرح أعلاه ثم إعادة الاختبار لتثبيت المعلومة.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-[#1B365D] hover:bg-[#152B4A] dark:bg-[#D4B475] dark:hover:bg-[#C5A260] text-[#FBF9F4] dark:text-[#0C1628] shrink-0 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة الاختبار</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
