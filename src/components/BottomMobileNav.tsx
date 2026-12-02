import React from 'react';
import {
  Home,
  Car,
  AlertTriangle,
  Calendar,
  BarChart3,
  Bell,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';

export const BottomMobileNav: React.FC = () => {
  const { activeTab, setActiveTab, unreadNotificationsCount } = useApp();

  const tabs: { id: ActiveTab; label: string; Icon: LucideIcon; badge?: number }[] = [
    { id: 'dashboard', label: 'الرئيسية', Icon: Home },
    { id: 'vehicles', label: 'المركبات', Icon: Car },
    { id: 'faults', label: 'الأعطال', Icon: AlertTriangle },
    { id: 'reviews', label: 'المراجعات', Icon: Calendar },
    { id: 'analytics', label: 'الإحصائيات', Icon: BarChart3 },
  ];

  return (
    <nav
      id="bottom-mobile-nav"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 w-full max-w-full overflow-hidden bg-[#0A0A0B]/95 backdrop-blur-md border-t border-[#27272A] flex justify-around items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-2 shadow-2xl"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id || (tab.id === 'vehicles' && activeTab === 'vehicle_detail');
        const IconComponent = tab.Icon;
        return (
          <button
            type="button"
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center flex-1 min-w-0 py-1.5 px-0.5 sm:px-1 rounded-xl transition-all relative overflow-hidden ${
              isActive
                ? 'bg-[#18181B] text-white shadow-sm font-bold ring-1 ring-emerald-500/40 border border-emerald-500/30'
                : 'text-[#71717A] hover:text-white'
            }`}
          >
            <IconComponent
              className={`w-5 h-5 shrink-0 ${isActive ? 'text-emerald-400' : 'text-[#71717A]'}`}
            />
            <span className="text-[10px] sm:text-xs font-['Cairo'] mt-0.5 truncate max-w-full leading-tight">
              {tab.label}
            </span>

            {tab.badge !== undefined && tab.badge > 0 && (
              <span className="absolute top-1 right-1.5 w-2 h-2 bg-rose-600 rounded-full ring-2 ring-[#0A0A0B]" />
            )}
          </button>
        );
      })}

      {/* Notifications */}
      <button
        type="button"
        onClick={() => setActiveTab('notifications')}
        className={`flex flex-col items-center justify-center flex-1 min-w-0 py-1.5 px-0.5 sm:px-1 rounded-xl transition-all relative overflow-hidden ${
          activeTab === 'notifications'
            ? 'bg-[#18181B] text-white shadow-sm font-bold ring-1 ring-emerald-500/40 border border-emerald-500/30'
            : 'text-[#71717A] hover:text-white'
        }`}
      >
        <Bell
          className={`w-5 h-5 shrink-0 ${activeTab === 'notifications' ? 'text-emerald-400' : 'text-[#71717A]'}`}
        />
        <span className="text-[10px] sm:text-xs font-['Cairo'] mt-0.5 truncate max-w-full leading-tight">
          الإشعارات
        </span>
        {unreadNotificationsCount > 0 && (
          <span className="absolute top-1 right-1.5 w-2 h-2 bg-rose-600 rounded-full ring-2 ring-[#0A0A0B]" />
        )}
      </button>
    </nav>
  );
};
