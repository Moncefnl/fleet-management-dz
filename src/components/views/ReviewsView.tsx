import React, { useState, useMemo } from 'react';
import {
  CalendarPlus,
  Search,
  X,
  CalendarCheck,
  ClipboardCheck,
  ListChecks,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReviewEvent, ReviewStatus } from '../../types';

export const ReviewsView: React.FC = () => {
  const {
    reviews,
    setReviewModalOpen,
    setPresetVehicleForReview,
    completeReview,
    deleteReview,
    setSelectedReviewForChecklist,
    setChecklistDrawerOpen,
    viewVehicleDetail,
    searchQuery,
    setSearchQuery,
  } = useApp();

  const [filterStatus, setFilterStatus] = useState<string>('all');

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => {
      if (filterStatus !== 'all' && r.status !== filterStatus) return false;

      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        r.vehicleName.toLowerCase().includes(q) ||
        r.plateNumber.toLowerCase().includes(q) ||
        r.responsiblePerson.toLowerCase().includes(q) ||
        r.eventTypeNameArabic.toLowerCase().includes(q) ||
        (r.inspector && r.inspector.toLowerCase().includes(q))
      );
    });
  }, [reviews, filterStatus, searchQuery]);

  const handleOpenChecklist = (review: ReviewEvent) => {
    setSelectedReviewForChecklist(review);
    setChecklistDrawerOpen(true);
  };

  const getStatusBadge = (status: ReviewStatus) => {
    switch (status) {
      case 'completed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-950/70 text-emerald-300 border border-emerald-800/50 shrink-0 whitespace-nowrap">
            مكتملة ومجتازة
          </span>
        );
      case 'upcoming':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-950/70 text-blue-300 border border-blue-800/50 shrink-0 whitespace-nowrap">
            موعد قادم
          </span>
        );
      case 'overdue':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-950/70 text-rose-300 border border-rose-800/50 shrink-0 whitespace-nowrap">
            متأخرة عن الموعد
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-6 animate-in fade-in duration-200 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-['Cairo']">
            سجل المراجعات والفحص الدوري ({filteredReviews.length})
          </h2>
          <p className="text-xs md:text-sm text-[#A1A1AA] mt-1 leading-relaxed">
            جدولة وتوثيق الفحص الفني الدوري للأسطول، تقييم قائمة التحقق، وتجديد الصلاحيات
          </p>
        </div>

        <button
          type="button"
          id="add-review-main-btn"
          onClick={() => {
            setPresetVehicleForReview(null);
            setReviewModalOpen(true);
          }}
          className="w-full sm:w-auto flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold shadow-md transition-all active:scale-95 border border-emerald-600/30 shrink-0 whitespace-nowrap"
        >
          <CalendarPlus className="w-4 h-4 shrink-0" />
          <span>جدولة موعد مراجعة جديد</span>
        </button>
      </div>

      {/* Filter Tabs & Search */}
      <div className="bg-[#121214] rounded-2xl shadow-xs p-3.5 sm:p-4 border border-[#27272A] flex flex-col md:flex-row gap-3.5 sm:gap-4 justify-between items-stretch md:items-center overflow-hidden">
        <div className="flex flex-wrap gap-1.5 sm:gap-2 min-w-0">
          {[
            { id: 'all', label: 'جميع المراجعات' },
            { id: 'upcoming', label: 'المواعيد القادمة' },
            { id: 'overdue', label: 'المتأخرة' },
            { id: 'completed', label: 'المكتملة والناجحة' },
          ].map((pill) => (
            <button
              type="button"
              key={pill.id}
              onClick={() => setFilterStatus(pill.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap max-w-full truncate ${
                filterStatus === pill.id
                  ? 'bg-emerald-700 text-white shadow-xs border border-emerald-600/50'
                  : 'bg-[#18181B] text-[#A1A1AA] border border-[#27272A] hover:bg-[#202024] hover:text-white'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 bg-[#18181B] border border-[#27272A] rounded-xl px-3 py-2 w-full md:w-72 min-w-0 focus-within:ring-2 focus-within:ring-emerald-500/50 shrink-0">
          <Search className="w-4 h-4 text-[#71717A] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث بالمركبة، الفاحص، أو السائق..."
            className="w-full min-w-0 bg-transparent text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[#71717A] hover:text-white p-0.5 shrink-0"
              aria-label="مسح البحث"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Reviews Cards / Timeline Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
        {filteredReviews.length === 0 ? (
          <div className="col-span-full bg-[#121214] p-10 sm:p-12 rounded-2xl text-center border border-[#27272A] text-[#71717A] flex flex-col items-center gap-2">
            <CalendarCheck className="w-10 h-10 text-[#71717A]" />
            <span>لا توجد مواعيد مراجعات مطابقة لمعايير البحث.</span>
          </div>
        ) : (
          filteredReviews.map((review) => {
            const checklistPassed = review.checklist?.filter((item) => item.passed).length || 0;
            const checklistTotal = review.checklist?.length || 0;
            const isCompleted = review.status === 'completed';

            return (
              <div
                key={review.id}
                className="bg-[#121214] rounded-2xl p-4 sm:p-5 shadow-xs border border-[#27272A] flex flex-col justify-between hover:border-gray-700 transition-all relative overflow-hidden group min-w-0"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-emerald-300 flex items-center justify-center shrink-0">
                        <ClipboardCheck className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-sm text-white font-['Cairo'] truncate">
                          {review.eventTypeNameArabic}
                        </h3>
                        <p dir="ltr" className="text-xs text-[#A1A1AA] text-right">
                          {review.scheduledDate}
                        </p>
                      </div>
                    </div>

                    {getStatusBadge(review.status)}
                  </div>

                  {/* Vehicle & Driver info */}
                  <div className="bg-[#18181B] p-3 rounded-xl border border-[#27272A] space-y-1.5 text-xs mb-3">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#71717A] shrink-0">المركبة:</span>
                      <strong
                        onClick={() => viewVehicleDetail(review.vehicleId)}
                        className="text-emerald-400 cursor-pointer hover:underline truncate min-w-0"
                      >
                        {review.vehicleName}
                      </strong>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#71717A] shrink-0">رقم اللوحة:</span>
                      <span className="font-mono font-bold text-[#E4E4E7] truncate">{review.plateNumber}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#71717A] shrink-0">السائق المسؤول:</span>
                      <span className="text-[#E4E4E7] font-semibold truncate min-w-0">{review.responsiblePerson}</span>
                    </div>
                    {review.inspector && (
                      <div className="flex justify-between items-center gap-2">
                        <span className="text-[#71717A] shrink-0">الفاحص المعتمد:</span>
                        <span className="text-[#E4E4E7] truncate min-w-0">{review.inspector}</span>
                      </div>
                    )}
                  </div>

                  {/* Checklist Summary Progress */}
                  {checklistTotal > 0 && (
                    <div className="mb-3">
                      <div className="flex justify-between items-center gap-2 text-[11px] font-semibold text-[#A1A1AA] mb-1">
                        <span className="truncate">قائمة بنود الفحص الفني:</span>
                        <span className="text-emerald-400 shrink-0">
                          {checklistPassed} من {checklistTotal} بنود تم فحصها
                        </span>
                      </div>
                      <div className="w-full bg-[#27272A] h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${
                            checklistPassed === checklistTotal ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                          style={{ width: `${(checklistPassed / checklistTotal) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {review.notes && (
                    <p className="text-[11px] text-[#A1A1AA] italic mb-3 break-words">
                      ملاحظة: {review.notes}
                    </p>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-[#27272A] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenChecklist(review)}
                    className="flex-1 bg-[#18181B] hover:bg-[#202024] text-emerald-300 border border-emerald-800/40 px-3 py-2 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 min-w-0"
                  >
                    <ListChecks className="w-4 h-4 shrink-0" />
                    <span className="truncate">{isCompleted ? 'عرض كشف الفحص' : 'تعبئة كشف الفحص'}</span>
                  </button>

                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => completeReview(review.id)}
                      className="bg-emerald-700 hover:bg-emerald-600 text-white px-3 py-2 rounded-xl text-xs font-bold transition-all shadow-xs border border-emerald-600/30 shrink-0"
                      title="اعتماد الفحص واجتياز المركبة"
                    >
                      اعتماد
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => deleteReview(review.id)}
                    className="p-2 text-[#71717A] hover:text-rose-400 hover:bg-rose-950/40 rounded-xl transition-colors shrink-0"
                    title="حذف الموعد"
                    aria-label="حذف الموعد"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
