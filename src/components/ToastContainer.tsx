import React from 'react';
import { Info, CheckCircle2, AlertCircle, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:right-auto sm:left-6 z-50 flex flex-col gap-2 pointer-events-none sm:max-w-sm sm:w-full">
      {toasts.map((toast) => {
        let bgClass = 'bg-[#18181B] text-white border-[#27272A]';
        let IconComponent = Info;
        let iconColor = 'text-blue-400';

        if (toast.type === 'success') {
          bgClass = 'bg-[#121214] text-white border-emerald-800/80 shadow-emerald-950/20';
          IconComponent = CheckCircle2;
          iconColor = 'text-emerald-400';
        } else if (toast.type === 'error') {
          bgClass = 'bg-[#121214] text-white border-rose-800/80 shadow-rose-950/20';
          IconComponent = AlertCircle;
          iconColor = 'text-rose-400';
        } else if (toast.type === 'warning') {
          bgClass = 'bg-[#121214] text-white border-amber-800/80 shadow-amber-950/20';
          IconComponent = AlertTriangle;
          iconColor = 'text-amber-400';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-2xl shadow-xl border flex items-center justify-between gap-3 text-xs font-semibold animate-in slide-in-from-bottom-4 duration-200 ${bgClass}`}
          >
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <IconComponent className={`w-4 h-4 shrink-0 ${iconColor}`} />
              <span className="text-[#E4E4E7] break-words min-w-0">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-[#71717A] hover:text-white p-1 shrink-0 rounded-lg"
              aria-label="إغلاق التنبيه"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
