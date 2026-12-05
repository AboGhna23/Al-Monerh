import React, { useState } from 'react';
import { AlertTriangle, Check, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { ThemeMode } from '../hooks/useLearningProgress';

interface SettingsModalProps {
  isOpen: boolean;
  userName: string;
  theme: ThemeMode;
  onClose: () => void;
  onSaveName: (name: string) => void;
  onToggleTheme: () => void;
  onResetProgress: (keepName: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  userName,
  theme,
  onClose,
  onSaveName,
  onToggleTheme,
  onResetProgress,
}) => {
  const [editedName, setEditedName] = useState(userName);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmMode, setConfirmMode] = useState<'none' | 'progress' | 'all'>('none');

  if (!isOpen) return null;

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = editedName.trim();
    if (cleaned.length < 2) return;
    onSaveName(cleaned);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#202B37]/65 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <div className="w-full max-w-md rounded-lg bg-[#FBF9F4] dark:bg-[#283544] border border-[#E5DEC9] dark:border-[#364659] shadow-lg overflow-hidden">
        {/* العنوان */}
        <div className="px-5 py-4 border-b border-[#E5DEC9] dark:border-[#364659] flex items-center justify-between">
          <h2
            id="settings-title"
            className="text-base font-semibold text-[#1B4D3E] dark:text-[#F2EFE9]"
          >
            إعدادات المتعلّم والتقدم المحلي
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[#525B6B] dark:text-[#B4C0CE] hover:bg-[#EFE9DC] dark:hover:bg-[#2F3E4F]"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          {/* تعديل الاسم */}
          <form onSubmit={handleSaveName} className="space-y-2.5">
            <label
              htmlFor="edit-learner-name"
              className="block text-sm font-medium text-[#1F242D] dark:text-[#F2EFE9]"
            >
              تعديل اسم المتعلّم
            </label>
            <div className="flex gap-2">
              <input
                id="edit-learner-name"
                type="text"
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                maxLength={50}
                className="flex-1 px-3 py-2 rounded-md text-sm border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] focus:outline-none focus:border-[#1B4D3E] dark:focus:border-[#D4B475]"
              />
              <button
                type="submit"
                disabled={editedName.trim().length < 2}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-medium bg-[#1B4D3E] hover:bg-[#143B2F] dark:bg-[#D4B475] dark:hover:bg-[#C5A260] text-[#FBF9F4] dark:text-[#202B37] disabled:opacity-50 transition-colors"
              >
                {savedNotice ? <Check className="w-3.5 h-3.5" /> : null}
                <span>{savedNotice ? 'تم الحفظ' : 'حفظ'}</span>
              </button>
            </div>
          </form>

          {/* وضع العرض */}
          <div className="pt-4 border-t border-[#E5DEC9] dark:border-[#364659] flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#1F242D] dark:text-[#F2EFE9]">وضع العرض</p>
              <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE]">
                {theme === 'light'
                  ? 'الوضع النهاري (سكري وأخضر تراثي)'
                  : 'الوضع الليلي (كحلي رمادي هادئ)'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-[#1B4D3E] dark:hover:border-[#D4B475] transition-colors"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#1B4D3E]" />
                  <span>التحويل لليلي</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#D4B475]" />
                  <span>التحويل للنهاري</span>
                </>
              )}
            </button>
          </div>

          {/* تصفير التقدم */}
          <div className="pt-4 border-t border-[#E5DEC9] dark:border-[#364659] space-y-3">
            <div>
              <p className="text-sm font-medium text-[#1F242D] dark:text-[#F2EFE9]">
                إدارة البيانات المحفوظة محلياً
              </p>
              <p className="text-xs text-[#525B6B] dark:text-[#B4C0CE] mt-0.5">
                جميع البيانات محفوظة في هذا المتصفح فقط ويمكنك تصفيرها في أي وقت.
              </p>
            </div>

            {confirmMode === 'none' ? (
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmMode('progress')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#F6F2E9] dark:bg-[#202B37] text-[#1F242D] dark:text-[#F2EFE9] hover:border-red-700/50 dark:hover:border-red-400/50 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>تصفير التقدم والاختبارات</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmMode('all')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium border border-red-800/30 dark:border-red-400/30 bg-red-900/5 dark:bg-red-950/30 text-red-800 dark:text-red-300 hover:bg-red-900/10 dark:hover:bg-red-950/50 transition-colors"
                >
                  <span>مسح الكل والخروج</span>
                </button>
              </div>
            ) : (
              <div className="rounded-md p-3.5 border border-red-800/30 dark:border-red-400/30 bg-red-900/5 dark:bg-red-950/30 space-y-3">
                <div className="flex items-start gap-2 text-xs text-red-900 dark:text-red-200">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <p>
                    {confirmMode === 'progress'
                      ? 'سيتم مسح جميع الأبيات المكتملة ونتائج الاختبارات والكلمات المحددة مع الإبقاء على اسمك. هل تريد المتابعة؟'
                      : 'سيتم مسح الاسم والتقدم ونتائج الاختبارات والعودة لشاشة الترحيب. هل تريد المتابعة؟'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress(confirmMode === 'progress');
                      setConfirmMode('none');
                      onClose();
                    }}
                    className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-red-800 hover:bg-red-900 text-[#FBF9F4] transition-colors"
                  >
                    تأكيد المسح
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmMode('none')}
                    className="px-3.5 py-1.5 rounded-md text-xs font-medium border border-[#E5DEC9] dark:border-[#364659] bg-[#FBF9F4] dark:bg-[#283544] text-[#1F242D] dark:text-[#F2EFE9]"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
