import React from 'react';
import {
  CloudOff,
  Plus,
  AlertTriangle,
  ShieldCheck,
  Car,
  CheckCircle2,
  Wrench,
  Cog,
  Calendar,
  CalendarX2,
  ClipboardCheck,
  ArrowLeft,
  Eye,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getRoleMeta } from '../../utils/permissions';

export const DashboardView: React.FC = () => {
  const {
    vehicles,
    reviews,
    setActiveTab,
    viewVehicleDetail,
    setVehicleModalOpen,
    setFaultModalOpen,
    currentUser,
    searchQuery,
    hasPermission,
    isOnline,
    pendingOfflineCount,
    setOfflineSyncModalOpen,
  } = useApp();

  const roleMeta = getRoleMeta(currentUser.role);

  // Filter vehicles if search query is active
  const filteredVehicles = vehicles.filter((v) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      v.name.toLowerCase().includes(q) ||
      v.plateNumber.toLowerCase().includes(q) ||
      v.driverName.toLowerCase().includes(q) ||
      v.model.toLowerCase().includes(q) ||
      (v.unit && v.unit.toLowerCase().includes(q))
    );
  });

  // Calculate dynamic stats
  const totalVehiclesCount = vehicles.length;
  const healthyVehiclesCount = vehicles.filter((v) => v.status === 'active').length;
  const needsMaintenanceCount = vehicles.filter((v) => v.status === 'needs_maintenance').length;
  const inServiceCount = vehicles.filter((v) => v.status === 'in_service').length;
  const upcomingReviewsCount = reviews.filter((r) => r.status === 'upcoming').length;
  const overdueReviewsCount = reviews.filter((r) => r.status === 'overdue').length;

  // Vehicles requiring attention
  const attentionVehicles = filteredVehicles
    .filter(
      (v) =>
        v.status === 'needs_maintenance' ||
        v.status === 'in_service' ||
        v.status === 'review_overdue' ||
        v.status === 'review_due'
    )
    .slice(0, 6);

  // If none require attention, display top vehicles
  const displayVehicles = attentionVehicles.length > 0 ? attentionVehicles : filteredVehicles.slice(0, 6);

  // Upcoming review events sorted by date
  const upcomingReviewsList = reviews
    .filter((r) => r.status === 'upcoming' || r.status === 'overdue')
    .slice(0, 4);

  const getDayNameAndNumber = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const dayNumber = date.getDate() || 15;
      const daysArabic = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
      const dayName = daysArabic[date.getDay()] || 'سبت';
      return { dayName, dayNumber };
    } catch {
      return { dayName: 'سبت', dayNumber: 15 };
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/70 text-emerald-300 border border-emerald-800/50 whitespace-nowrap">
            جاهزية قتالية عالية
          </span>
        );
      case 'needs_maintenance':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950/70 text-amber-300 border border-amber-800/50 whitespace-nowrap">
            تحتاج صيانة
          </span>
        );
      case 'in_service':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-950/70 text-blue-300 border border-blue-800/50 whitespace-nowrap">
            في ورشة الصيانة
          </span>
        );
      case 'review_overdue':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-950/70 text-rose-300 border border-rose-800/50 whitespace-nowrap">
            فحص متأخر
          </span>
        );
      case 'review_due':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-950/70 text-purple-300 border border-purple-800/50 whitespace-nowrap">
            مراجعة قريبة
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#27272A] text-[#E4E4E7] border border-[#3F3F46] whitespace-nowrap">
            في الخدمة
          </span>
        );
    }
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-6 animate-fadeIn">
      {/* Offline Alert Banner (if offline or has pending sync items) */}
      {(!isOnline || pendingOfflineCount > 0) && (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-amber-950/40 border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-200 overflow-hidden">
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <CloudOff className="w-6 h-6 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold font-['Cairo']">
                المنظومة تعمل في الوضع الميداني المعزول (Field Mode Offline)
              </p>
              <p className="text-[11px] text-amber-300/80 leading-relaxed">
                يوجد {pendingOfflineCount} بلاغات وعمليات مسجلة محلياً في الذاكرة التكتيكية. ستتم المزامنة تلقائياً عند معاودة الاتصال بالمركز.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOfflineSyncModalOpen(true)}
            className="w-full sm:w-auto px-3.5 py-2 sm:py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold transition-all shadow-xs shrink-0 whitespace-nowrap text-center"
          >
            إدارة المزامنة الميدانية
          </button>
        </div>
      )}

      {/* Welcome Banner with Military Rank & Clearance */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#121214] p-4 sm:p-6 rounded-2xl border border-[#27272A] shadow-xs overflow-hidden">
        <div className="min-w-0 flex-1 w-full">
          <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 flex-wrap">
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 whitespace-nowrap ${roleMeta.badgeColor}`}>
              {roleMeta.label}
            </span>
            <span className="text-xs text-[#71717A] hidden xs:inline">•</span>
            <span className="text-xs text-[#A1A1AA] font-mono">
              الرقم العسكري:{' '}
              <strong dir="ltr" className="text-emerald-400 inline-block">
                {currentUser.militaryId || 'MIL-1082'}
              </strong>
            </span>
            <span className="text-xs text-[#71717A] hidden xs:inline">•</span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-red-950/60 border border-red-800/40 text-red-300 font-bold shrink-0 max-w-full truncate">
              تصريح: {currentUser.securityClearance || 'سري للغاية TOP SECRET'}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-white font-['Cairo'] break-words">
            أهلاً بك، {currentUser.militaryRank || ''} {currentUser.name}
          </h2>
          <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
            لوحة القيادة التكتيكية لإدارة أسطول المركبات، ومتابعة الجاهزية القتالية، وتوزيع مهام الصيانة.
          </p>
        </div>

        {/* Quick Action Buttons (Protected by RBAC) */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto shrink-0">
          {hasPermission('canManageVehicles') && (
            <button
              type="button"
              onClick={() => setVehicleModalOpen(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95 border border-emerald-600/30 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>إدراج مركبة</span>
            </button>
          )}

          {hasPermission('canCreateFaults') && (
            <button
              type="button"
              onClick={() => setFaultModalOpen(true)}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-[#18181B] border border-[#27272A] text-[#E4E4E7] hover:bg-[#202024] hover:border-gray-600 px-3.5 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 whitespace-nowrap"
            >
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>بلاغ عطل</span>
            </button>
          )}

          {hasPermission('canViewAuditLogs') && (
            <button
              type="button"
              onClick={() => setActiveTab('audit_logs')}
              className="hidden sm:flex items-center justify-center gap-1.5 bg-[#18181B] border border-[#27272A] text-emerald-400 hover:bg-[#202024] px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>سجلات التدقيق</span>
            </button>
          )}
        </div>
      </div>

      {/* Bento Statistics Grid (6 Cards) */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Stat 1: Total Vehicles */}
        <div className="bg-[#121214] rounded-2xl p-3 sm:p-4 shadow-xs border border-[#27272A] flex flex-col justify-between gap-2 hover:border-gray-700 transition-all min-w-0 overflow-hidden">
          <div className="flex flex-wrap justify-between items-center gap-1.5 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#18181B] border border-[#27272A] text-emerald-400 flex items-center justify-center shrink-0">
              <Car className="w-4 h-4" />
            </div>
            <span
              dir="ltr"
              className="bg-[#18181B] border border-[#27272A] text-[#A1A1AA] text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap max-w-full"
            >
              +100%
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="text-[11px] sm:text-xs font-semibold text-[#A1A1AA] mb-0.5 truncate">إجمالي الأسطول</h3>
            <p dir="ltr" className="text-xl sm:text-2xl font-black text-white font-mono text-right truncate">
              {totalVehiclesCount}
            </p>
          </div>
        </div>

        {/* Stat 2: Healthy Vehicles */}
        <div className="bg-[#121214] rounded-2xl p-3 sm:p-4 shadow-xs border border-[#27272A] flex flex-col justify-between gap-2 hover:border-emerald-800/50 transition-all min-w-0 overflow-hidden">
          <div className="flex flex-wrap justify-between items-center gap-1.5 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span className="bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap max-w-full">
              جاهزة
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="text-[11px] sm:text-xs font-semibold text-[#A1A1AA] mb-0.5 truncate">جاهزية تامة</h3>
            <p dir="ltr" className="text-xl sm:text-2xl font-black text-emerald-400 font-mono text-right truncate">
              {healthyVehiclesCount}
            </p>
          </div>
        </div>

        {/* Stat 3: Needs Maintenance */}
        <div className="bg-[#121214] rounded-2xl p-3 sm:p-4 shadow-xs border border-[#27272A] flex flex-col justify-between gap-2 hover:border-amber-800/50 transition-all min-w-0 overflow-hidden">
          <div className="flex justify-between items-center gap-1.5 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-950/60 border border-amber-800/50 text-amber-400 flex items-center justify-center shrink-0">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0">
            <h3 className="text-[11px] sm:text-xs font-semibold text-[#A1A1AA] mb-0.5 truncate">تحتاج صيانة</h3>
            <p dir="ltr" className="text-xl sm:text-2xl font-black text-amber-400 font-mono text-right truncate">
              {needsMaintenanceCount}
            </p>
          </div>
        </div>

        {/* Stat 4: Under Maintenance */}
        <div className="bg-[#121214] rounded-2xl p-3 sm:p-4 shadow-xs border border-[#27272A] flex flex-col justify-between gap-2 hover:border-blue-800/50 transition-all min-w-0 overflow-hidden">
          <div className="flex justify-between items-center gap-1.5 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-blue-950/60 border border-blue-800/50 text-blue-400 flex items-center justify-center shrink-0">
              <Cog className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0">
            <h3 className="text-[11px] sm:text-xs font-semibold text-[#A1A1AA] mb-0.5 truncate">في الورشة</h3>
            <p dir="ltr" className="text-xl sm:text-2xl font-black text-blue-400 font-mono text-right truncate">
              {inServiceCount}
            </p>
          </div>
        </div>

        {/* Stat 5: Upcoming Reviews */}
        <div className="bg-[#121214] rounded-2xl p-3 sm:p-4 shadow-xs border border-[#27272A] flex flex-col justify-between gap-2 hover:border-purple-800/50 transition-all min-w-0 overflow-hidden">
          <div className="flex justify-between items-center gap-1.5 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-purple-950/60 border border-purple-800/50 text-purple-400 flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="min-w-0">
            <h3 className="text-[11px] sm:text-xs font-semibold text-[#A1A1AA] mb-0.5 truncate">فحص قادم</h3>
            <p dir="ltr" className="text-xl sm:text-2xl font-black text-purple-400 font-mono text-right truncate">
              {upcomingReviewsCount}
            </p>
          </div>
        </div>

        {/* Stat 6: Overdue Reviews */}
        <div className="bg-[#121214] rounded-2xl p-3 sm:p-4 shadow-xs border border-[#27272A] flex flex-col justify-between gap-2 hover:border-rose-800/50 transition-all min-w-0 overflow-hidden">
          <div className="flex flex-wrap justify-between items-center gap-1.5 min-w-0">
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-rose-950/60 border border-rose-800/50 text-rose-400 flex items-center justify-center shrink-0">
              <CalendarX2 className="w-4 h-4" />
            </div>
            <span className="bg-rose-950/60 border border-rose-800/40 text-rose-300 text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap max-w-full">
              تنبيه
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="text-[11px] sm:text-xs font-semibold text-[#A1A1AA] mb-0.5 truncate">فحص متأخر</h3>
            <p dir="ltr" className="text-xl sm:text-2xl font-black text-rose-400 font-mono text-right truncate">
              {overdueReviewsCount}
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Table Section: Vehicles Needing Attention (Takes 2 Columns) */}
        <section className="lg:col-span-2 bg-[#121214] rounded-2xl shadow-xs border border-[#27272A] overflow-hidden flex flex-col min-w-0 w-full">
          <div className="p-3.5 sm:p-4 border-b border-[#27272A] flex flex-wrap justify-between items-center gap-2 bg-[#18181B]">
            <div className="flex items-center gap-2 min-w-0">
              <ClipboardCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold text-white font-['Cairo'] truncate">
                المركبات التي تحتاج إلى متابعة وإسناد فني
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('vehicles')}
              className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap"
            >
              <span>عرض الأسطول بالكامل</span>
              <ArrowLeft className="w-4 h-4 shrink-0" />
            </button>
          </div>

          {/* Mobile Vertical Cards (< md) */}
          <div className="block md:hidden divide-y divide-[#27272A]">
            {displayVehicles.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#71717A]">
                لا توجد مركبات مطابقة لعرضها حالياً.
              </div>
            ) : (
              displayVehicles.map((v) => (
                <div
                  key={v.id}
                  onClick={() => viewVehicleDetail(v.id)}
                  className="p-3.5 space-y-3 hover:bg-[#18181B]/70 transition-colors cursor-pointer"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-bold text-sm text-white truncate">{v.name}</h4>
                        {v.pendingSync && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                            ميداني
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-[#A1A1AA] mt-0.5 truncate">{v.plateNumber}</p>
                    </div>
                    <div className="shrink-0">{getStatusBadge(v.status)}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#18181B] border border-[#27272A] rounded-xl p-2.5">
                    <div className="col-span-2 flex items-center gap-2 min-w-0 pb-1.5 border-b border-[#27272A]">
                      <span className="w-5 h-5 rounded-full bg-[#27272A] text-emerald-300 flex items-center justify-center font-bold text-[10px] shrink-0">
                        {v.driverName.charAt(0)}
                      </span>
                      <span className="text-[#71717A] shrink-0">السائق:</span>
                      <span className="font-semibold text-white truncate">{v.driverName}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">آخر فحص</span>
                      <span dir="ltr" className="font-mono text-[#E4E4E7] inline-block">
                        {v.lastReviewDate}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">الفحص القادم</span>
                      <span
                        dir="ltr"
                        className={`font-mono font-semibold inline-block ${
                          v.status === 'review_overdue' ? 'text-rose-400' : 'text-[#E4E4E7]'
                        }`}
                      >
                        {v.nextReviewDate}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      viewVehicleDetail(v.id);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] text-emerald-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Eye className="w-4 h-4 shrink-0" />
                    <span>عرض الملف الفني</span>
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block overflow-x-auto flex-1 custom-scrollbar">
            <table className="w-full text-right text-xs">
              <thead className="bg-[#18181B] text-[#A1A1AA] font-bold border-b border-[#27272A]">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">السائق المسؤول</th>
                  <th className="px-4 py-3 whitespace-nowrap">المركبة التكتيكية</th>
                  <th className="px-4 py-3 whitespace-nowrap">رقم اللوحة</th>
                  <th className="px-4 py-3 whitespace-nowrap">الحالة والجاهزية</th>
                  <th className="px-4 py-3 whitespace-nowrap">آخر فحص</th>
                  <th className="px-4 py-3 whitespace-nowrap">الفحص القادم</th>
                  <th className="px-4 py-3 whitespace-nowrap text-center">الإجراء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]">
                {displayVehicles.map((v) => (
                  <tr
                    key={v.id}
                    onClick={() => viewVehicleDetail(v.id)}
                    className="hover:bg-[#18181B] transition-colors cursor-pointer group"
                  >
                    <td className="px-4 py-3 whitespace-nowrap font-medium text-white">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-[#27272A] text-emerald-300 flex items-center justify-center font-bold text-[10px] shrink-0">
                          {v.driverName.charAt(0)}
                        </span>
                        <span>{v.driverName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-[#E4E4E7] font-medium">
                      <div className="flex items-center gap-1.5">
                        <span>{v.name}</span>
                        {v.pendingSync && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                            ميداني
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[#A1A1AA] text-xs">
                      {v.plateNumber}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {getStatusBadge(v.status)}
                    </td>
                    <td dir="ltr" className="px-4 py-3 whitespace-nowrap text-[#A1A1AA] text-right">
                      {v.lastReviewDate}
                    </td>
                    <td dir="ltr" className="px-4 py-3 whitespace-nowrap font-semibold text-right">
                      <span className={v.status === 'review_overdue' ? 'text-rose-400' : 'text-[#E4E4E7]'}>
                        {v.nextReviewDate}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          viewVehicleDetail(v.id);
                        }}
                        className="p-1.5 rounded-lg hover:bg-[#27272A] text-emerald-400 transition-colors inline-flex items-center justify-center"
                        title="عرض الملف الفني"
                        aria-label="عرض الملف الفني"
                      >
                        <Eye className="w-4 h-4 shrink-0" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Upcoming Reviews Preview Section (Takes 1 Column) */}
        <section className="bg-[#121214] rounded-2xl shadow-xs border border-[#27272A] p-3.5 sm:p-4 flex flex-col min-w-0 w-full overflow-hidden">
          <div className="flex justify-between items-center mb-3 pb-2 border-b border-[#27272A]">
            <div className="flex items-center gap-2 min-w-0">
              <Calendar className="w-5 h-5 text-emerald-400 shrink-0" />
              <h3 className="text-sm font-bold text-white font-['Cairo'] truncate">
                المراجعات والفحوصات القادمة
              </h3>
            </div>
          </div>

          <div className="space-y-2.5 flex-1">
            {upcomingReviewsList.map((item) => {
              const { dayName, dayNumber } = getDayNameAndNumber(item.scheduledDate);
              const isOverdue = item.status === 'overdue';

              return (
                <div
                  key={item.id}
                  onClick={() => setActiveTab('reviews')}
                  className="flex items-start gap-3 p-2.5 rounded-xl border border-[#27272A] hover:bg-[#18181B] transition-colors cursor-pointer min-w-0"
                >
                  {/* Calendar Date Block */}
                  <div
                    className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center shrink-0 border ${
                      isOverdue
                        ? 'bg-rose-950/60 border-rose-800/60 text-rose-300'
                        : 'bg-emerald-950/60 border-emerald-800/60 text-emerald-300'
                    }`}
                  >
                    <span className="text-[9px] font-bold uppercase leading-none">{dayName}</span>
                    <span className="text-xs font-black leading-tight mt-0.5">{dayNumber}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-xs font-bold text-white truncate">
                      {item.eventTypeNameArabic} - {item.vehicleName}
                    </h4>
                    <p className="text-[10px] text-[#A1A1AA] truncate mt-0.5">
                      العهدة: {item.responsiblePerson} • {item.plateNumber}
                    </p>
                  </div>

                  <span
                    className={`w-2 h-2 rounded-full mt-2 shrink-0 ${
                      isOverdue ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('reviews')}
            className="mt-3 w-full py-2 text-center text-xs font-bold text-emerald-400 bg-[#18181B] hover:bg-[#202024] rounded-xl transition-colors border border-[#27272A] flex items-center justify-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>فتح التقويم والمراجعات الكاملة</span>
          </button>
        </section>
      </div>
    </div>
  );
};
