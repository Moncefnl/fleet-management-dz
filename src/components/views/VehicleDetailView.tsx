import React from 'react';
import {
  ArrowRight,
  Pencil,
  RefreshCw,
  Car,
  Hash,
  User as UserIcon,
  AlertTriangle,
  ClipboardCheck,
  BadgeInfo,
  CheckCircle2,
  ShieldCheck,
  CalendarCheck,
  Plus,
  Wrench,
  BadgeCheck,
  Calendar,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VehicleStatus } from '../../types';

export const VehicleDetailView: React.FC = () => {
  const {
    vehicles,
    selectedVehicleId,
    faults,
    setActiveTab,
    setEditingVehicle,
    setVehicleModalOpen,
    setPresetVehicleForFault,
    setFaultModalOpen,
    setPresetVehicleForReview,
    setReviewModalOpen,
    updateVehicle,
  } = useApp();

  const vehicle = vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];

  if (!vehicle) {
    return (
      <div className="p-8 text-center bg-[#121214] border border-[#27272A] rounded-2xl">
        <p className="text-[#A1A1AA] mb-4">لم يتم العثور على المركبة المحددة</p>
        <button
          type="button"
          onClick={() => setActiveTab('vehicles')}
          className="bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-bold"
        >
          العودة لقائمة المركبات
        </button>
      </div>
    );
  }

  // Filter faults for this vehicle
  const vehicleFaults = faults.filter((f) => f.vehicleId === vehicle.id);

  // Calculate days remaining until next review
  const calculateDaysRemaining = (dateStr: string) => {
    try {
      const target = new Date(dateStr).getTime();
      const now = new Date().getTime();
      const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
      return diff > 0 ? diff : 0;
    } catch {
      return 42;
    }
  };

  const daysRemaining = calculateDaysRemaining(vehicle.nextReviewDate);

  const handleEdit = () => {
    setEditingVehicle(vehicle);
    setVehicleModalOpen(true);
  };

  const handleAddFault = () => {
    setPresetVehicleForFault(vehicle);
    setFaultModalOpen(true);
  };

  const handleAddReview = () => {
    setPresetVehicleForReview(vehicle);
    setReviewModalOpen(true);
  };

  const handleToggleStatus = () => {
    const nextStatus: VehicleStatus =
      vehicle.status === 'active'
        ? 'needs_maintenance'
        : vehicle.status === 'needs_maintenance'
        ? 'in_service'
        : 'active';
    updateVehicle(vehicle.id, { status: nextStatus });
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-6 animate-in fade-in duration-200 pb-10">
      {/* Top Header Navigation */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 sm:gap-4">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => setActiveTab('vehicles')}
            className="flex items-center gap-1.5 text-sm font-bold text-emerald-400 hover:underline mb-2"
          >
            <ArrowRight className="w-4 h-4 shrink-0" />
            <span>العودة لقائمة المركبات</span>
          </button>
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-['Cairo']">
            تفاصيل المركبة
          </h2>
          <p className="text-xs md:text-sm text-[#A1A1AA] mt-0.5">
            معلومات شاملة، كشف الأعطال، وحالة الجاهزية الفنية
          </p>
        </div>

        <div className="flex flex-wrap gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={handleEdit}
            className="flex-1 sm:flex-none bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 border border-emerald-600/30 whitespace-nowrap"
          >
            <Pencil className="w-4 h-4 shrink-0" />
            <span>تعديل البيانات</span>
          </button>
          <button
            type="button"
            onClick={handleToggleStatus}
            className="flex-1 sm:flex-none bg-[#18181B] border border-[#27272A] text-emerald-400 px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#202024] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4 shrink-0" />
            <span>تبديل الحالة التشغيلية</span>
          </button>
        </div>
      </div>

      {/* Hero Overview Card */}
      <div className="bg-[#121214] rounded-2xl p-4 sm:p-6 shadow-xs border border-[#27272A] flex flex-col md:flex-row items-center gap-4 sm:gap-6 relative overflow-hidden min-w-0">
        <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 rounded-2xl bg-[#18181B] shrink-0 overflow-hidden border border-[#27272A] shadow-inner">
          {vehicle.image ? (
            <img src={vehicle.image} alt={vehicle.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Car className="w-10 h-10 text-emerald-400" />
            </div>
          )}
        </div>

        <div className="flex-1 flex flex-col md:flex-row justify-between items-start md:items-center w-full gap-4 min-w-0">
          <div className="space-y-2 min-w-0 flex-1 w-full">
            <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
              <h3 className="text-lg sm:text-xl md:text-2xl font-black text-white font-['Cairo'] truncate">
                {vehicle.name}
              </h3>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold border shrink-0 whitespace-nowrap ${
                  vehicle.status === 'active'
                    ? 'bg-emerald-950/70 border-emerald-800/50 text-emerald-300'
                    : 'bg-amber-950/70 border-amber-800/50 text-amber-300'
                }`}
              >
                {vehicle.status === 'active' ? 'نشط وفي الخدمة' : 'في الصيانة والمتابعة'}
              </span>
            </div>

            <div className="text-xs sm:text-sm font-semibold text-[#E4E4E7] flex items-center gap-2 flex-wrap">
              <Hash className="w-4 h-4 text-[#71717A] shrink-0" />
              <span className="break-words">
                رقم اللوحة: <strong className="font-mono text-white">{vehicle.plateNumber}</strong>{' '}
                (<span dir="ltr">{vehicle.plateEnglish}</span>)
              </span>
            </div>

            <div className="text-xs text-[#A1A1AA] flex items-center gap-2 flex-wrap">
              <UserIcon className="w-4 h-4 text-[#71717A] shrink-0" />
              <span>
                السائق المسؤول: <strong className="text-white">{vehicle.driverName}</strong>
              </span>
              <span className="text-[#3F3F46]">•</span>
              <span>القسم: {vehicle.department || 'العمليات الميدانية'}</span>
            </div>
          </div>

          {/* Action buttons inside hero */}
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={handleAddFault}
              className="bg-rose-950/50 border border-rose-800/50 text-rose-300 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-rose-900/50 transition-colors flex items-center justify-center gap-1.5 shadow-xs whitespace-nowrap"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>إضافة عطل</span>
            </button>
            <button
              type="button"
              onClick={handleAddReview}
              className="bg-emerald-950/50 border border-emerald-800/50 text-emerald-300 px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-emerald-900/50 transition-colors flex items-center justify-center gap-1.5 shadow-xs whitespace-nowrap"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>تسجيل موعد مراجعة</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bento Grid: Driver, Vehicle specs, Health score */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-5">
        {/* Driver Details */}
        <div className="bg-[#121214] rounded-2xl p-4 sm:p-5 shadow-xs border border-[#27272A] min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 pb-3 mb-3 border-b border-[#27272A] text-emerald-400">
            <BadgeInfo className="w-5 h-5 shrink-0" />
            <h4 className="font-bold text-sm text-white font-['Cairo']">بيانات السائق</h4>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center gap-2">
              <span className="text-[#71717A] shrink-0">الاسم الكامل</span>
              <span className="font-bold text-white truncate min-w-0">{vehicle.driverName}</span>
            </div>
            <div className="flex justify-between items-center gap-2">
              <span className="text-[#71717A] shrink-0">رقم الهوية الوطنية</span>
              <span dir="ltr" className="font-mono text-[#E4E4E7] truncate min-w-0">
                {vehicle.driverId || '1029384756'}
              </span>
            </div>
            <div className="flex justify-between items-center gap-2">
              <span className="text-[#71717A] shrink-0">رقم التواصل</span>
              <span className="font-mono text-[#E4E4E7] truncate min-w-0" dir="ltr">
                {vehicle.driverPhone}
              </span>
            </div>
            <div className="flex justify-between items-center gap-2">
              <span className="text-[#71717A] shrink-0">رخصة القيادة</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1 shrink-0">
                <span>سارية</span>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              </span>
            </div>
          </div>
        </div>

        {/* Vehicle Specs */}
        <div className="bg-[#121214] rounded-2xl p-4 sm:p-5 shadow-xs border border-[#27272A] min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 pb-3 mb-3 border-b border-[#27272A] text-emerald-400">
            <Car className="w-5 h-5 shrink-0" />
            <h4 className="font-bold text-sm text-white font-['Cairo']">بيانات المركبة</h4>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between items-center gap-2">
              <span className="text-[#71717A] shrink-0">الموديل وسنة الصنع</span>
              <span className="font-bold text-white truncate min-w-0">
                {vehicle.model} ({vehicle.year})
              </span>
            </div>
            <div className="flex justify-between items-center gap-2">
              <span className="text-[#71717A] shrink-0">رقم الشاصي (VIN)</span>
              <span dir="ltr" className="font-mono text-[11px] text-[#E4E4E7] truncate min-w-0">
                {vehicle.vin}
              </span>
            </div>
            <div className="flex justify-between items-center gap-2">
              <span className="text-[#71717A] shrink-0">اللون</span>
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-bold text-[#E4E4E7] truncate">{vehicle.color}</span>
                <span
                  className="w-3 h-3 rounded-full border border-[#3F3F46] shrink-0"
                  style={{ backgroundColor: vehicle.colorHex || '#ffffff' }}
                />
              </div>
            </div>
            <div className="flex justify-between items-center gap-2">
              <span className="text-[#71717A] shrink-0">نوع الوقود والعداد</span>
              <span className="font-bold text-[#E4E4E7] truncate min-w-0">
                {vehicle.fuelType} • {vehicle.mileage.toLocaleString('ar-SA')} كم
              </span>
            </div>
          </div>
        </div>

        {/* Vehicle Health & Condition Gauge */}
        <div className="bg-[#121214] rounded-2xl p-4 sm:p-5 shadow-xs border border-[#27272A] flex flex-col justify-between min-w-0 overflow-hidden">
          <div className="flex items-center gap-2 pb-2 border-b border-[#27272A] text-emerald-400">
            <ShieldCheck className="w-5 h-5 shrink-0" />
            <h4 className="font-bold text-sm text-white font-['Cairo']">مؤشر الجاهزية الفنية</h4>
          </div>

          <div className="flex flex-col items-center justify-center py-2">
            <div className="relative w-24 h-24 mb-1">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[#27272A]"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.5"
                />
                <path
                  className="text-emerald-400 transition-all duration-700"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="currentColor"
                  strokeDasharray={`${vehicle.healthScore}, 100`}
                  strokeWidth="3.5"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span dir="ltr" className="text-xl font-black text-white">
                  {vehicle.healthScore}%
                </span>
                <span className="text-[10px] text-[#A1A1AA]">
                  {vehicle.healthScore >= 80 ? 'ممتازة' : vehicle.healthScore >= 60 ? 'جيدة' : 'تحتاج صيانة'}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-[#A1A1AA] text-center break-words">
              {vehicle.notes || 'حالة عامة جيدة، استهلاك الوقود منتظم بدون تسريبات.'}
            </p>
          </div>
        </div>

        {/* Periodic Review Timeline Card (Full Width in Grid) */}
        <div className="bg-[#121214] rounded-2xl p-4 sm:p-5 shadow-xs border border-[#27272A] lg:col-span-3 min-w-0 overflow-hidden">
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#27272A] flex-wrap">
            <div className="flex items-center gap-2 text-emerald-400 min-w-0">
              <CalendarCheck className="w-5 h-5 shrink-0" />
              <h4 className="font-bold text-sm text-white font-['Cairo'] truncate">
                سجل المراجعات الدورية والفحص
              </h4>
            </div>
            <button
              type="button"
              onClick={handleAddReview}
              className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1 shrink-0"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>جدولة موعد جديد</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#18181B] p-3.5 rounded-xl border border-[#27272A] text-center min-w-0">
              <span className="text-xs text-[#71717A] block mb-1">تاريخ المراجعة السابقة</span>
              <span dir="ltr" className="text-sm font-bold text-white inline-block">
                {vehicle.lastReviewDate}
              </span>
            </div>

            <div className="bg-[#18181B] p-3.5 rounded-xl border border-[#27272A] text-center min-w-0">
              <span className="text-xs text-[#71717A] block mb-1">موعد المراجعة القادمة</span>
              <span dir="ltr" className="text-sm font-bold text-white inline-block">
                {vehicle.nextReviewDate}
              </span>
            </div>

            <div className="bg-emerald-950/40 p-3.5 rounded-xl border border-emerald-800/50 text-center flex flex-col justify-center items-center min-w-0">
              <span className="text-xs text-emerald-300 block mb-0.5">الأيام المتبقية للمراجعة</span>
              <div className="flex items-baseline gap-1 text-emerald-400">
                <span className="text-2xl font-black">{daysRemaining}</span>
                <span className="text-xs font-bold">يوم</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Faults List For This Vehicle */}
      <div className="space-y-3">
        <div className="flex justify-between items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 min-w-0">
            <Wrench className="w-5 h-5 text-rose-400 shrink-0" />
            <h3 className="text-base sm:text-lg font-bold text-white font-['Cairo'] truncate">
              سجل أعطال وصيانات هذه المركبة ({vehicleFaults.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={handleAddFault}
            className="text-xs font-bold text-rose-400 hover:underline flex items-center gap-1 shrink-0"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>الإبلاغ عن عطل</span>
          </button>
        </div>

        {vehicleFaults.length === 0 ? (
          <div className="p-8 text-center bg-[#121214] rounded-2xl border border-[#27272A] text-[#71717A] flex flex-col items-center gap-2">
            <BadgeCheck className="w-10 h-10 text-emerald-500" />
            <span>لا توجد أعطال مسجلة لهذه المركبة حالياً، المركبة في حالة ممتازة.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {vehicleFaults.map((fault) => (
              <div
                key={fault.id}
                className="bg-[#121214] rounded-2xl p-3.5 sm:p-4 shadow-xs border border-[#27272A] min-w-0 overflow-hidden"
              >
                <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                  <h4 className="font-bold text-sm text-white min-w-0 break-words flex-1">{fault.title}</h4>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border shrink-0 whitespace-nowrap ${
                      fault.severity === 'critical'
                        ? 'bg-rose-950/70 text-rose-300 border-rose-800/60'
                        : fault.severity === 'high'
                        ? 'bg-amber-950/70 text-amber-300 border-amber-800/60'
                        : 'bg-blue-950/70 text-blue-300 border-blue-800/60'
                    }`}
                  >
                    {fault.severity === 'critical' ? 'عالي الأهمية / خطير' : fault.severity === 'high' ? 'عالي' : 'متوسط'}
                  </span>
                </div>

                <p className="text-xs text-[#E4E4E7] mb-3 break-words">{fault.description}</p>

                <div className="flex justify-between items-center text-[11px] text-[#71717A] border-t border-[#27272A] pt-2.5">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span dir="ltr">{fault.dateReported}</span>
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-bold border shrink-0 whitespace-nowrap ${
                      fault.status === 'fixed'
                        ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800/50'
                        : 'bg-amber-950/70 text-amber-300 border-amber-800/50'
                    }`}
                  >
                    {fault.status === 'fixed' ? 'تم الإصلاح' : 'قيد المعالجة'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
