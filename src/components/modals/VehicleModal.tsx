import React, { useState, useEffect } from 'react';
import { X, Car } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VehicleStatus, FuelType } from '../../types';

export const VehicleModal: React.FC = () => {
  const { vehicleModalOpen, setVehicleModalOpen, editingVehicle, addVehicle, updateVehicle } = useApp();

  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(2023);
  const [plateNumber, setPlateNumber] = useState('');
  const [plateEnglish, setPlateEnglish] = useState('');
  const [driverName, setDriverName] = useState('');
  const [driverPhone, setDriverPhone] = useState('+213 55 000 0000');
  const [driverId, setDriverId] = useState('DZ-984756');
  const [vin, setVin] = useState('');
  const [status, setStatus] = useState<VehicleStatus>('active');
  const [color, setColor] = useState('أخضر عسكري');
  const [colorHex, setColorHex] = useState('#2b3a29');
  const [fuelType, setFuelType] = useState<FuelType>('ديزل');
  const [mileage, setMileage] = useState(35000);
  const [healthScore, setHealthScore] = useState(90);
  const [lastReviewDate, setLastReviewDate] = useState('2023-08-15');
  const [nextReviewDate, setNextReviewDate] = useState('2023-11-20');
  const [department, setDepartment] = useState('الناحية العسكرية الأولى - لواء الإسناد');
  const [image, setImage] = useState('');

  useEffect(() => {
    if (editingVehicle) {
      setName(editingVehicle.name);
      setModel(editingVehicle.model);
      setYear(editingVehicle.year);
      setPlateNumber(editingVehicle.plateNumber);
      setPlateEnglish(editingVehicle.plateEnglish);
      setDriverName(editingVehicle.driverName);
      setDriverPhone(editingVehicle.driverPhone);
      setDriverId(editingVehicle.driverId || 'DZ-984756');
      setVin(editingVehicle.vin);
      setStatus(editingVehicle.status);
      setColor(editingVehicle.color);
      setColorHex(editingVehicle.colorHex || '#ffffff');
      setFuelType(editingVehicle.fuelType);
      setMileage(editingVehicle.mileage);
      setHealthScore(editingVehicle.healthScore);
      setLastReviewDate(editingVehicle.lastReviewDate);
      setNextReviewDate(editingVehicle.nextReviewDate);
      setDepartment(editingVehicle.department || 'الناحية العسكرية الأولى - لواء الإسناد');
      setImage(editingVehicle.image || '');
    } else {
      // Reset defaults
      setName('');
      setModel('');
      setYear(2023);
      setPlateNumber('');
      setPlateEnglish('');
      setDriverName('');
      setDriverPhone('+213 55 ');
      setDriverId('DZ-' + Math.floor(100000 + Math.random() * 900000));
      setVin('DZ' + Math.random().toString(36).substring(2, 10).toUpperCase());
      setStatus('active');
      setColor('أخضر عسكري');
      setColorHex('#2b3a29');
      setFuelType('ديزل');
      setMileage(15000);
      setHealthScore(95);
      setLastReviewDate('2023-09-01');
      setNextReviewDate('2023-12-01');
      setDepartment('الناحية العسكرية الأولى - لواء الإسناد');
      setImage('https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=400&auto=format&fit=crop&q=80');
    }
  }, [editingVehicle, vehicleModalOpen]);

  if (!vehicleModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !plateNumber || !driverName) return;

    if (editingVehicle) {
      updateVehicle(editingVehicle.id, {
        name,
        model,
        year,
        plateNumber,
        plateEnglish: plateEnglish || plateNumber,
        driverName,
        driverPhone,
        driverId,
        vin,
        status,
        color,
        colorHex,
        fuelType,
        mileage: Number(mileage),
        healthScore: Number(healthScore),
        lastReviewDate,
        nextReviewDate,
        department,
        image,
      });
    } else {
      addVehicle({
        name,
        model,
        year,
        plateNumber,
        plateEnglish: plateEnglish || plateNumber,
        driverName,
        driverPhone,
        driverId,
        vin,
        status,
        color,
        colorHex,
        fuelType,
        mileage: Number(mileage),
        healthScore: Number(healthScore),
        lastReviewDate,
        nextReviewDate,
        department,
        image,
      });
    }

    setVehicleModalOpen(false);
  };

  return (
    <div
      id="vehicle-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs"
    >
      <div className="bg-[#121214] rounded-2xl shadow-2xl border border-[#27272A] p-4 sm:p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar text-right">
        {/* Header */}
        <div className="flex justify-between items-start gap-3 pb-4 mb-4 border-b border-[#27272A]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-950/70 border border-emerald-800/60 text-emerald-400 flex items-center justify-center shrink-0">
              <Car className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-xl font-bold text-white font-['Cairo'] truncate">
                {editingVehicle ? 'تعديل بيانات المركبة' : 'إضافة مركبة جديدة للأسطول'}
              </h3>
              <p className="text-xs text-[#A1A1AA] mt-0.5">
                تسجيل بيانات اللوحة، السائق، وحالة الفحص الفني
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setVehicleModalOpen(false)}
            className="p-1.5 rounded-lg text-[#71717A] hover:text-white hover:bg-[#18181B] shrink-0 transition-colors"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Vehicle Name */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                اسم أو طراز المركبة *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثال: تويوتا هايلوكس دبل"
                required
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white placeholder-[#71717A] focus:ring-2 focus:ring-emerald-500/50 focus:outline-none"
              />
            </div>

            {/* Model & Year */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-semibold text-[#E4E4E7] block mb-1">
                  الموديل
                </label>
                <input
                  type="text"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="Hilux GLX"
                  className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white placeholder-[#71717A] focus:outline-none"
                />
              </div>
              <div>
                <label className="font-semibold text-[#E4E4E7] block mb-1">
                  سنة الصنع
                </label>
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                  className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
                />
              </div>
            </div>

            {/* Plate Arabic */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                رقم اللوحة بالعربية *
              </label>
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="مثال: أ ب ج 1234"
                required
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 font-mono text-white placeholder-[#71717A] focus:outline-none"
              />
            </div>

            {/* Plate English */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                رقم اللوحة بالإنجليزية
              </label>
              <input
                type="text"
                dir="ltr"
                value={plateEnglish}
                onChange={(e) => setPlateEnglish(e.target.value)}
                placeholder="1234-ABC"
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 font-mono text-white placeholder-[#71717A] text-left focus:outline-none"
              />
            </div>

            {/* Driver Name */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                اسم السائق المسؤول (العهدة) *
              </label>
              <input
                type="text"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="مثال: الرقيب أحمد بن علي"
                required
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white placeholder-[#71717A] focus:outline-none"
              />
            </div>

            {/* Driver Phone */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                رقم هاتف السائق
              </label>
              <input
                type="text"
                dir="ltr"
                value={driverPhone}
                onChange={(e) => setDriverPhone(e.target.value)}
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 font-mono text-white text-left focus:outline-none"
              />
            </div>

            {/* VIN */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                رقم الهيكل (VIN)
              </label>
              <input
                type="text"
                dir="ltr"
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                placeholder="JT2BF22K9W0129..."
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 font-mono text-white placeholder-[#71717A] text-left focus:outline-none"
              />
            </div>

            {/* Department */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                القسم التابع له
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="العمليات الميدانية"
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white placeholder-[#71717A] focus:outline-none"
              />
            </div>

            {/* Status */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                الحالة التشغيلية
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as VehicleStatus)}
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
              >
                <option value="active">سليمة وجاهزة (Active)</option>
                <option value="needs_maintenance">تحتاج صيانة (Needs Maintenance)</option>
                <option value="in_service">قيد الصيانة (In Service)</option>
                <option value="review_due">مراجعة قريبة (Review Due)</option>
                <option value="review_overdue">مراجعة متأخرة (Overdue)</option>
              </select>
            </div>

            {/* Fuel Type */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                نوع الوقود
              </label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as FuelType)}
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
              >
                <option value="ديزل">ديزل</option>
                <option value="بنزين 91">بنزين 91</option>
                <option value="بنزين 95">بنزين 95</option>
                <option value="كهرباء">كهرباء</option>
                <option value="هجين (هايبرد)">هجين (هايبرد)</option>
              </select>
            </div>

            {/* Mileage & Health */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                قراءة العداد (كم)
              </label>
              <input
                type="number"
                value={mileage}
                onChange={(e) => setMileage(Number(e.target.value))}
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                مؤشر الجاهزية والسلامة (<span dir="ltr">{healthScore}%</span>)
              </label>
              <input
                type="range"
                min="10"
                max="100"
                value={healthScore}
                onChange={(e) => setHealthScore(Number(e.target.value))}
                className="w-full accent-emerald-500 mt-2"
              />
            </div>

            {/* Next Review Date */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                تاريخ المراجعة القادمة
              </label>
              <input
                type="date"
                value={nextReviewDate}
                onChange={(e) => setNextReviewDate(e.target.value)}
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white focus:outline-none"
              />
            </div>

            {/* Color */}
            <div>
              <label className="font-semibold text-[#E4E4E7] block mb-1">
                لون المركبة
              </label>
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                placeholder="أخضر عسكري / أبيض / أسود"
                className="w-full bg-[#18181B] border border-[#27272A] rounded-xl p-2.5 text-white placeholder-[#71717A] focus:outline-none"
              />
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col-reverse sm:flex-row gap-2 pt-4 border-t border-[#27272A]">
            <button
              type="button"
              onClick={() => setVehicleModalOpen(false)}
              className="bg-[#18181B] border border-[#27272A] hover:bg-[#202024] text-[#E4E4E7] px-6 py-3 rounded-xl font-bold text-sm"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex-1 bg-emerald-700 hover:bg-emerald-600 text-white py-3 rounded-xl font-bold shadow-md transition-all text-sm border border-emerald-600/30"
            >
              {editingVehicle ? 'حفظ التعديلات' : 'إضافة المركبة الآن'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
