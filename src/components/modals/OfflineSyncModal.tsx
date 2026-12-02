import React from 'react';
import {
  AlertTriangle,
  Wrench,
  Calendar,
  BadgeCheck,
  Car,
  PlusCircle,
  RefreshCw,
  CloudOff,
  X,
  Clock,
  WifiOff,
  ListChecks,
  CheckCircle2,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const OfflineSyncModal: React.FC = () => {
  const {
    offlineSyncModalOpen,
    setOfflineSyncModalOpen,
    offlineQueue,
    isOnline,
    isSimulatingOffline,
    toggleSimulateOffline,
    isSyncing,
    triggerManualSync,
  } = useApp();

  if (!offlineSyncModalOpen) return null;

  const pendingCount = offlineQueue.filter((q) => q.status === 'pending' || q.status === 'failed').length;

  const getActionLabel = (type: string): { label: string; Icon: LucideIcon; color: string } => {
    switch (type) {
      case 'create_fault':
        return { label: 'تسجيل بلاغ عطل ميداني', Icon: AlertTriangle, color: 'text-amber-400' };
      case 'update_fault_status':
        return { label: 'تحديث حالة معالجة عطل', Icon: Wrench, color: 'text-blue-400' };
      case 'create_review':
        return { label: 'جدولة فحص دوري ميداني', Icon: Calendar, color: 'text-emerald-400' };
      case 'complete_review':
        return { label: 'اعتماد نتائج الفحص الميداني', Icon: BadgeCheck, color: 'text-emerald-400' };
      case 'update_vehicle_status':
        return { label: 'تعديل جاهزية مركبة', Icon: Car, color: 'text-purple-400' };
      case 'create_vehicle':
        return { label: 'إدراج مركبة جديدة', Icon: PlusCircle, color: 'text-cyan-400' };
      default:
        return { label: 'عملية ميدانية', Icon: RefreshCw, color: 'text-zinc-400' };
    }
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
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border shrink-0 ${
                isOnline
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
              }`}
            >
              {isOnline ? <RefreshCw className="w-5 h-5" /> : <CloudOff className="w-5 h-5" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-white font-['Cairo']">
                  مركز المزامنة الميدانية والعمل دون اتصال
                </h3>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold border shrink-0 whitespace-nowrap ${
                    isOnline
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {isOnline ? 'متصل بالشبكة المركزية' : 'الوضع الميداني (غير متصل)'}
                </span>
              </div>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                تخزين محلي مؤمن في الذاكرة الميدانية لضمان عدم ضياع أي بلاغ عسكري في الميدان
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOfflineSyncModalOpen(false)}
            className="p-1.5 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#18181B] transition-colors shrink-0"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 custom-scrollbar">
          {/* Status Banner */}
          <div className="p-4 rounded-xl bg-[#18181B] border border-[#27272A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 rounded-lg bg-[#0A0A0B] border border-[#27272A] text-zinc-300 shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white font-['Cairo']">
                  السجلات المعلقة بانتظار المزامنة: <span className="text-emerald-400">{pendingCount}</span>
                </p>
                <p className="text-xs text-[#A1A1AA]">
                  {pendingCount === 0
                    ? 'كافة العمليات الميدانية متطابقة ومزامنة مع القاعدة المركزية'
                    : 'توجد عمليات مسجلة محلياً في انتظار البث للمركز'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={triggerManualSync}
              disabled={isSyncing || pendingCount === 0}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all shrink-0 whitespace-nowrap ${
                isSyncing
                  ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
                  : pendingCount === 0
                  ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95 border border-emerald-500/40'
              }`}
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? 'جاري المزامنة المشفرة...' : 'مزامنة السجلات الآن'}</span>
            </button>
          </div>

          {/* Offline Mode Simulator Toggle */}
          <div className="p-4 rounded-xl bg-[#0A0A0B] border border-[#27272A] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <WifiOff className="w-5 h-5 text-amber-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold text-white font-['Cairo']">
                  اختبار ومحاكاة انقطاع الشبكة (Field Simulation)
                </p>
                <p className="text-xs text-[#A1A1AA]">
                  تفعيل الوضع الميداني المعزول لاختبار حفظ البلاغات والأعطال محلياً في وضع Offline
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={toggleSimulateOffline}
              aria-label="تبديل محاكاة انقطاع الشبكة"
              className={`flex items-center p-0.5 h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 focus:outline-none ${
                isSimulatingOffline ? 'justify-end bg-amber-600' : 'justify-start bg-[#27272A]'
              }`}
            >
              <span className="h-5 w-5 rounded-full bg-white shadow" />
            </button>
          </div>

          {/* Pending Queue List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#A1A1AA] flex items-center gap-2 font-['Cairo']">
              <ListChecks className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>طابور العمليات الميدانية المحلية (Local Storage & IndexedDB Queue)</span>
            </h4>

            {offlineQueue.length === 0 ? (
              <div className="text-center py-8 bg-[#18181B] rounded-xl border border-[#27272A] text-[#71717A] text-xs flex flex-col items-center justify-center gap-2">
                <CheckCircle2 className="w-8 h-8 text-zinc-600" />
                <span>لا توجد أي عمليات معلقة في الطابور الميداني</span>
              </div>
            ) : (
              <div className="space-y-2">
                {offlineQueue.map((item) => {
                  const meta = getActionLabel(item.actionType);
                  const IconComponent = meta.Icon;
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-[#18181B] border border-[#27272A] hover:border-emerald-500/30 transition-colors flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="w-8 h-8 rounded-lg bg-[#0A0A0B] border border-[#27272A] flex items-center justify-center shrink-0">
                          <IconComponent className={`w-4 h-4 ${meta.color}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-white truncate font-['Cairo']">
                            {meta.label}
                          </p>
                          <p className="text-[11px] text-[#A1A1AA] truncate">
                            بواسطة: {item.officerRank} {item.officerName} • {new Date(item.timestamp).toLocaleTimeString('ar-SA')}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30 whitespace-nowrap">
                          في انتظار المزامنة
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#27272A] bg-[#0A0A0B] flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#71717A]">بروتوكول الإسناد التكتيكي V3.0</span>
          <button
            type="button"
            onClick={() => setOfflineSyncModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-[#27272A] hover:bg-[#3F3F46] text-white text-xs font-bold transition-colors shrink-0"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
