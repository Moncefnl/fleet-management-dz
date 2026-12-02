import React, { useState, useMemo } from 'react';
import {
  Table,
  LayoutGrid,
  Plus,
  Search,
  X,
  Car,
  Eye,
  AlertTriangle,
  Pencil,
  Trash2,
  ArrowLeft,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Vehicle, VehicleStatus } from '../../types';

export const VehiclesView: React.FC = () => {
  const {
    vehicles,
    faults,
    deleteVehicle,
    viewVehicleDetail,
    setVehicleModalOpen,
    setEditingVehicle,
    setFaultModalOpen,
    setPresetVehicleForFault,
    searchQuery,
    setSearchQuery,
    hasPermission,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'name' | 'health' | 'mileage' | 'nextReview'>('nextReview');

  // Filter and Search
  const filteredVehicles = useMemo(() => {
    return vehicles
      .filter((v) => {
        // Status filter
        if (activeFilter === 'active' && v.status !== 'active') return false;
        if (activeFilter === 'needs_maintenance' && v.status !== 'needs_maintenance') return false;
        if (activeFilter === 'in_service' && v.status !== 'in_service') return false;
        if (activeFilter === 'review_due' && v.status !== 'review_due') return false;
        if (activeFilter === 'review_overdue' && v.status !== 'review_overdue') return false;
        if (activeFilter === 'pending_sync' && !v.pendingSync) return false;

        // Text search
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return (
          v.name.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.plateNumber.toLowerCase().includes(q) ||
          v.plateEnglish.toLowerCase().includes(q) ||
          v.driverName.toLowerCase().includes(q) ||
          v.vin.toLowerCase().includes(q) ||
          (v.department && v.department.toLowerCase().includes(q)) ||
          (v.unit && v.unit.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name, 'ar');
        if (sortBy === 'health') return b.healthScore - a.healthScore;
        if (sortBy === 'mileage') return b.mileage - a.mileage;
        if (sortBy === 'nextReview') return a.nextReviewDate.localeCompare(b.nextReviewDate);
        return 0;
      });
  }, [vehicles, activeFilter, searchQuery, sortBy]);

  const handleEdit = (v: Vehicle, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasPermission('canManageVehicles')) return;
    setEditingVehicle(v);
    setVehicleModalOpen(true);
  };

  const handleAddFaultForVehicle = (v: Vehicle, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasPermission('canCreateFaults')) return;
    setPresetVehicleForFault(v);
    setFaultModalOpen(true);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasPermission('canManageVehicles')) return;
    deleteVehicle(id);
    setDeleteConfirmId(null);
  };

  const getStatusBadge = (status: VehicleStatus) => {
    switch (status) {
      case 'active':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/70 text-emerald-300 border border-emerald-800/50 shrink-0 whitespace-nowrap">
            جاهزية قتالية عالية
          </span>
        );
      case 'needs_maintenance':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950/70 text-amber-300 border border-amber-800/50 shrink-0 whitespace-nowrap">
            تحتاج صيانة
          </span>
        );
      case 'in_service':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-950/70 text-blue-300 border border-blue-800/50 shrink-0 whitespace-nowrap">
            في ورشة الصيانة
          </span>
        );
      case 'review_overdue':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-950/70 text-rose-300 border border-rose-800/50 shrink-0 whitespace-nowrap">
            فحص متأخر
          </span>
        );
      case 'review_due':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-950/70 text-purple-300 border border-purple-800/50 shrink-0 whitespace-nowrap">
            مراجعة قريبة
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#27272A] text-[#E4E4E7] border border-[#3F3F46] shrink-0 whitespace-nowrap">
            في الخدمة
          </span>
        );
    }
  };

  const getVehicleFaultsText = (vehicleId: string) => {
    const vFaults = faults.filter((f) => f.vehicleId === vehicleId && f.status !== 'fixed');
    if (vFaults.length === 0) return <span className="text-[#71717A] font-mono">0 أعطال</span>;
    return (
      <span
        className="text-rose-400 font-semibold cursor-pointer hover:underline"
        title={vFaults.map((f) => f.title).join(', ')}
      >
        {vFaults[0].title} {vFaults.length > 1 && `(+${vFaults.length - 1})`}
      </span>
    );
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-6 animate-fadeIn pb-12">
      {/* Header & Main Add Button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#121214] p-4 sm:p-6 rounded-2xl border border-[#27272A] shadow-xs overflow-hidden">
        <div className="min-w-0 flex-1 w-full">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800/60 text-emerald-300 shrink-0">
              سجل العتاد والآليات
            </span>
            <span className="text-xs text-[#71717A] hidden xs:inline">•</span>
            <span className="text-xs text-[#A1A1AA]">تتبع الجاهزية والتحركات الميدانية</span>
          </div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-white font-['Cairo']">
            سجل أسطول المركبات والآليات ({filteredVehicles.length})
          </h2>
          <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
            إدارة بيانات المركبات التكتيكية، متابعة السائقين والعهد، وجدولة الصيانات الدورية.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end shrink-0">
          {/* View switcher */}
          <div className="flex items-center bg-[#18181B] p-1 rounded-xl border border-[#27272A] shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'table' ? 'bg-[#27272A] text-emerald-400 shadow-xs' : 'text-[#71717A] hover:text-white'
              }`}
              title="عرض الجدول"
              aria-label="عرض الجدول"
            >
              <Table className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all ${
                viewMode === 'grid' ? 'bg-[#27272A] text-emerald-400 shadow-xs' : 'text-[#71717A] hover:text-white'
              }`}
              title="عرض البطاقات"
              aria-label="عرض البطاقات"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          {hasPermission('canManageVehicles') && (
            <button
              type="button"
              id="add-vehicle-top-btn"
              onClick={() => {
                setEditingVehicle(null);
                setVehicleModalOpen(true);
              }}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 border border-emerald-600/30 whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>إدراج مركبة تكتيكية</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Pills & Search Section */}
      <div className="bg-[#121214] rounded-2xl shadow-xs p-3.5 sm:p-4 border border-[#27272A] flex flex-col xl:flex-row gap-3.5 sm:gap-4 justify-between items-stretch xl:items-center overflow-hidden">
        {/* Pills */}
        <div className="flex flex-wrap gap-1.5 sm:gap-2 min-w-0">
          {[
            { id: 'all', label: 'جميع المركبات' },
            { id: 'active', label: 'جاهزية عالية' },
            { id: 'needs_maintenance', label: 'تحتاج صيانة' },
            { id: 'in_service', label: 'في الورشة' },
            { id: 'review_due', label: 'فحص قريب' },
            { id: 'review_overdue', label: 'فحص متأخر' },
            { id: 'pending_sync', label: 'سجلات الميدان (Pending Sync)' },
          ].map((pill) => (
            <button
              type="button"
              key={pill.id}
              onClick={() => setActiveFilter(pill.id)}
              className={`px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all whitespace-nowrap max-w-full truncate ${
                activeFilter === pill.id
                  ? 'bg-emerald-700 text-white shadow-xs border border-emerald-600/50'
                  : 'bg-[#18181B] text-[#A1A1AA] border border-[#27272A] hover:bg-[#202024] hover:text-white'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {/* Search & Sort */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0 min-w-0">
          <div className="flex items-center gap-2 bg-[#18181B] border border-[#27272A] rounded-xl px-3 py-2 sm:py-1.5 w-full sm:w-64 min-w-0 focus-within:ring-2 focus-within:ring-emerald-500/50">
            <Search className="w-4 h-4 text-[#71717A] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث باللوحة أو السائق أو الطراز..."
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

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full sm:w-auto min-w-0 bg-[#18181B] border border-[#27272A] rounded-xl px-3 py-2 sm:py-1.5 text-xs text-[#E4E4E7] focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          >
            <option value="nextReview">ترتيب حسب: موعد الفحص القادم</option>
            <option value="name">ترتيب حسب: مسمى الآلية</option>
            <option value="health">ترتيب حسب: مؤشر الجاهزية (%)</option>
            <option value="mileage">ترتيب حسب: عداد الكيلومترات</option>
          </select>
        </div>
      </div>

      {/* Main Vehicles Table or Cards Grid */}
      {viewMode === 'table' ? (
        <div className="bg-[#121214] rounded-2xl shadow-xs border border-[#27272A] overflow-hidden min-w-0 w-full">
          {/* Mobile Vertical Cards (< md) */}
          <div className="block md:hidden divide-y divide-[#27272A]">
            {filteredVehicles.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-[#71717A]">
                <Car className="w-10 h-10 mx-auto mb-2 text-[#71717A]" />
                لا توجد مركبات مطابقة لمعايير التصفية الحالية
              </div>
            ) : (
              filteredVehicles.map((v) => (
                <div
                  key={v.id}
                  onClick={() => viewVehicleDetail(v.id)}
                  className="p-3.5 sm:p-4 space-y-3 hover:bg-[#18181B]/70 transition-colors cursor-pointer"
                >
                  {/* Top Row: Thumbnail + Name/Model + Status Badge */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-11 h-11 rounded-xl bg-[#18181B] flex items-center justify-center shrink-0 border border-[#27272A] overflow-hidden">
                        {v.image ? (
                          <img src={v.image} alt={v.name} className="w-full h-full object-cover" />
                        ) : (
                          <Car className="w-5 h-5 text-emerald-400" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h3 className="font-bold text-sm text-white truncate">{v.name}</h3>
                          {v.pendingSync && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                              ميداني
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#A1A1AA] truncate">{v.model}</p>
                      </div>
                    </div>
                    <div className="shrink-0">{getStatusBadge(v.status)}</div>
                  </div>

                  {/* Specs & Dates Grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-[#18181B] border border-[#27272A] rounded-xl p-2.5">
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">رقم اللوحة</span>
                      <span className="font-mono font-bold text-[#E4E4E7] truncate block">{v.plateNumber}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">حامل العهدة (السائق)</span>
                      <span className="font-semibold text-[#E4E4E7] truncate block">{v.driverName}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">آخر فحص</span>
                      <span dir="ltr" className="text-[#A1A1AA] font-mono inline-block">
                        {v.lastReviewDate}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">الفحص القادم</span>
                      <span
                        dir="ltr"
                        className={`font-bold font-mono inline-block ${
                          v.status === 'review_overdue' ? 'text-rose-400' : 'text-[#E4E4E7]'
                        }`}
                      >
                        {v.nextReviewDate}
                      </span>
                    </div>
                    <div className="col-span-2 pt-1.5 border-t border-[#27272A] flex items-center justify-between gap-2 min-w-0">
                      <span className="text-[#71717A] text-[10px] shrink-0">الأعطال النشطة:</span>
                      <span className="truncate text-left min-w-0">{getVehicleFaultsText(v.id)}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        viewVehicleDetail(v.id);
                      }}
                      className="flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] text-emerald-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-4 h-4 shrink-0" />
                      <span>الملف الفني</span>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {hasPermission('canCreateFaults') && (
                        <button
                          type="button"
                          onClick={(e) => handleAddFaultForVehicle(v, e)}
                          className="p-2 text-[#A1A1AA] hover:text-amber-400 bg-[#18181B] hover:bg-amber-950/40 border border-[#27272A] rounded-xl transition-colors"
                          title="تسجيل عطل ميداني"
                          aria-label="تسجيل عطل ميداني"
                        >
                          <AlertTriangle className="w-4 h-4" />
                        </button>
                      )}
                      {hasPermission('canManageVehicles') && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => handleEdit(v, e)}
                            className="p-2 text-[#A1A1AA] hover:text-emerald-400 bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] rounded-xl transition-colors"
                            title="تعديل البيانات"
                            aria-label="تعديل البيانات"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteConfirmId(v.id);
                            }}
                            className="p-2 text-[#A1A1AA] hover:text-rose-400 bg-[#18181B] hover:bg-rose-950/40 border border-[#27272A] rounded-xl transition-colors"
                            title="شطب الآلية"
                            aria-label="شطب الآلية"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Desktop Table (>= md) */}
          <div className="hidden md:block overflow-x-auto custom-scrollbar">
            <table className="w-full text-right min-w-[950px] text-xs">
              <thead className="bg-[#18181B] text-[#A1A1AA] font-bold border-b border-[#27272A]">
                <tr>
                  <th className="py-3.5 px-4">المركبة والنوع</th>
                  <th className="py-3.5 px-4">رقم اللوحة</th>
                  <th className="py-3.5 px-4">حامل العهدة (السائق)</th>
                  <th className="py-3.5 px-4">حالة الجاهزية</th>
                  <th className="py-3.5 px-4">الأعطال النشطة</th>
                  <th className="py-3.5 px-4">آخر فحص</th>
                  <th className="py-3.5 px-4">الفحص القادم</th>
                  <th className="py-3.5 px-4 text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272A]">
                {filteredVehicles.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-[#71717A]">
                      <Car className="w-10 h-10 mx-auto mb-2 text-[#71717A]" />
                      لا توجد مركبات مطابقة لمعايير التصفية الحالية
                    </td>
                  </tr>
                ) : (
                  filteredVehicles.map((v) => (
                    <tr
                      key={v.id}
                      onClick={() => viewVehicleDetail(v.id)}
                      className="hover:bg-[#18181B] transition-colors cursor-pointer group"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[#18181B] flex items-center justify-center shrink-0 border border-[#27272A] overflow-hidden">
                            {v.image ? (
                              <img src={v.image} alt={v.name} className="w-full h-full object-cover" />
                            ) : (
                              <Car className="w-5 h-5 text-emerald-400" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold text-white truncate">{v.name}</p>
                              {v.pendingSync && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                                  ميداني
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-[#A1A1AA] truncate">{v.model}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-[#E4E4E7] whitespace-nowrap">
                        {v.plateNumber}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-[#27272A] text-emerald-300 flex items-center justify-center font-bold text-[10px] shrink-0">
                            {v.driverName.charAt(0)}
                          </div>
                          <span className="text-[#E4E4E7] font-medium whitespace-nowrap">{v.driverName}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">{getStatusBadge(v.status)}</td>

                      <td className="py-3 px-4">{getVehicleFaultsText(v.id)}</td>

                      <td dir="ltr" className="py-3 px-4 text-[#A1A1AA] text-right whitespace-nowrap">
                        {v.lastReviewDate}
                      </td>

                      <td dir="ltr" className="py-3 px-4 font-bold text-right whitespace-nowrap">
                        <span className={v.status === 'review_overdue' ? 'text-rose-400' : 'text-[#E4E4E7]'}>
                          {v.nextReviewDate}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              viewVehicleDetail(v.id);
                            }}
                            className="p-1.5 text-[#A1A1AA] hover:text-emerald-400 hover:bg-[#27272A] rounded-lg transition-colors"
                            title="الملف الفني"
                            aria-label="الملف الفني"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {hasPermission('canCreateFaults') && (
                            <button
                              type="button"
                              onClick={(e) => handleAddFaultForVehicle(v, e)}
                              className="p-1.5 text-[#A1A1AA] hover:text-amber-400 hover:bg-amber-950/40 rounded-lg transition-colors"
                              title="تسجيل عطل ميداني"
                              aria-label="تسجيل عطل ميداني"
                            >
                              <AlertTriangle className="w-4 h-4" />
                            </button>
                          )}
                          {hasPermission('canManageVehicles') && (
                            <>
                              <button
                                type="button"
                                onClick={(e) => handleEdit(v, e)}
                                className="p-1.5 text-[#A1A1AA] hover:text-emerald-400 hover:bg-[#27272A] rounded-lg transition-colors"
                                title="تعديل البيانات"
                                aria-label="تعديل البيانات"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteConfirmId(v.id);
                                }}
                                className="p-1.5 text-[#A1A1AA] hover:text-rose-400 hover:bg-rose-950/40 rounded-lg transition-colors"
                                title="شطب الآلية"
                                aria-label="شطب الآلية"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Bento Cards Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredVehicles.length === 0 ? (
            <div className="col-span-full bg-[#121214] p-10 rounded-2xl text-center border border-[#27272A] text-xs text-[#71717A]">
              <Car className="w-10 h-10 mx-auto mb-2 text-[#71717A]" />
              لا توجد مركبات مطابقة لمعايير التصفية الحالية
            </div>
          ) : (
            filteredVehicles.map((v) => (
              <div
                key={v.id}
                onClick={() => viewVehicleDetail(v.id)}
                className="bg-[#121214] rounded-2xl p-3.5 sm:p-4 shadow-xs border border-[#27272A] hover:border-gray-700 transition-all cursor-pointer flex flex-col justify-between group relative overflow-hidden min-w-0"
              >
                {v.pendingSync && (
                  <div className="absolute top-0 left-0 bg-amber-500 text-black text-[10px] font-black px-2.5 py-0.5 rounded-br-lg">
                    ميداني
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-[#18181B] overflow-hidden shrink-0 border border-[#27272A]">
                        {v.image ? (
                          <img src={v.image} alt={v.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Car className="w-5 h-5 text-emerald-400" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-bold text-sm sm:text-base text-white group-hover:text-emerald-400 transition-colors truncate">
                          {v.name}
                        </h3>
                        <p className="text-xs text-[#A1A1AA] truncate">{v.model}</p>
                      </div>
                    </div>
                    {getStatusBadge(v.status)}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs py-2.5 border-y border-[#27272A] my-2.5">
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">اللوحة:</span>
                      <span className="font-mono font-bold text-[#E4E4E7] truncate block">{v.plateNumber}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">السائق:</span>
                      <span className="font-semibold text-[#E4E4E7] truncate block">{v.driverName}</span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">نسبة الجاهزية:</span>
                      <span dir="ltr" className="font-bold text-emerald-400 inline-block">
                        {v.healthScore}%
                      </span>
                    </div>
                    <div className="min-w-0">
                      <span className="text-[#71717A] block text-[10px]">الفحص القادم:</span>
                      <span dir="ltr" className="font-semibold text-[#E4E4E7] inline-block">
                        {v.nextReviewDate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center gap-2 pt-2">
                  <span className="text-[11px] text-[#71717A] truncate min-w-0">
                    {v.unit || v.department || 'العمليات الميدانية'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {hasPermission('canManageVehicles') && (
                      <button
                        type="button"
                        onClick={(e) => handleEdit(v, e)}
                        className="p-1 text-[#A1A1AA] hover:text-emerald-400 rounded-md"
                        title="تعديل"
                        aria-label="تعديل"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        viewVehicleDetail(v.id);
                      }}
                      className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>تفاصيل</span>
                      <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="bg-[#121214] p-4 sm:p-6 rounded-2xl max-w-sm w-full border border-[#27272A] shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-950/60 border border-rose-800/60 text-rose-400 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-white font-['Cairo']">شطب الآلية من سجل الخدمة</h3>
            <p className="text-xs text-[#A1A1AA]">
              سيتم توثيق عملية الشطب في سجلات التدقيق الأمني ولن يمكن التراجع عنها.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={(e) => handleDelete(deleteConfirmId, e)}
                className="flex-1 bg-rose-700 hover:bg-rose-600 text-white py-2 rounded-xl text-xs font-bold border border-rose-600/30"
              >
                تأكيد الشطب
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 bg-[#18181B] hover:bg-[#202024] text-[#E4E4E7] py-2 rounded-xl text-xs font-bold border border-[#27272A]"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
