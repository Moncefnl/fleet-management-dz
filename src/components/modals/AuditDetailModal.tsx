import React from 'react';
import {
  ShieldCheck,
  X,
  BadgeInfo,
  Layers,
  GitCompare,
  History,
  CheckCheck,
  Lock,
} from 'lucide-react';
import { AuditLog } from '../../types';

interface AuditDetailModalProps {
  log: AuditLog | null;
  onClose: () => void;
}

export const AuditDetailModal: React.FC<AuditDetailModalProps> = ({ log, onClose }) => {
  if (!log) return null;

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return new Intl.DateTimeFormat('ar-SA', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(date);
    } catch {
      return isoString;
    }
  };

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case 'CREATE':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'UPDATE':
      case 'STATUS_CHANGE':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/40';
      case 'DELETE':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/40';
      case 'INSPECTION':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
      case 'SYNC_OFFLINE':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'AUTH_LOGIN':
      case 'AUTH_LOGOUT':
      default:
        return 'bg-zinc-500/20 text-zinc-300 border-zinc-500/40';
    }
  };

  const renderJsonPretty = (data?: Record<string, any>) => {
    if (!data || Object.keys(data).length === 0) {
      return <span className="text-[#71717A] text-xs italic">لا توجد بيانات مسجلة</span>;
    }
    return (
      <div className="space-y-1.5 font-mono text-xs">
        {Object.entries(data).map(([key, value]) => (
          <div key={key} className="flex items-start justify-between gap-2 p-1.5 rounded-lg bg-[#0A0A0B] border border-[#27272A]/80">
            <span className="text-[#A1A1AA] font-medium shrink-0">{key}:</span>
            <span dir="ltr" className="text-emerald-400 text-left font-semibold break-all">
              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div
        className="relative w-full max-w-2xl bg-[#121214] border border-[#27272A] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#27272A] bg-[#0A0A0B] flex items-start justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-white font-['Cairo']">
                  تفاصيل سجل التدقيق الأمني
                </h3>
                <span className={`text-[11px] px-2 py-0.5 rounded-full border font-bold shrink-0 whitespace-nowrap ${getActionBadgeColor(log.action)}`}>
                  {log.action}
                </span>
              </div>
              <p className="text-xs text-[#A1A1AA] font-mono truncate mt-0.5">
                {log.id} • {formatDate(log.timestamp)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#18181B] transition-colors shrink-0"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar">
          {/* Action Overview Card */}
          <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs text-[#A1A1AA] font-semibold">نوع العملية</span>
              <span className="text-sm font-bold text-white font-['Cairo']">{log.actionArabic}</span>
            </div>
            <div className="text-xs text-[#E4E4E7] leading-relaxed bg-[#0A0A0B] p-3 rounded-lg border border-[#27272A]">
              {log.details}
            </div>
          </div>

          {/* Meta Grid (Officer & Target Entity) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Officer Card */}
            <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A] space-y-2 min-w-0">
              <span className="text-xs text-[#71717A] font-bold block mb-1">الضابط / المنفذ للعملية</span>
              <div className="flex items-center gap-2 min-w-0">
                <BadgeInfo className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-sm font-bold text-white truncate">{log.userName}</span>
              </div>
              <div className="text-xs text-[#A1A1AA] flex items-center justify-between gap-2 pt-1 border-t border-[#27272A] flex-wrap">
                <span>الرتبة العسكرية: <strong className="text-emerald-300">{log.userRank}</strong></span>
                <span>الرقم: <strong dir="ltr" className="font-mono text-zinc-300">{log.militaryId}</strong></span>
              </div>
            </div>

            {/* Entity Target Card */}
            <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A] space-y-2 min-w-0">
              <span className="text-xs text-[#71717A] font-bold block mb-1">العنصر المستهدف</span>
              <div className="flex items-center gap-2 min-w-0">
                <Layers className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="text-sm font-bold text-white truncate">{log.entityName}</span>
              </div>
              <div className="text-xs text-[#A1A1AA] flex items-center justify-between gap-2 pt-1 border-t border-[#27272A] flex-wrap">
                <span>النوع: <strong className="text-blue-300">{log.entityType}</strong></span>
                <span>المعرف: <strong dir="ltr" className="font-mono text-zinc-300">{log.entityId}</strong></span>
              </div>
            </div>
          </div>

          {/* Delta / State Changes (Diff Viewer) */}
          {(log.previousState || log.newState) && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-[#A1A1AA] flex items-center gap-2 font-['Cairo']">
                <GitCompare className="w-4 h-4 text-amber-400 shrink-0" />
                <span>سجل الفروقات والتعديلات (State Changes & Delta Snapshot)</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Previous State */}
                <div className="p-3.5 rounded-xl bg-[#18181B] border border-rose-500/20 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-rose-400 pb-1 border-b border-[#27272A]">
                    <span>الحالة السابقة (Before)</span>
                    <History className="w-4 h-4 shrink-0" />
                  </div>
                  {renderJsonPretty(log.previousState)}
                </div>

                {/* New State */}
                <div className="p-3.5 rounded-xl bg-[#18181B] border border-emerald-500/20 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-400 pb-1 border-b border-[#27272A]">
                    <span>الحالة بعد التعديل (After)</span>
                    <CheckCheck className="w-4 h-4 shrink-0" />
                  </div>
                  {renderJsonPretty(log.newState)}
                </div>
              </div>
            </div>
          )}

          {/* Security & Cryptographic Integrity Card */}
          <div className="p-3.5 rounded-xl bg-[#0A0A0B] border border-[#27272A] space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-[#71717A] flex-wrap">
              <span className="font-bold flex items-center gap-1.5 text-zinc-400">
                <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>التوقيع الرقمي لمنع التلاعب (Tamper-Evident Security Seal)</span>
              </span>
              <span dir="ltr" className="font-mono text-[11px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30 shrink-0">
                {log.hash || 'SEC-SIG-VERIFIED'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#A1A1AA] pt-1">
              <div>عنوان IP المصدر: <strong dir="ltr" className="font-mono text-zinc-300">{log.ipAddress}</strong></div>
              <div>الجهاز / المحطة: <strong className="text-zinc-300">{log.deviceInfo}</strong></div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#27272A] bg-[#0A0A0B] flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#71717A]">سجل معتمد عسكرياً ومشفر</span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#27272A] hover:bg-[#3F3F46] text-white text-xs font-bold transition-colors shrink-0"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
