import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Doughnut, Bar, Line } from 'react-chartjs-2';
import { FileText, FileSpreadsheet, PieChart, BarChart3, TrendingUp } from 'lucide-react';
import { useApp } from '../../context/AppContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const AnalyticsView: React.FC = () => {
  const { vehicles, faults, showToast } = useApp();

  const textColor = '#A1A1AA';
  const gridColor = 'rgba(255, 255, 255, 0.05)';

  // 1. Fleet Status Distribution
  const activeCount = vehicles.filter((v) => v.status === 'active').length;
  const needsMaintCount = vehicles.filter((v) => v.status === 'needs_maintenance').length;
  const inServiceCount = vehicles.filter((v) => v.status === 'in_service').length;
  const overdueCount = vehicles.filter((v) => v.status === 'review_overdue').length;

  const fleetStatusData = {
    labels: ['سليمة وجاهزة', 'تحتاج صيانة', 'قيد الصيانة', 'فحص متأخر'],
    datasets: [
      {
        data: [activeCount, needsMaintCount, inServiceCount, overdueCount],
        backgroundColor: ['#059669', '#d97706', '#2563eb', '#e11d48'],
        borderWidth: 2,
        borderColor: '#121214',
      },
    ],
  };

  // 2. Faults by Severity
  const criticalFaults = faults.filter((f) => f.severity === 'critical').length;
  const highFaults = faults.filter((f) => f.severity === 'high').length;
  const mediumFaults = faults.filter((f) => f.severity === 'medium').length;
  const lowFaults = faults.filter((f) => f.severity === 'low').length;

  const faultSeverityData = {
    labels: ['حرجة / طارئة', 'أولوية عالية', 'متوسطة', 'منخفضة'],
    datasets: [
      {
        label: 'عدد البلاغات',
        data: [criticalFaults, highFaults, mediumFaults, lowFaults],
        backgroundColor: ['#e11d48', '#ea580c', '#3b82f6', '#10b981'],
        borderRadius: 8,
      },
    ],
  };

  // 3. Monthly Maintenance Costs (Algerian Dinar DA / دج)
  const monthlyCostData = {
    labels: ['مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر'],
    datasets: [
      {
        label: 'مصاريف الصيانة وقطع الغيار (دينار جزائري / دج)',
        data: [240000, 310000, 185000, 420000, 290000, 380000, 195000],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.12)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#10b981',
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: textColor,
          font: { family: 'Cairo', size: 12 },
        },
      },
    },
    scales: {
      x: {
        ticks: { color: textColor, font: { family: 'Cairo' } },
        grid: { color: gridColor },
      },
      y: {
        ticks: { color: textColor, font: { family: 'Cairo' } },
        grid: { color: gridColor },
      },
    },
  };

  const handleExport = (type: string) => {
    showToast(`تم تصدير التقرير الفني الشامل بصيغة ${type} بنجاح`, 'success');
  };

  return (
    <div className="w-full max-w-full overflow-x-hidden space-y-4 sm:space-y-6 animate-in fade-in duration-200 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 sm:gap-4">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-['Cairo']">
            لوحة الإحصائيات وتحليل الأداء الفني
          </h2>
          <p className="text-xs md:text-sm text-[#A1A1AA] mt-1 leading-relaxed">
            مؤشرات سلامة الأسطول، تكاليف الصيانة الدورية، ومعدلات الأعطال
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap w-full sm:w-auto">
          <button
            type="button"
            onClick={() => handleExport('PDF')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-[#18181B] border border-[#27272A] hover:bg-[#202024] text-[#E4E4E7] px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs"
          >
            <FileText className="w-4 h-4 text-rose-400 shrink-0" />
            <span>تصدير PDF</span>
          </button>
          <button
            type="button"
            onClick={() => handleExport('Excel')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-xs border border-emerald-600/30"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0" />
            <span>تصدير Excel</span>
          </button>
        </div>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#121214] p-3 sm:p-4 rounded-2xl border border-[#27272A] shadow-xs min-w-0 overflow-hidden">
          <span className="text-[11px] sm:text-xs text-[#71717A] font-semibold block mb-1 truncate">معدل الجاهزية التشغيلية</span>
          <p dir="ltr" className="text-lg sm:text-2xl font-black text-emerald-400 text-right truncate">
            {((activeCount / (vehicles.length || 1)) * 100).toFixed(1)}%
          </p>
          <span className="text-[9px] sm:text-[10px] text-emerald-300 font-bold bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-full inline-block mt-1 max-w-full leading-snug">
            ضمن النطاق القياسي الممتاز
          </span>
        </div>

        <div className="bg-[#121214] p-3 sm:p-4 rounded-2xl border border-[#27272A] shadow-xs min-w-0 overflow-hidden">
          <span className="text-[11px] sm:text-xs text-[#71717A] font-semibold block mb-1 truncate">متوسط زمن الاستجابة للإصلاح</span>
          <p className="text-lg sm:text-2xl font-black text-white truncate">18.4 ساعة</p>
          <span className="text-[9px] sm:text-[10px] text-blue-300 font-bold bg-blue-950/60 border border-blue-800/40 px-2 py-0.5 rounded-full inline-block mt-1 max-w-full leading-snug">
            تحسن بنسبة <span dir="ltr">14%</span>
          </span>
        </div>

        <div className="bg-[#121214] p-3 sm:p-4 rounded-2xl border border-[#27272A] shadow-xs min-w-0 overflow-hidden">
          <span className="text-[11px] sm:text-xs text-[#71717A] font-semibold block mb-1 truncate">إجمالي تكاليف هذا الشهر</span>
          <p className="text-lg sm:text-2xl font-black text-purple-400 truncate">380,000 دج</p>
          <span className="text-[9px] sm:text-[10px] text-[#A1A1AA] font-bold bg-[#18181B] border border-[#27272A] px-2 py-0.5 rounded-full inline-block mt-1 max-w-full leading-snug">
            6 عمليات صيانة
          </span>
        </div>

        <div className="bg-[#121214] p-3 sm:p-4 rounded-2xl border border-[#27272A] shadow-xs min-w-0 overflow-hidden">
          <span className="text-[11px] sm:text-xs text-[#71717A] font-semibold block mb-1 truncate">نسبة التزام الفحص الدوري</span>
          <p dir="ltr" className="text-lg sm:text-2xl font-black text-emerald-400 text-right truncate">
            92%
          </p>
          <span className="text-[9px] sm:text-[10px] text-emerald-300 font-bold bg-emerald-950/60 border border-emerald-800/40 px-2 py-0.5 rounded-full inline-block mt-1 max-w-full leading-snug">
            امتثال عالي للمعايير
          </span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Chart 1: Fleet Status Distribution */}
        <div className="bg-[#121214] p-4 sm:p-5 rounded-2xl border border-[#27272A] shadow-xs flex flex-col min-w-0 w-full overflow-hidden">
          <div className="flex justify-between items-center gap-2 mb-4 pb-2 border-b border-[#27272A]">
            <h3 className="font-bold text-xs sm:text-sm text-white font-['Cairo'] flex items-center gap-2 min-w-0">
              <PieChart className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">توزيع حالات الأسطول التشغيلية</span>
            </h3>
            <span className="text-xs text-[#71717A] shrink-0 whitespace-nowrap">{vehicles.length} مركبة</span>
          </div>
          <div className="h-60 sm:h-64 w-full min-w-0 relative flex items-center justify-center">
            <Doughnut
              data={fleetStatusData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { color: textColor, font: { family: 'Cairo', size: 11 } },
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Chart 2: Fault Severity Distribution */}
        <div className="bg-[#121214] p-4 sm:p-5 rounded-2xl border border-[#27272A] shadow-xs flex flex-col min-w-0 w-full overflow-hidden">
          <div className="flex justify-between items-center gap-2 mb-4 pb-2 border-b border-[#27272A]">
            <h3 className="font-bold text-xs sm:text-sm text-white font-['Cairo'] flex items-center gap-2 min-w-0">
              <BarChart3 className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="truncate">تصنيف الأعطال حسب درجة الخطورة</span>
            </h3>
            <span className="text-xs text-[#71717A] shrink-0 whitespace-nowrap">{faults.length} بلاغ</span>
          </div>
          <div className="h-60 sm:h-64 w-full min-w-0 relative">
            <Bar data={faultSeverityData} options={chartOptions} />
          </div>
        </div>

        {/* Chart 3: Monthly Maintenance Cost Trend (Full width) */}
        <div className="bg-[#121214] p-4 sm:p-5 rounded-2xl border border-[#27272A] shadow-xs lg:col-span-2 min-w-0 w-full overflow-hidden">
          <div className="flex justify-between items-center gap-2 mb-4 pb-2 border-b border-[#27272A] flex-wrap">
            <h3 className="font-bold text-xs sm:text-sm text-white font-['Cairo'] flex items-center gap-2 min-w-0">
              <TrendingUp className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">مسار وتطور تكاليف الصيانة الشهرية (آخر 6 أشهر)</span>
            </h3>
            <span className="text-xs font-bold text-emerald-400 shrink-0 whitespace-nowrap">
              دينار جزائري (دج / DA)
            </span>
          </div>
          <div className="h-64 sm:h-72 w-full min-w-0 relative">
            <Line data={monthlyCostData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
};
