import React from 'react';
import confetti from 'canvas-confetti';
import { ClipboardCheck, Check, BadgeCheck, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ChecklistDrawer: React.FC = () => {
  const {
    checklistDrawerOpen,
    setChecklistDrawerOpen,
    selectedReviewForChecklist,
    toggleChecklistItem,
    completeReview,
  } = useApp();

  if (!checklistDrawerOpen || !selectedReviewForChecklist) return null;

  const review = selectedReviewForChecklist;
  const items = review.checklist || [];
  const passedCount = items.filter((i) => i.passed).length;
  const totalCount = items.length;
  const percentage = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;

  const handleCompleteAll = () => {
    completeReview(review.id);
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
    setChecklistDrawerOpen(false);
  };

  return (
    <div
      id="checklist-drawer-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-[#121214] rounded-2xl shadow-2xl border border-[#27272A] p-4 sm:p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto custom-scrollbar text-right relative space-y-4">
        {/* Header */}
        <div className="flex justify-between items-start gap-3 pb-3 border-b border-[#27272A]">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-emerald-950/70 border border-emerald-800/60 text-emerald-400 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-4 h-4" />
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white font-['Cairo'] truncate">
                كشف الفحص الفني وقائمة المعاينة
              </h3>
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1 break-words">
              {review.eventTypeNameArabic} - {review.vehicleName} ({review.plateNumber})
            </p>
          </div>
          <button
            type="button"
            onClick={() => setChecklistDrawerOpen(false)}
            className="p-1.5 rounded-lg text-[#71717A] hover:text-white hover:bg-[#18181B] shrink-0 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Gauge */}
        <div className="bg-[#18181B] p-4 rounded-xl border border-[#27272A] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold text-emerald-400">
              نسبة اجتياز بنود الفحص: <span dir="ltr">{percentage}%</span>
            </p>
            <p className="text-[11px] text-[#A1A1AA]">
              تم فحص واعتماد {passedCount} من إجمالي {totalCount} بنود
            </p>
          </div>
          <span dir="ltr" className="text-2xl font-black text-emerald-400 font-mono shrink-0">
            {passedCount}/{totalCount}
          </span>
        </div>

        {/* Checklist items */}
        <div className="space-y-2 max-h-72 overflow-y-auto custom-scrollbar pr-1">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleChecklistItem(review.id, item.id)}
              className={`p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                item.passed
                  ? 'bg-emerald-950/40 border-emerald-800/70 text-emerald-200'
                  : 'bg-[#18181B] border-[#27272A] text-[#E4E4E7] hover:border-[#3F3F46]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                    item.passed
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'border-[#3F3F46] bg-[#27272A]'
                  }`}
                >
                  {item.passed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
                <span className="text-xs font-semibold min-w-0 break-words">
                  {item.label || item.title}
                </span>
              </div>

              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 whitespace-nowrap ${
                  item.passed
                    ? 'bg-emerald-950/80 border-emerald-800/60 text-emerald-300'
                    : 'bg-[#27272A] border-[#3F3F46] text-[#A1A1AA]'
                }`}
              >
                {item.passed ? 'مجتاز بنجاح' : 'لم يُفحص'}
              </span>
            </div>
          ))}
        </div>

        {/* Footer actions */}
        <div className="flex flex-col-reverse sm:flex-row gap-2 pt-3 border-t border-[#27272A]">
          <button
            type="button"
            onClick={() => setChecklistDrawerOpen(false)}
            className="bg-[#18181B] border border-[#27272A] hover:bg-[#202024] text-[#E4E4E7] px-5 py-2.5 rounded-xl font-bold text-xs"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleCompleteAll}
            className="flex-1 bg-emerald-700 hover:bg-emerald-600 text-white py-2.5 rounded-xl font-bold shadow-md transition-all text-xs flex items-center justify-center gap-1.5 border border-emerald-600/30"
          >
            <BadgeCheck className="w-4 h-4 shrink-0" />
            <span>اعتماد واجتياز الفحص بالكامل</span>
          </button>
        </div>
      </div>
    </div>
  );
};
