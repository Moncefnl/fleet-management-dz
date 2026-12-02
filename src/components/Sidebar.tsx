import React from 'react';
import {
  Shield,
  RefreshCw,
  CloudOff,
  LayoutDashboard,
  Car,
  AlertTriangle,
  Calendar,
  BarChart3,
  ShieldCheck,
  Bell,
  Users,
  Lock,
  Settings,
  Sun,
  Moon,
  LogOut,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';
import { getRoleMeta } from '../utils/permissions';

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    unreadNotificationsCount,
    setShowLoginModal,
    logout,
    isDarkMode,
    toggleDarkMode,
    hasPermission,
    isOnline,
    pendingOfflineCount,
    setOfflineSyncModalOpen,
  } = useApp();

  const roleMeta = getRoleMeta(currentUser.role);

  const navItems: {
    id: ActiveTab;
    label: string;
    Icon: LucideIcon;
    badge?: number;
    requiredPermission?: string;
  }[] = [
    { id: 'dashboard', label: 'لوحة القيادة والجاهزية', Icon: LayoutDashboard },
    { id: 'vehicles', label: 'المركبات التكتيكية', Icon: Car },
    { id: 'faults', label: 'بلاغات الأعطال', Icon: AlertTriangle },
    { id: 'reviews', label: 'الفحص الدوري والميداني', Icon: Calendar },
    { id: 'analytics', label: 'التقارير والإحصائيات', Icon: BarChart3, requiredPermission: 'canViewAnalytics' },
    { id: 'audit_logs', label: 'سجلات التدقيق الأمني', Icon: ShieldCheck, requiredPermission: 'canViewAuditLogs' },
    { id: 'notifications', label: 'الإشعارات والتنبيهات', Icon: Bell, badge: unreadNotificationsCount },
    { id: 'users', label: 'الضباط والمستخدمون', Icon: Users, requiredPermission: 'canManageUsers' },
  ];

  return (
    <aside
      id="main-sidebar"
      className="hidden md:flex flex-col h-screen fixed right-0 top-0 z-40 bg-[#0A0A0B] text-[#E4E4E7] w-64 shadow-2xl transition-all duration-300 border-l border-[#27272A]"
    >
      {/* Brand Header */}
      <div className="p-5 border-b border-[#27272A] flex items-center gap-3">
        <div className="w-11 h-11 rounded-xl bg-[#121214] border border-[#27272A] flex items-center justify-center shrink-0 shadow-inner">
          <Shield className="w-6 h-6 text-emerald-400 shrink-0" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-base font-bold text-white tracking-wide font-['Cairo'] truncate">
            إدارة الأسطول العسكري
          </h1>
          <div className="flex items-center gap-2 min-w-0">
            <span className={`inline-block w-2 h-2 rounded-full shrink-0 ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
            <p className="text-[11px] text-[#A1A1AA] font-medium truncate">
              {isOnline ? 'المنظومة المركزية نشطة' : 'وضع الميدان المعزول'}
            </p>
          </div>
        </div>
      </div>

      {/* Tactical Offline Sync Pill */}
      <div className="px-3 pt-3">
        <button
          type="button"
          onClick={() => setOfflineSyncModalOpen(true)}
          className={`w-full flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs font-bold transition-all ${
            !isOnline || pendingOfflineCount > 0
              ? 'bg-amber-950/40 text-amber-300 border-amber-500/40 hover:bg-amber-900/50'
              : 'bg-[#121214] text-[#A1A1AA] border-[#27272A] hover:text-white hover:bg-[#18181B]'
          }`}
          title="عرض مركز المزامنة الميدانية"
        >
          <div className="flex items-center gap-2 min-w-0">
            {isOnline ? (
              <RefreshCw className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <CloudOff className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span className="font-['Cairo'] truncate">
              {!isOnline ? 'الوضع الميداني (Offline)' : 'المزامنة الميدانية'}
            </span>
          </div>
          {pendingOfflineCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-black animate-pulse shrink-0">
              {pendingOfflineCount}
            </span>
          )}
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1 custom-scrollbar">
        {navItems.map((item) => {
          const isRestricted = item.requiredPermission && !hasPermission(item.requiredPermission as any);
          const isActive = activeTab === item.id || (item.id === 'vehicles' && activeTab === 'vehicle_detail');
          const IconComponent = item.Icon;

          return (
            <button
              type="button"
              key={item.id}
              id={`nav-btn-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              disabled={isRestricted}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl transition-all text-xs font-medium ${
                isActive
                  ? 'bg-[#18181B] text-white shadow-md font-bold ring-1 ring-emerald-500/40 border border-emerald-500/30'
                  : isRestricted
                  ? 'text-[#52525B] cursor-not-allowed opacity-50 hover:bg-transparent'
                  : 'text-[#A1A1AA] hover:text-white hover:bg-[#121214]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <IconComponent
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    isActive ? 'text-emerald-400 scale-110' : isRestricted ? 'text-[#3F3F46]' : 'text-[#71717A]'
                  }`}
                />
                <span className="font-['Cairo'] truncate">{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {isRestricted && (
                  <Lock className="w-3.5 h-3.5 text-[#52525B] shrink-0" />
                )}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-rose-600 text-white shadow-sm animate-pulse shrink-0">
                    {item.badge}
                  </span>
                )}
              </div>
            </button>
          );
        })}

        {/* Settings button */}
        <div className="pt-2 border-t border-[#27272A] mt-2">
          <button
            type="button"
            id="nav-btn-settings"
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl transition-all text-xs font-medium ${
              activeTab === 'settings'
                ? 'bg-[#18181B] text-white shadow-md font-bold ring-1 ring-emerald-500/40 border border-emerald-500/30'
                : 'text-[#A1A1AA] hover:text-white hover:bg-[#121214]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Settings
                className={`w-4 h-4 shrink-0 ${
                  activeTab === 'settings' ? 'text-emerald-400' : 'text-[#71717A]'
                }`}
              />
              <span className="font-['Cairo'] truncate">إعدادات المنظومة و RBAC</span>
            </div>
          </button>
        </div>
      </nav>

      {/* Quick Theme Switch */}
      <div className="px-4 py-2 flex items-center justify-between gap-2 bg-[#121214] border-t border-[#27272A]">
        <button
          type="button"
          onClick={toggleDarkMode}
          className="flex items-center gap-2 text-xs text-[#A1A1AA] hover:text-white px-2 py-1 rounded-lg hover:bg-[#18181B] transition-colors min-w-0"
          title="تبديل النمط المظلم / الفاتح"
        >
          {isDarkMode ? (
            <Sun className="w-4 h-4 shrink-0" />
          ) : (
            <Moon className="w-4 h-4 shrink-0" />
          )}
          <span className="truncate">{isDarkMode ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
        </button>

        <span dir="ltr" className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 shrink-0 whitespace-nowrap">
          MIL-SPEC v3.0
        </span>
      </div>

      {/* User Profile Footer & Logout */}
      <div className="p-3 border-t border-[#27272A] bg-[#121214]">
        <div className="flex items-center justify-between p-2 rounded-xl bg-[#18181B] border border-[#27272A] gap-2">
          <button
            type="button"
            onClick={() => setShowLoginModal(true)}
            className="flex items-center gap-2.5 min-w-0 flex-1 text-right hover:opacity-90 transition-opacity"
            title="تسجيل الدخول بحساب آخر"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-9 h-9 rounded-full object-cover border border-emerald-500/40 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">
                {currentUser.name}
              </p>
              <p className="text-[10px] text-emerald-400 font-semibold truncate">
                {roleMeta.label}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={logout}
            className="p-2 rounded-lg text-[#A1A1AA] hover:text-rose-400 hover:bg-rose-950/30 transition-colors shrink-0"
            title="تسجيل الخروج"
            aria-label="تسجيل الخروج"
          >
            <LogOut className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </aside>
  );
};
