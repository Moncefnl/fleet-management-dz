import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Calendar,
  ArrowLeftRight,
  Bell,
  CheckCheck,
  BellOff,
  ExternalLink,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AppNotification } from '../../types';

export const NotificationsView: React.FC = () => {
  const {
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    viewVehicleDetail,
    setActiveTab,
    unreadNotificationsCount,
  } = useApp();

  const [activeFilter, setActiveFilter] = useState<string>('all');

  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'unread') return !n.read;
    if (activeFilter === 'fault') return n.type === 'fault_new' || n.type === 'fault_resolved';
    if (activeFilter === 'review') return n.type === 'review_due' || n.type === 'review_overdue';
    if (activeFilter === 'status') return n.type === 'status_update';
    return true;
  });

  const getNotificationIcon = (n: AppNotification) => {
    switch (n.type) {
      case 'fault_new':
        return <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />;
      case 'fault_resolved':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
      case 'review_due':
      case 'review_overdue':
        return <Calendar className="w-5 h-5 text-purple-400 shrink-0" />;
      case 'status_update':
        return <ArrowLeftRight className="w-5 h-5 text-blue-400 shrink-0" />;
      default:
        return <Bell className="w-5 h-5 text-[#A1A1AA] shrink-0" />;
    }
  };

  const handleClickNotification = (n: AppNotification) => {
    markNotificationAsRead(n.id);
    if (n.vehicleId) {
      viewVehicleDetail(n.vehicleId);
    } else if (n.type.startsWith('fault')) {
      setActiveTab('faults');
    } else if (n.type.startsWith('review')) {
      setActiveTab('reviews');
    }
  };

  return (
    <div className="w-full max-w-4xl overflow-x-hidden space-y-4 sm:space-y-6 animate-in fade-in duration-200 mx-auto pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 sm:gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white font-['Cairo']">
              مركز الإشعارات والتنبيهات
            </h2>
            {unreadNotificationsCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-950/80 text-rose-300 border border-rose-800/60 animate-pulse shrink-0 whitespace-nowrap">
                {unreadNotificationsCount} جديد
              </span>
            )}
          </div>
          <p className="text-xs md:text-sm text-[#A1A1AA] mt-1 leading-relaxed">
            سجل التنبيهات الفورية لحركة الأسطول، بلاغات الأعطال، ومواعيد المراجعات
          </p>
        </div>

        {notifications.length > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsAsRead}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-[#18181B] hover:bg-[#202024] text-emerald-300 border border-[#27272A] px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 whitespace-nowrap"
          >
            <CheckCheck className="w-4 h-4 shrink-0" />
            <span>تحديد الكل كمقروء</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {[
          { id: 'all', label: 'جميع الإشعارات' },
          { id: 'unread', label: 'غير المقروءة فقط' },
          { id: 'fault', label: 'تنبيهات الأعطال' },
          { id: 'review', label: 'مواعيد الفحص' },
          { id: 'status', label: 'تحديثات الحركة' },
        ].map((pill) => (
          <button
            type="button"
            key={pill.id}
            onClick={() => setActiveFilter(pill.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-all shrink-0 whitespace-nowrap max-w-full truncate ${
              activeFilter === pill.id
                ? 'bg-emerald-700 text-white shadow-xs border border-emerald-600/50'
                : 'bg-[#121214] text-[#A1A1AA] border border-[#27272A] hover:bg-[#18181B] hover:text-white'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filteredNotifications.length === 0 ? (
          <div className="bg-[#121214] p-10 sm:p-12 rounded-2xl text-center border border-[#27272A] text-[#71717A]">
            <BellOff className="w-9 h-9 mx-auto mb-2 text-[#71717A]" />
            <span>لا توجد إشعارات تطابق التصفية الحالية.</span>
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              onClick={() => handleClickNotification(n)}
              className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 sm:gap-3.5 relative group min-w-0 overflow-hidden ${
                !n.read
                  ? 'bg-emerald-950/30 border-emerald-800/80 shadow-xs'
                  : 'bg-[#121214] border-[#27272A] hover:border-gray-700'
              }`}
            >
              {/* Icon */}
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                  !n.read
                    ? 'bg-[#18181B] border-emerald-700/60 shadow-xs'
                    : 'bg-[#18181B] border-[#27272A]'
                }`}
              >
                {getNotificationIcon(n)}
              </div>

              {/* Text info */}
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start gap-2">
                  <h4 className={`text-xs sm:text-sm font-bold truncate min-w-0 ${!n.read ? 'text-emerald-300' : 'text-white'}`}>
                    {n.title}
                  </h4>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] sm:text-[11px] text-[#71717A] whitespace-nowrap">{n.timeAgo || n.timestamp}</span>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                    )}
                  </div>
                </div>

                <p className="text-xs text-[#E4E4E7] mt-1 leading-relaxed break-words">
                  {n.description}
                </p>

                {n.vehicleId && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-bold mt-2 hover:underline">
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>انقر للانتقال إلى ملف المركبة</span>
                  </span>
                )}
              </div>

              {/* Delete button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNotification(n.id);
                }}
                className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1 text-[#71717A] hover:text-rose-400 rounded-lg transition-opacity shrink-0"
                title="حذف الإشعار"
                aria-label="حذف الإشعار"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
