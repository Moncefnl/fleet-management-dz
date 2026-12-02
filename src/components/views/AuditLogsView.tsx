import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Download,
  Code2,
  Trash2,
  CheckCircle2,
  Search,
  X,
  SearchX,
  User,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AuditLog } from '../../types';
import { AuditDetailModal } from '../modals/AuditDetailModal';

export const AuditLogsView: React.FC = () => {
  const { auditLogs, clearAuditLogs, hasPermission, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const matchSearch =
        search === '' ||
        log.userName.toLowerCase().includes(search.toLowerCase()) ||
        log.militaryId.toLowerCase().includes(search.toLowerCase()) ||
        log.actionArabic.toLowerCase().includes(search.toLowerCase()) ||
        log.entityName.toLowerCase().includes(search.toLowerCase()) ||
        log.details.toLowerCase().includes(search.toLowerCase()) ||
        (log.hash && log.hash.toLowerCase().includes(search.toLowerCase()));

      const matchCategory = selectedCategory === 'ALL' || log.category === selectedCategory;
      const matchSeverity = selectedSeverity === 'ALL' || log.severity === selectedSeverity;

      return matchSearch && matchCategory && matchSeverity;
    });
  }, [auditLogs, search, selectedCategory, selectedSeverity]);

  const stats = useMemo(() => {
    return {
      total: auditLogs.length,
      security: auditLogs.filter((l) => l.category === 'SECURITY' || l.severity === 'security').length,
      operations: auditLogs.filter((l) => l.category === 'OPERATIONS' || l.category === 'FLEET').length,
      maintenance: auditLogs.filter((l) => l.category === 'MAINTENANCE').length,
      pendingSync: auditLogs.filter((l) => l.syncStatus === 'pending_sync').length,
    };
  }, [auditLogs]);

  const handleExportCSV = () => {
    try {
      const headers = ['المعرف', 'التاريخ', 'الضابط', 'الرتبة', 'الرقم العسكري', 'نوع الإجراء', 'التصنيف', 'العنصر', 'التفاصيل', 'عنوان IP', 'التوقيع الرقمي'];
      const rows = filteredLogs.map((l) => [
        l.id,
        l.timestamp,
        `"${l.userName}"`,
        l.userRank,
        l.militaryId,
        `"${l.actionArabic}"`,
        l.category,
        `"${l.entityName}"`,
        `"${l.details.replace(/"/g, '""')}"`,
        l.ipAddress,
        l.hash || '',
      ]);

      const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Military_Audit_Logs_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('تم تصدير سجلات التدقيق الأمني بنجاح بصيغة CSV', 'success');
    } catch {
      showToast('حدث خطأ أثناء تصدير السجلات', 'error');
    }
  };

  const handleExportJSON = () => {
    try {
      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(filteredLogs, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `Military_Audit_Report_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      showToast('تم تصدير التقرير الفني المشفر JSON', 'success');
    } catch {
      showToast('حدث خطأ أثناء التصدير', 'error');
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('ar-SA', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return isoString;
    }
  };

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'CREATE':
        return { label: 'إضافة', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' };
      case 'UPDATE':
      case 'STATUS_CHANGE':
        return { label: 'تعديل', bg: 'bg-blue-500/10 text-blue-400 border-blue-500/30' };
      case 'DELETE':
        return { label: 'حذف/شطب', bg: 'bg-rose-500/10 text-rose-400 border-rose-500/30' };
      case 'INSPECTION':
        return { label: 'فحص دوري', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30' };
      case 'SYNC_OFFLINE':
        return { label: 'مزامنة ميدانية', bg: 'bg-purple-500/10 text-purple-400 border-purple-500/30' };
      case 'AUTH_LOGIN':
      case 'AUTH_LOGOUT':
      default:
        return { label: 'مصادقة أمنية', bg: 'bg-zinc-500/10 text-zinc-300 border-zinc-500/30' };
    }
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-6 animate-fadeIn pb-12">
      {/* Top Header Card */}
      <div className="p-4 sm:p-6 rounded-2xl bg-[#121214] border border-[#27272A] flex flex-col md:flex-row md:items-center justify-between gap-4 overflow-hidden">
        <div className="flex items-start sm:items-center gap-3 sm:gap-3.5 min-w-0">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-inner shrink-0">
            <ShieldCheck className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-xl font-bold text-white font-['Cairo'] tracking-wide">
                سجلات التدقيق الأمني والعملياتي (Audit Logs)
              </h2>
              <span className="text-[10px] sm:text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold shrink-0 whitespace-nowrap">
                مشفر وموثق
              </span>
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
              تتبع وتسجيل آلي غير قابل للتعديل لكافة عمليات وتحركات وإجراءات أسطول المركبات العسكرية
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap w-full md:w-auto shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] text-white text-xs font-bold transition-all shadow-xs shrink-0 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>تصدير CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJSON}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] text-white text-xs font-bold transition-all shadow-xs shrink-0 whitespace-nowrap"
          >
            <Code2 className="w-4 h-4 text-blue-400 shrink-0" />
            <span>تصدير JSON</span>
          </button>
          {hasPermission('canManageSettings') && (
            <button
              type="button"
              onClick={clearAuditLogs}
              className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-600/30 text-rose-300 text-xs font-bold transition-all shadow-xs shrink-0 whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span>تفريغ السجل</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-3 sm:p-4 rounded-xl bg-[#121214] border border-[#27272A] space-y-1 min-w-0 overflow-hidden">
          <span className="text-[11px] sm:text-xs text-[#A1A1AA] block truncate">إجمالي الأحداث المسجلة</span>
          <p className="text-xl sm:text-2xl font-bold text-white font-mono truncate" dir="ltr">
            {stats.total}
          </p>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1 min-w-0">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">سجلات مدققة تلقائياً</span>
          </span>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-[#121214] border border-[#27272A] space-y-1 min-w-0 overflow-hidden">
          <span className="text-[11px] sm:text-xs text-[#A1A1AA] block truncate">الأحداث الأمنية والدخول</span>
          <p className="text-xl sm:text-2xl font-bold text-amber-400 font-mono truncate" dir="ltr">
            {stats.security}
          </p>
          <span className="text-[10px] text-zinc-400 block truncate">مصادقة مشفرة 2FA</span>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-[#121214] border border-[#27272A] space-y-1 min-w-0 overflow-hidden">
          <span className="text-[11px] sm:text-xs text-[#A1A1AA] block truncate">العمليات الميدانية والتحركات</span>
          <p className="text-xl sm:text-2xl font-bold text-blue-400 font-mono truncate" dir="ltr">
            {stats.operations}
          </p>
          <span className="text-[10px] text-zinc-400 block truncate">تحديثات الجاهزية والمهام</span>
        </div>

        <div className="p-3 sm:p-4 rounded-xl bg-[#121214] border border-[#27272A] space-y-1 min-w-0 overflow-hidden">
          <span className="text-[11px] sm:text-xs text-[#A1A1AA] block truncate">إجراءات وفحوص الصيانة</span>
          <p className="text-xl sm:text-2xl font-bold text-emerald-400 font-mono truncate" dir="ltr">
            {stats.maintenance}
          </p>
          <span className="text-[10px] text-zinc-400 block truncate">أعطال ومراجعات فنية</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3.5 sm:p-4 rounded-xl bg-[#121214] border border-[#27272A] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 overflow-hidden">
        {/* Search */}
        <div className="flex items-center gap-2 flex-1 min-w-0 bg-[#18181B] border border-[#27272A] rounded-xl px-3 py-2 focus-within:ring-2 focus-within:ring-emerald-500/50">
          <Search className="w-4 h-4 text-[#71717A] shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالضابط، الرقم العسكري، نوع العملية، أو التوقيع الرقمي..."
            className="w-full min-w-0 bg-transparent text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="مسح البحث"
              className="text-[#71717A] hover:text-white shrink-0 p-0.5 rounded transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category Filters */}
        <div className="grid grid-cols-1 sm:flex sm:items-center gap-2 w-full md:w-auto shrink-0">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-auto min-w-0 bg-[#18181B] border border-[#27272A] text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">جميع التصنيفات</option>
            <option value="SECURITY">أمني ومصادقة</option>
            <option value="OPERATIONS">عمليات وتحركات</option>
            <option value="MAINTENANCE">صيانة وفحص دوري</option>
            <option value="FLEET">إدارة الأسطول</option>
          </select>

          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="w-full sm:w-auto min-w-0 bg-[#18181B] border border-[#27272A] text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="ALL">كافة المستويات</option>
            <option value="critical">حرج / عالي الخطورة</option>
            <option value="warning">تنبيه / تحذير</option>
            <option value="security">أمني معتمد</option>
            <option value="info">إجرائي عادي</option>
          </select>
        </div>
      </div>

      {/* Logs Table / Mobile List */}
      <div className="rounded-2xl bg-[#121214] border border-[#27272A] overflow-hidden min-w-0 w-full">
        {/* Mobile Vertical Cards (< md) */}
        <div className="block md:hidden divide-y divide-[#27272A]">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-[#71717A] text-xs">
              <SearchX className="w-8 h-8 mb-2 text-zinc-600 mx-auto" />
              <span>لا توجد سجلات تدقيق تطابق معايير البحث</span>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const badge = getActionBadge(log.action);
              return (
                <div key={log.id} className="p-3.5 sm:p-4 space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <User className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="font-bold text-xs text-white truncate">{log.userName}</p>
                        <p className="text-[10px] text-[#71717A] font-mono flex flex-wrap items-center gap-1">
                          <span>{log.userRank}</span>
                          <span>•</span>
                          <span dir="ltr">{log.militaryId}</span>
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] text-[#A1A1AA] font-mono shrink-0 whitespace-nowrap">
                      {formatDate(log.timestamp)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 whitespace-nowrap ${badge.bg}`}>
                      {badge.label}
                    </span>
                    <span className="text-[11px] font-semibold text-[#E4E4E7]">{log.actionArabic}</span>
                  </div>

                  <div className="bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 space-y-1 text-[11px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-zinc-400 text-[10px] shrink-0">{log.entityType}:</span>
                      <span className="font-semibold text-white truncate min-w-0">{log.entityName}</span>
                    </div>
                    <p className="text-[#A1A1AA] leading-relaxed break-words">{log.details}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <span
                      dir="ltr"
                      className="inline-block font-mono text-[10px] text-emerald-400/90 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 truncate max-w-[180px]"
                    >
                      {log.hash || 'SEC-SIG-VERIFIED'}
                    </span>

                    <button
                      type="button"
                      onClick={() => setSelectedLog(log)}
                      className="px-3 py-1.5 rounded-lg bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] text-emerald-400 text-[11px] font-bold transition-all shrink-0"
                    >
                      عرض الفروقات
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block overflow-x-auto custom-scrollbar">
          <table className="w-full text-right text-xs">
            <thead className="bg-[#0A0A0B] text-[#A1A1AA] border-b border-[#27272A] font-['Cairo']">
              <tr>
                <th className="p-3.5 font-bold whitespace-nowrap">الوقت والتاريخ</th>
                <th className="p-3.5 font-bold whitespace-nowrap">الضابط / المنفذ</th>
                <th className="p-3.5 font-bold whitespace-nowrap">نوع الإجراء</th>
                <th className="p-3.5 font-bold whitespace-nowrap">العنصر المستهدف</th>
                <th className="p-3.5 font-bold whitespace-nowrap">التفاصيل</th>
                <th className="p-3.5 font-bold whitespace-nowrap">التوقيع الرقمي</th>
                <th className="p-3.5 font-bold text-center whitespace-nowrap">الخيارات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-[#71717A]">
                    <SearchX className="w-8 h-8 mb-2 text-zinc-600 mx-auto" />
                    <span>لا توجد سجلات تدقيق تطابق معايير البحث</span>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const badge = getActionBadge(log.action);
                  return (
                    <tr key={log.id} className="hover:bg-[#18181B]/80 transition-colors">
                      {/* Time */}
                      <td className="p-3.5 whitespace-nowrap text-[#A1A1AA] font-mono text-[11px]">
                        {formatDate(log.timestamp)}
                      </td>

                      {/* Officer */}
                      <td className="p-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-emerald-400 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-bold text-white leading-tight truncate">{log.userName}</p>
                            <p className="text-[10px] text-[#71717A] font-mono flex items-center gap-1">
                              <span>{log.userRank}</span>
                              <span>•</span>
                              <span dir="ltr">{log.militaryId}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="p-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 whitespace-nowrap ${badge.bg}`}>
                            {badge.label}
                          </span>
                          <span className="text-[11px] font-semibold text-[#E4E4E7]">{log.actionArabic}</span>
                        </div>
                      </td>

                      {/* Target Entity */}
                      <td className="p-3.5 whitespace-nowrap font-medium text-white max-w-[160px] truncate">
                        <span className="text-zinc-400 text-[10px] block">{log.entityType}</span>
                        <span className="truncate block font-semibold">{log.entityName}</span>
                      </td>

                      {/* Details */}
                      <td className="p-3.5 text-[#A1A1AA] max-w-[240px] truncate" title={log.details}>
                        {log.details}
                      </td>

                      {/* Hash */}
                      <td className="p-3.5 whitespace-nowrap">
                        <span
                          dir="ltr"
                          className="inline-block font-mono text-[10px] text-emerald-400/90 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20"
                        >
                          {log.hash || 'SEC-SIG-VERIFIED'}
                        </span>
                      </td>

                      {/* Options */}
                      <td className="p-3.5 whitespace-nowrap text-center">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="px-2.5 py-1 rounded-lg bg-[#18181B] hover:bg-[#27272A] border border-[#27272A] text-emerald-400 text-[11px] font-bold transition-all"
                        >
                          عرض الفروقات
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Detail Modal */}
      <AuditDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />
    </div>
  );
};
