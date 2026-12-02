import React, { useState, useEffect } from 'react';
import { Calendar, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReviewEventType, ReviewStatus } from '../../types';

export const ReviewModal: React.FC = () => {
  const {
    reviewModalOpen,
    setReviewModalOpen,
    presetVehicleForReview,
    vehicles,
    addReview,
  } = useApp();

  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [eventType, setEventType] = useState<ReviewEventType>('periodic_inspection');
  const [scheduledDate, setScheduledDate] = useState('2023-11-25');
  const [status, setStatus] = useState<ReviewStatus>('upcoming');
  const [inspector, setInspector] = useState('م. عبد العزيز الصالح');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (presetVehicleForReview) {
      setSelectedVehicleId(presetVehicleForReview.id);
    } else if (vehicles.length > 0 && !selectedVehicleId) {
      setSelectedVehicleId(vehicles[0].id);
    }
  }, [presetVehicleForReview, vehicles, reviewModalOpen]);

  if (!reviewModalOpen) return null;

  const getEventTypeNameArabic = (type: ReviewEventType) => {
    switch (type) {
      case 'oil_change':
        return 'تغيير زيت المحرك والفلتر';
      case 'periodic_inspection':
        return 'فحص دوري شامل (10,000 كم)';
      case 'tire_rotation':
        return 'تدوير وضبط زوايا الإطارات';
      case 'brake_check':
        return 'فحص منظومة الفرامل';
      case 'license_renewal':
        return 'تجديد استمارة المركبة والفحص الفني';
      case 'annual_audit':
        return 'مراجعة سنوية شاملة';
      default:
        return 'فحص دوري شامل';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicleId) return;

    const targetVehicle = vehicles.find((v) => v.id === selectedVehicleId);
    if (!targetVehicle) return;

    addReview({
      vehicleId: targetVehicle.id,
      vehicleName: targetVehicle.name,
      plateNumber: targetVehicle.plateNumber,
      responsiblePerson: targetVehicle.driverName,
      eventType,
      eventTypeNameArabic: getEventTypeNameArabic(eventType),
      scheduledDate,
      status,
      inspector,
      notes: notes || undefined,
      checklist: [
        { id: 'c1', label: 'مستوى وجودة زيت المحرك', passed: false },
        { id: 'c2', label: 'كفاءة الفرامل وتيل المكابح', passed: false },
        { id: 'c3', label: 'ضغط الإطارات وحالة النقشة', passed: false },
        { id: 'c4', label: 'الإشارات الضوئية والإنارة', passed: false },
        { id: 'c5', label: 'مستوى سائل التبريد والمساحات', passed: false },
      ],
    });

    setReviewModalOpen(false);
  };

  return (
    <div
      id="review-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs"
    >
      <div className="bg-[#121214] rounded-2xl shadow-2xl border border-[#27272A] p-4 sm:p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto custom-scrollbar text-right">
        {/* Header */}
        <div className="flex justify-between items-start gap-3 pb-3 mb-4 border-b border-[#27272A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-950/70 border border-emerald-800/60 text-emerald-400 flex items-center justify-center shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white font-['Cairo'] truncate">
                جدولة موعد مراجعة أو فحص دوري
              </h3>
              <p className="text-xs text-[#A1A1AA]">تحديد موعد الفحص وتعيين الفاحص المعتمد</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setReviewModalOpen(false)}
            className="p-1.5 rounded-lg text-[#71717A] hover:text-white hover:bg-[#18181B] shrink-0 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          {/* Target Vehicle */}
          <div>
            <label className="font-semibold text-[#E4E4E7] block mb-1">
              اختر المركبة *
            </label>
            <select
              value={selectedVehicleId}
              onChange={(e) => setSelectedVehicleId(e.target.value)}
              required
              className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
            >
              {vehicles.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.plateNumber}) - العهدة: {v.driverName}
                </option>
              ))}
            </select>
          </div>

          {/* Event Type */}
          <div>
            <label className="font-semibold text-[#E4E4E7] block mb-1">
              نوع المراجعة والفحص
            </label>
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value as ReviewEventType)}
              className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
            >
              <option value="periodic_inspection">فحص دوري شامل (10,000 كم)</option>
              <option value="oil_change">تغيير زيت المحرك والفلتر</option>
              <option value="brake_check">فحص منظومة الفرامل</option>
              <option value="tire_rotation">تدوير وضبط زوايا الإطارات</option>
              <option value="license_renewal">تجديد استمارة المركبة والفحص الفني</option>
              <option value="annual_audit">مراجعة سنوية شاملة للأسطول</option>
            </select>
          </div>

          {/* Date & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                تاريخ الموعد المجدول
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                required
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                الحالة
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as ReviewStatus)}
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
              >
                <option value="upcoming">موعد قادم (Upcoming)</option>
                <option value="overdue">متأخر (Overdue)</option>
                <option value="completed">مكتمل (Completed)</option>
              </select>
            </div>
          </div>

          {/* Inspector */}
          <div>
            <label className="font-semibold text-[#E4E4E7] block mb-1">
              اسم الفاحص المسؤول
            </label>
            <input
              type="text"
              value={inspector}
              onChange={(e) => setInspector(e.target.value)}
              placeholder="م. عبد العزيز الصالح"
              className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white placeholder-[#71717A] focus:outline-none"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="font-semibold text-[#E4E4E7] block mb-1">
              ملاحظات أو توصيات
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="تعليمات إضافية للفاحص أو السائق..."
              className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white placeholder-[#71717A] focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row gap-2 pt-3 border-t border-[#27272A]">
            <button
              type="button"
              onClick={() => setReviewModalOpen(false)}
              className="bg-[#18181B] border border-[#27272A] hover:bg-[#202024] text-[#E4E4E7] px-5 py-2.5 rounded-xl font-bold text-xs"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 bg-emerald-700 hover:bg-emerald-600 text-white py-2.5 rounded-xl font-bold shadow-md transition-all text-xs border border-emerald-600/30"
            >
              جدولة الموعد الآن
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
