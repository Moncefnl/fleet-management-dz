import React, { useState, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  Clock,
  Wrench,
  CheckCircle2,
  Banknote,
  Search,
  X,
  BadgeCheck,
  Car,
  RotateCcw,
  UserPlus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Fault, FaultStatus, FaultSeverity } from '../../types';

export const FaultsView: React.FC = () => {
  const {
    faults,
    users,
    updateFaultStatus,
    assignFaultTechnician,
    deleteFault,
    setFaultModalOpen,
    viewVehicleDetail,
    searchQuery,
    setSearchQuery,
    hasPermission,
  } = useApp();

  const [activeTabFilter, setActiveTabFilter] = useState<string>('all');
  const [assigningFaultId, setAssigningFaultId] = useState<string | null>(null);
  const [selectedTech, setSelectedTech] = useState<string>('');

  const technicians = users.filter(
    (u) => u.role === 'maintenance_tech' || u.role === 'technician' || u.role === 'operations_officer'
  );

  // Filter faults
  const filteredFaults = useMemo(() => {
    return faults.filter((f) => {
      // Tab filter
      if (activeTabFilter === 'pending' && f.status !== 'pending') return false;
      if (activeTabFilter === 'in_progress' && f.status !== 'in_progress') return false;
      if (activeTabFilter === 'fixed' && f.status !== 'fixed') return false;
      if (activeTabFilter === 'critical' && f.severity !== 'critical') return false;
      if (activeTabFilter === 'pending_sync' && !f.pendingSync) return false;

      // Search Query
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        f.title.toLowerCase().includes(q) ||
        f.vehicleName.toLowerCase().includes(q) ||
        f.plateNumber.toLowerCase().includes(q) ||
        (f.reportedBy || '').toLowerCase().includes(q) ||
        (f.reporterRank && f.reporterRank.toLowerCase().includes(q)) ||
        (f.assignedTechnician && f.assignedTechnician.toLowerCase().includes(q)) ||
        f.description.toLowerCase().includes(q)
      );
    });
  }, [faults, activeTabFilter, searchQuery]);

  const handleStatusChange = (fault: Fault, newStatus: FaultStatus) => {
    if (!hasPermission('canUpdateFaultStatus')) {
      return;
    }
    updateFaultStatus(fault.id, newStatus);
    if (newStatus === 'fixed') {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
      });
    }
  };

  const handleAssignSubmit = (faultId: string) => {
    if (selectedTech) {
      assignFaultTechnician(faultId, selectedTech);
      setAssigningFaultId(null);
      setSelectedTech('');
    }
  };

  const getSeverityBadge = (severity: FaultSeverity) => {
    switch (severity) {
      case 'critical':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-950/70 text-rose-300 border border-rose-800/60 shrink-0 whitespace-nowrap">
            عطل حرج / طارئ
          </span>
        );
      case 'high':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-950/70 text-amber-300 border border-amber-800/60 shrink-0 whitespace-nowrap">
            أولوية عالية
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-950/70 text-blue-300 border border-blue-800/60 shrink-0 whitespace-nowrap">
            أولوية متوسطة
          </span>
        );
      case 'low':
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#18181B] text-[#A1A1AA] border border-[#27272A] shrink-0 whitespace-nowrap">
            أولوية منخفضة
          </span>
        );
    }
  };

  const getStatusBadge = (status: FaultStatus) => {
    switch (status) {
      case 'pending':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-950/50 text-rose-400 border border-rose-800/50 shrink-0 whitespace-nowrap">
            قيد الانتظار
          </span>
        );
      case 'in_progress':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-950/50 text-amber-400 border border-amber-800/50 shrink-0 whitespace-nowrap">
            قيد الإصلاح
          </span>
        );
      case 'fixed':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-950/50 text-emerald-400 border border-emerald-800/50 shrink-0 whitespace-nowrap">
            تم الإصلاح والاعتماد
          </span>
        );
      default:
        return null;
    }
  };

  // Metrics
  const pendingCount = faults.filter((f) => f.status === 'pending').length;
  const inProgressCount = faults.filter((f) => f.status === 'in_progress').length;
  const fixedCount = faults.filter((f) => f.status === 'fixed').length;
  const totalCost = faults.reduce((sum, f) => sum + (f.cost || 0), 0);

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-6 animate-fadeIn pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#121214] p-4 sm:p-6 rounded-2xl border border-[#27272A] shadow-xs overflow-hidden">
        <div className="min-w-0 flex-1 w-full">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-950/80 border border-rose-800/60 text-rose-300 shrink-0">
              قسم الصيانة الميدانية
            </span>
            <span className="text-xs text-[#71717A] hidden xs:inline">•</span>
            <span className="text-xs text-[#A1A1AA]">نظام الإبلاغ الفوري وتتبع الإصلاح</span>
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-white font-['Cairo']">
            سجل بلاغات الأعطال والصيانة ({filteredFaults.length})
          </h2>
          <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
            تسجيل ومتابعة أعطال المركبات التكتيكية، تكليف فنيي الصيانة، وتوثيق أوامر العمل وقطع الغيار.
          </p>
        </div>

        {hasPermission('canCreateFaults') && (
          <button
            type="button"
            id="add-fault-main-btn"
            onClick={() => setFaultModalOpen(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-rose-700 hover:bg-rose-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 border border-rose-600/30 whitespace-nowrap shrink-0"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>تسجيل بلاغ عطل ميداني</span>
          </button>
        )}
      </div>

      {/* KPI mini-cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#121214] p-3 sm:p-4 rounded-2xl border border-[#27272A] shadow-xs flex items-center gap-2.5 sm:gap-3 min-w-0 overflow-hidden">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-rose-950/60 border border-rose-800/50 text-rose-400 flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] sm:text-xs text-[#71717A] font-semibold truncate">بانتظار المعاينة</p>
            <p className="text-lg sm:text-xl font-black text-white font-mono truncate">{pendingCount}</p>
          </div>
        </div>

        <div className="bg-[#121214] p-3 sm:p-4 rounded-2xl border border-[#27272A] shadow-xs flex items-center gap-2.5 sm:gap-3 min-w-0 overflow-hidden">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-950/60 border border-amber-800/50 text-amber-400 flex items-center justify-center shrink-0">
            <Wrench className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] sm:text-xs text-[#71717A] font-semibold truncate">قيد العمل الفني</p>
            <p className="text-lg sm:text-xl font-black text-white font-mono truncate">{inProgressCount}</p>
          </div>
        </div>

        <div className="bg-[#121214] p-3 sm:p-4 rounded-2xl border border-[#27272A] shadow-xs flex items-center gap-2.5 sm:gap-3 min-w-0 overflow-hidden">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] sm:text-xs text-[#71717A] font-semibold truncate">أعطال تم إصلاحها</p>
            <p className="text-lg sm:text-xl font-black text-emerald-400 font-mono truncate">{fixedCount}</p>
          </div>
        </div>

        <div className="bg-[#121214] p-3 sm:p-4 rounded-2xl border border-[#27272A] shadow-xs flex items-center gap-2.5 sm:gap-3 min-w-0 overflow-hidden">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-purple-950/60 border border-purple-800/50 text-purple-400 flex items-center justify-center shrink-0">
            <Banknote className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] sm:text-xs text-[#71717A] font-semibold truncate">تكاليف قطع الغيار</p>
            <p className="text-sm sm:text-lg font-black text-purple-400 font-mono truncate">
              {totalCost.toLocaleString('ar-DZ')} دج
            </p>
          </div>
        </div>
      </div>

      {/* Filter and search bar */}
      <div className="bg-[#121214] rounded-2xl shadow-xs p-3.5 sm:p-4 border border-[#27272A] flex flex-col md:flex-row gap-3.5 sm:gap-4 justify-between items-stretch md:items-center overflow-hidden">
        {/* Status Pills */}
        <div className="flex flex-wrap gap-1.5 sm:gap-2 min-w-0">
          {[
            { id: 'all', label: 'جميع البلاغات' },
            { id: 'pending', label: 'بانتظار الإجراء' },
            { id: 'in_progress', label: 'قيد الإصلاح' },
            { id: 'fixed', label: 'تم الإصلاح' },
            { id: 'critical', label: 'الأعطال الحرجة' },
            { id: 'pending_sync', label: 'سجلات الميدان (Pending Sync)' },
          ].map((pill) => (
            <button
              type="button"
              key={pill.id}
              onClick={() => setActiveTabFilter(pill.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap max-w-full truncate ${
                activeTabFilter === pill.id
                  ? 'bg-rose-700 text-white shadow-xs border border-rose-600/50'
                  : 'bg-[#18181B] text-[#A1A1AA] border border-[#27272A] hover:bg-[#202024] hover:text-white'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-[#18181B] border border-[#27272A] rounded-xl px-3 py-2 w-full md:w-72 min-w-0 focus-within:ring-2 focus-within:ring-rose-500/50 shrink-0">
          <Search className="w-4 h-4 text-[#71717A] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث عن عطل، رقم لوحة، أو رتبة..."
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

      {/* Faults Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
        {filteredFaults.length === 0 ? (
          <div className="col-span-full bg-[#121214] p-10 sm:p-12 rounded-2xl text-center border border-[#27272A] text-[#71717A] flex flex-col items-center gap-2">
            <BadgeCheck className="w-10 h-10 text-[#71717A]" />
            <span>لا توجد بلاغات أعطال مسجلة تطابق التصفية الحالية.</span>
          </div>
        ) : (
          filteredFaults.map((fault) => (
            <div
              key={fault.id}
              className="bg-[#121214] rounded-2xl p-4 sm:p-5 shadow-xs border border-[#27272A] flex flex-col justify-between hover:border-gray-700 transition-all relative overflow-hidden min-w-0"
            >
              {fault.pendingSync && (
                <div className="bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-black px-2.5 py-1 rounded-lg mb-3 inline-flex items-center gap-1.5 w-fit">
                  <span>ميداني - بانتظار المزامنة</span>
                </div>
              )}

              <div>
                {/* Header: Title & Badges */}
                <div className="flex flex-wrap sm:flex-nowrap justify-between items-start gap-2.5 sm:gap-3 mb-2.5">
                  <div className="min-w-0 flex-1 w-full sm:w-auto">
                    <h3 className="font-bold text-sm sm:text-base text-white font-['Cairo'] break-words">
                      {fault.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => viewVehicleDetail(fault.vehicleId)}
                      className="text-xs text-emerald-400 font-semibold hover:underline flex items-center gap-1.5 mt-0.5 min-w-0 max-w-full"
                    >
                      <Car className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {fault.vehicleName} ({fault.plateNumber})
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-row sm:flex-col items-center sm:items-end gap-1.5 sm:gap-1 shrink-0 flex-wrap">
                    {getSeverityBadge(fault.severity)}
                    {getStatusBadge(fault.status)}
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-[#E4E4E7] bg-[#18181B] p-3 rounded-xl border border-[#27272A] mb-3 leading-relaxed break-words">
                  {fault.description}
                </p>

                {/* Metadata Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#A1A1AA] mb-3">
                  <div className="truncate min-w-0">
                    <span className="text-[#71717A]">المبلّغ: </span>
                    <strong className="text-white">
                      {fault.reporterRank ? `${fault.reporterRank} ` : ''}
                      {fault.reportedBy || 'القيادة'}
                    </strong>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[#71717A]">تاريخ الإبلاغ: </span>
                    <strong dir="ltr" className="text-white inline-block">
                      {fault.dateReported}
                    </strong>
                  </div>
                  <div className="truncate min-w-0">
                    <span className="text-[#71717A]">الفني المسؤول: </span>
                    <strong className="text-white">
                      {fault.assignedTechnician || 'لم يتم التعيين بعد'}
                    </strong>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[#71717A]">التكلفة التقديرية: </span>
                    <strong className="text-purple-400 font-bold">
                      {fault.cost ? `${fault.cost.toLocaleString('ar-DZ')} دج` : 'بانتظار التسعير'}
                    </strong>
                  </div>
                </div>

                {/* Assign Technician Drawer */}
                {assigningFaultId === fault.id && (
                  <div className="p-3 bg-[#18181B] rounded-xl border border-emerald-800/40 mb-3">
                    <p className="text-xs font-bold text-emerald-300 mb-2">
                      اختر فني الصيانة المسؤول:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <select
                        value={selectedTech}
                        onChange={(e) => setSelectedTech(e.target.value)}
                        className="w-full sm:flex-1 sm:min-w-[160px] bg-[#121214] border border-[#27272A] text-white rounded-lg text-xs p-2 focus:outline-none"
                      >
                        <option value="">-- اختر الفني --</option>
                        {technicians.map((t) => (
                          <option key={t.id} value={t.name}>
                            {t.militaryRank ? `${t.militaryRank} ` : ''}
                            {t.name} ({t.roleTitleArabic})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAssignSubmit(fault.id)}
                        disabled={!selectedTech}
                        className="bg-emerald-700 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold disabled:opacity-50"
                      >
                        تعيين
                      </button>
                      <button
                        type="button"
                        onClick={() => setAssigningFaultId(null)}
                        className="bg-[#27272A] hover:bg-[#3F3F46] text-[#E4E4E7] px-2 py-1.5 rounded-lg text-xs"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#27272A]">
                <div className="flex flex-wrap items-center gap-1.5">
                  {hasPermission('canUpdateFaultStatus') && (
                    <>
                      {fault.status !== 'fixed' ? (
                        <>
                          {fault.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(fault, 'in_progress')}
                              className="bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 border border-amber-800/60 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors flex items-center gap-1"
                            >
                              <Wrench className="w-3.5 h-3.5 shrink-0" />
                              <span>بدء الإصلاح</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleStatusChange(fault, 'fixed')}
                            className="bg-emerald-700 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-xs transition-colors flex items-center gap-1 border border-emerald-600/30"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>اعتماد الإصلاح</span>
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(fault, 'in_progress')}
                          className="text-xs text-[#A1A1AA] hover:text-white hover:underline flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                          <span>إعادة فتح البلاغ</span>
                        </button>
                      )}
                    </>
                  )}

                  {hasPermission('canAssignFaults') && !fault.assignedTechnician && (
                    <button
                      type="button"
                      onClick={() => {
                        setAssigningFaultId(fault.id);
                        setSelectedTech(technicians[0]?.name || '');
                      }}
                      className="bg-[#18181B] hover:bg-[#202024] text-[#E4E4E7] border border-[#27272A] px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1"
                    >
                      <UserPlus className="w-3.5 h-3.5 shrink-0" />
                      <span>تعيين فني</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => viewVehicleDetail(fault.vehicleId)}
                    className="p-1.5 text-[#A1A1AA] hover:text-emerald-400 rounded-lg hover:bg-[#18181B]"
                    title="عرض المركبة"
                    aria-label="عرض المركبة"
                  >
                    <Car className="w-4 h-4" />
                  </button>
                  {hasPermission('canManageVehicles') && (
                    <button
                      type="button"
                      onClick={() => deleteFault(fault.id)}
                      className="p-1.5 text-[#A1A1AA] hover:text-rose-400 rounded-lg hover:bg-rose-950/40"
                      title="شطب البلاغ"
                      aria-label="شطب البلاغ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
