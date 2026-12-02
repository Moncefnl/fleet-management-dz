import React, { useState } from 'react';
import { Palette, Database, Download, RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const SettingsView: React.FC = () => {
  const {
    isDarkMode,
    toggleDarkMode,
    resetAllData,
    showToast,
    vehicles,
    faults,
    reviews,
  } = useApp();

  const [confirmReset, setConfirmReset] = useState(false);

  const handleExportBackup = () => {
    const backupData = {
      vehicles,
      faults,
      reviews,
      timestamp: new Date().toISOString(),
      version: '2.4',
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fleet_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('تم تنزيل النسخة الاحتياطية بنجاح', 'success');
  };

  return (
    <div className="w-full max-w-4xl overflow-x-hidden space-y-4 sm:space-y-6 animate-in fade-in duration-200 mx-auto pb-8">
      <div>
        <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-['Cairo']">
          إعدادات النظام والنسخ الاحتياطي
        </h2>
        <p className="text-xs md:text-sm text-[#A1A1AA] mt-1 leading-relaxed">
          تخصيص المظهر، إدارة قواعد البيانات المحلية، وضبط تنبيهات الصيانة
        </p>
      </div>

      <div className="bg-[#121214] rounded-2xl p-4 sm:p-6 border border-[#27272A] shadow-xs space-y-5 sm:space-y-6 overflow-hidden">
        {/* Theme Settings */}
        <div>
          <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
            <Palette className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>المظهر ونمط العرض</span>
          </h3>
          <div className="flex items-center justify-between gap-3 p-3.5 sm:p-4 bg-[#18181B] rounded-xl border border-[#27272A] min-w-0">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white">الوضع الليلي الفاخر (Elegant Dark)</p>
              <p className="text-[11px] text-[#A1A1AA] mt-0.5 leading-relaxed">
                تفعيل السمة الداكنة المريحة للعينين في بيئات العمل
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={isDarkMode}
              aria-label="تبديل الوضع الليلي"
              onClick={toggleDarkMode}
              className={`w-12 h-6 rounded-full transition-colors p-0.5 flex items-center shrink-0 border border-[#27272A] ${
                isDarkMode ? 'justify-end bg-emerald-700' : 'justify-start bg-gray-700'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white block shadow-xs transition-all" />
            </button>
          </div>
        </div>

        {/* Data Persistence & Backup */}
        <div className="pt-4 border-t border-[#27272A]">
          <h3 className="font-bold text-sm text-white mb-3 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>البيانات والنسخ الاحتياطي</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            <div className="p-3.5 sm:p-4 bg-[#18181B] rounded-xl border border-[#27272A] flex flex-col justify-between gap-3 min-w-0">
              <div>
                <p className="text-xs font-bold text-white">تصدير نسخة احتياطية (JSON)</p>
                <p className="text-[11px] text-[#A1A1AA] mt-0.5 leading-relaxed">
                  حفظ نسخة كاملة من سجلات المركبات، الأعطال، والفحوصات الدورية محلياً.
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportBackup}
                className="bg-emerald-700 hover:bg-emerald-600 text-white py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-emerald-600/30"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>تنزيل النسخة الاحتياطية</span>
              </button>
            </div>

            <div className="p-3.5 sm:p-4 bg-[#18181B] rounded-xl border border-[#27272A] flex flex-col justify-between gap-3 min-w-0">
              <div>
                <p className="text-xs font-bold text-white">استعادة البيانات الافتراضية</p>
                <p className="text-[11px] text-[#A1A1AA] mt-0.5 leading-relaxed">
                  إعادة ضبط جميع السجلات وحالات الأسطول إلى العينة الأصلية المعتمدة.
                </p>
              </div>
              {confirmReset ? (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      resetAllData();
                      setConfirmReset(false);
                    }}
                    className="flex-1 bg-rose-700 hover:bg-rose-600 text-white py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-rose-600/30 whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                    <span>تأكيد إعادة الضبط</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-3 py-2 rounded-xl bg-[#27272A] hover:bg-[#3F3F46] text-white text-xs font-bold transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="bg-rose-700 hover:bg-rose-600 text-white py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-rose-600/30"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" />
                  <span>إعادة ضبط البيانات</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="pt-4 border-t border-[#27272A] text-xs text-[#71717A] space-y-1">
          <p>نظام إدارة المركبات والأعطال (Fleet Management System) - الإصدار 2.4.0</p>
          <p>يدعم اللغة العربية والاتجاه RTL مع مطابقة المعايير الفنية لإدارة الأساطيل ومظهر Elegant Dark.</p>
        </div>
      </div>
    </div>
  );
};
