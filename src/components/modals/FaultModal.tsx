import React, { useState, useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FaultSeverity, FaultStatus } from '../../types';

export const FaultModal: React.FC = () => {
  const {
    faultModalOpen,
    setFaultModalOpen,
    presetVehicleForFault,
    vehicles,
    addFault,
    currentUser,
    users,
  } = useApp();

  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState<FaultSeverity>('high');
  const [status, setStatus] = useState<FaultStatus>('pending');
  const [assignedTechnician, setAssignedTechnician] = useState('');
  const [cost, setCost] = useState<number>(0);

  const technicians = users.filter(
    (u) =>
      u.role === 'technician' ||
      u.role === 'fleet_manager' ||
      u.role === 'maintenance_tech' ||
      u.role === 'operations_officer'
  );

  useEffect(() => {
    if (presetVehicleForFault) {
      setSelectedVehicleId(presetVehicleForFault.id);
    } else if (vehicles.length > 0 && !selectedVehicleId) {
      setSelectedVehicleId(vehicles[0].id);
    }
  }, [presetVehicleForFault, vehicles, faultModalOpen]);

  if (!faultModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !selectedVehicleId) return;

    const targetVehicle = vehicles.find((v) => v.id === selectedVehicleId);
    if (!targetVehicle) return;

    addFault({
      vehicleId: targetVehicle.id,
      vehicleName: targetVehicle.name,
      plateNumber: targetVehicle.plateNumber,
      title,
      description: description || 'تم تسجيل البلاغ بواسطة ' + currentUser.name,
      severity,
      status,
      reportedBy: currentUser.name,
      assignedTechnician: assignedTechnician || undefined,
      cost: cost > 0 ? Number(cost) : undefined,
    });

    setTitle('');
    setDescription('');
    setCost(0);
    setFaultModalOpen(false);
  };

  return (
    <div
      id="fault-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs"
    >
      <div className="bg-[#121214] rounded-2xl shadow-2xl border border-[#27272A] p-4 sm:p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto custom-scrollbar text-right">
        {/* Header */}
        <div className="flex justify-between items-start gap-3 pb-3 mb-4 border-b border-[#27272A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-950/70 border border-rose-800/60 text-rose-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white font-['Cairo'] truncate">
                تسجيل بلاغ عطل / طلب صيانة
              </h3>
              <p className="text-xs text-[#A1A1AA]">توثيق المشكلة الفنية وتوجيهها لفرق الصيانة</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFaultModalOpen(false)}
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
              اختر المركبة المتضررة *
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

          {/* Fault Title */}
          <div>
            <label className="font-semibold text-[#E4E4E7] block mb-1">
              عنوان العطل أو المشكلة *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: تسريب زيت المحرك / ضعف في الفرامل الأمامية"
              required
              className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white placeholder-[#71717A] focus:ring-2 focus:ring-rose-500/50 focus:outline-none"
            />
          </div>

          {/* Severity & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                درجة الخطورة
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as FaultSeverity)}
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
              >
                <option value="critical">حرجة / طارئة (توقف فوري)</option>
                <option value="high">أولوية عالية</option>
                <option value="medium">أولوية متوسطة</option>
                <option value="low">أولوية منخفضة</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                الحالة المبدئية
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as FaultStatus)}
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
              >
                <option value="pending">بانتظار الإجراء (Pending)</option>
                <option value="in_progress">قيد الإصلاح (In Progress)</option>
                <option value="fixed">تم الإصلاح (Fixed)</option>
              </select>
            </div>
          </div>

          {/* Assign Tech */}
          <div>
            <label className="font-semibold text-[#E4E4E7] block mb-1">
              تعيين فني الصيانة (اختياري)
            </label>
            <select
              value={assignedTechnician}
              onChange={(e) => setAssignedTechnician(e.target.value)}
              className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
            >
              <option value="">-- بدون تعيين فوري --</option>
              {technicians.map((t) => (
                <option key={t.id} value={t.name}>
                  {t.name} ({t.roleTitleArabic})
                </option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="font-semibold text-[#E4E4E7] block mb-1">
              تفاصيل وملاحظات العطل
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اكتب وصفاً دقيقاً للأعراض ومكان العطل..."
              className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white placeholder-[#71717A] focus:outline-none"
            />
          </div>

          {/* Cost */}
          <div>
            <label className="font-semibold text-[#E4E4E7] block mb-1">
              التكلفة التقديرية للإصلاح (دينار جزائري / دج)
            </label>
            <input
              type="number"
              dir="ltr"
              value={cost}
              onChange={(e) => setCost(Number(e.target.value))}
              placeholder="0"
              className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 font-mono text-white placeholder-[#71717A] text-left focus:outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row gap-2 pt-3 border-t border-[#27272A]">
            <button
              type="button"
              onClick={() => setFaultModalOpen(false)}
              className="bg-[#18181B] border border-[#27272A] hover:bg-[#202024] text-[#E4E4E7] px-5 py-2.5 rounded-xl font-bold text-xs"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 bg-rose-700 hover:bg-rose-600 text-white py-2.5 rounded-xl font-bold shadow-md transition-all text-xs border border-rose-600/30"
            >
              تسجيل البلاغ فوراً
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
