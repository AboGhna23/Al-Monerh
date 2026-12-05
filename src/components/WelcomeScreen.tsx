import React, { useState } from 'react';
import { ArrowLeft, BookOpen, Moon, Sun, CheckCircle2, FileText, Award } from 'lucide-react';
import { ThemeMode } from '../hooks/useLearningProgress';

interface WelcomeScreenProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSubmitName: (name: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  theme,
  onToggleTheme,
  onSubmitName,
}) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setError('يرجى كتابة اسمك للبدء (حرفان على الأقل).');
      return;
    }
    setError('');
    onSubmitName(cleaned);
  };

  return (
    <div className="min-h-screen flex flex-col bg-islamic-pattern text-[#1F242D] dark:text-[#F2EFE9] transition-colors">
      {/* شريط علوي مبسط */}
      <header className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-sm font-medium text-[#525B6B] dark:text-[#B4C0CE]">
          <BookOpen className="w-4 h-4 text-[#1B4D3E] dark:text-[#D4B475]" />
          <span>منصة دراسة وحفظ المتون العلمية</span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
          aria-label="تبديل وضع العرض"
        >
          {theme === 'light' ? (
            <>
              <Moon className="w-3.5 h-3.5 text-[#1B4D3E]" />
              <span>الوضع الليلي</span>
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5 text-[#D4B475]" />
              <span>الوضع النهاري</span>
            </>
          )}
        </button>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-8">
        <div className="w-full max-w-xl">
          <div className="bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] rounded-lg p-6 sm:p-10 shadow-sm">
            {/* الشعار والبسملة والعنوان */}
            <div className="text-center border-b border-[#E5DEC9] dark:border-[#364659] pb-6 mb-6">
              <div className="flex justify-center mb-3">
                <img
                  src={`${import.meta.env.BASE_URL}munirah-logo.png`}
                  alt="شعار المنيرة"
                  className="h-20 sm:h-24 w-auto object-contain select-none"
                />
              </div>
              <p className="font-amiri text-base text-[#8C6D46] dark:text-[#D4B475] mb-2">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <h1 className="font-amiri text-2xl sm:text-3xl font-bold text-[#1B4D3E] dark:text-[#F2EFE9] leading-snug mb-1.5">
                المُنِيرَةُ فِي مُهِمِّ عِلْمِ السِّيرَة
              </h1>
              <p className="text-sm sm:text-base text-[#525B6B] dark:text-[#B4C0CE]">
                نظم الشيخ د. صالح بن عبد الله بن حمد العصيمي
              </p>
            </div>

            {/* تعريف موجز بالمنظومة */}
            <div className="mb-7 space-y-4">
              <p className="text-sm sm:text-[15px] leading-relaxed text-[#1F242D] dark:text-[#F2EFE9]/90 text-center">
                مسار تعليمي منظم لدراسة وحفظ منظومة «المنيرة» في مهمات سيرة النبي ﷺ، يجمع بين المتن
                المشكول، والدرس المرئي، والشرح الملخص، والحواشي، واختبارات التثبيت.
              </p>

              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <div className="rounded-md bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] px-3 py-2.5 text-center">
                  <div className="flex justify-center mb-1">
                    <BookOpen className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
                  </div>
                  <div className="text-base font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">20</div>
                  <div className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">بيتاً مشكولاً</div>
                </div>

                <div className="rounded-md bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] px-3 py-2.5 text-center">
                  <div className="flex justify-center mb-1">
                    <FileText className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
                  </div>
                  <div className="text-base font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">4</div>
                  <div className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">ملفات وشروح PDF</div>
                </div>

                <div className="rounded-md bg-[#F6F2E9] dark:bg-[#202B37] border border-[#E5DEC9] dark:border-[#364659] px-3 py-2.5 text-center">
                  <div className="flex justify-center mb-1">
                    <Award className="w-4 h-4 text-[#8C6D46] dark:text-[#D4B475]" />
                  </div>
                  <div className="text-base font-bold text-[#1B4D3E] dark:text-[#F2EFE9]">20</div>
                  <div className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">اختباراً تفاعلياً</div>
                </div>
              </div>
            </div>

            {/* نموذج كتابة الاسم */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="learner-name"
                  className="block text-sm font-medium text-[#1F242D] dark:text-[#F2EFE9] mb-1.5"
                >
                  اسم المتعلّم
                </label>
                <input
                  id="learner-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="أدخل اسمك هنا للبدء..."
                  autoFocus
                  maxLength={50}
                  className="w-full px-4 py-2.5 rounded-md border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] placeholder:text-[#525B6B]/70 dark:placeholder:text-[#B4C0CE]/60 focus:outline-none focus:border-[#1B4D3E] dark:focus:border-[#D4B475] transition-colors"
                />
                {error && (
                  <p className="mt-1.5 text-xs text-red-700 dark:text-red-400">{error}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md font-medium text-sm bg-[#1B4D3E] hover:bg-[#143B2F] dark:bg-[#D4B475] dark:hover:bg-[#C5A260] text-[#FBF9F4] dark:text-[#202B37] transition-colors"
              >
                <span>الدخول إلى المنصة</span>
                <ArrowLeft className="w-4 h-4" />
              </button>
            </form>

            {/* ملاحظة الحفظ المحلي */}
            <div className="mt-6 pt-4 border-t border-[#E5DEC9] dark:border-[#364659] flex items-start gap-2 text-xs text-[#525B6B] dark:text-[#B4C0CE]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#8C6D46] dark:text-[#D4B475]" />
              <p className="leading-relaxed">
                لا يلزم إنشاء حساب أو كلمة مرور؛ يُحفظ اسمك وتقدمك ونتائج اختباراتك والكلمات
                المحددة تلقائياً على متصفح هذا الجهاز فقط.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
