import React, { useState } from 'react';
import {
  Search,
  X,
  Cloud,
  CloudOff,
  Plus,
  AlertTriangle,
  Sun,
  Moon,
  Bell,
  CheckCheck,
  UserCog,
  Users,
  ShieldCheck,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getRoleMeta } from '../utils/permissions';

export const TopNavbar: React.FC = () => {
  const {
    activeTab,
    currentUser,
    searchQuery,
    setSearchQuery,
    unreadNotificationsCount,
    notifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    setActiveTab,
    setVehicleModalOpen,
    setFaultModalOpen,
    setEditingVehicle,
    setPresetVehicleForFault,
    setShowLoginModal,
    logout,
    isDarkMode,
    toggleDarkMode,
    hasPermission,
    isOnline,
    pendingOfflineCount,
    setOfflineSyncModalOpen,
  } = useApp();

  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const roleMeta = getRoleMeta(currentUser.role);

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'لوحة القيادة والجاهزية القتالية';
      case 'vehicles':
        return 'الأسطول والمركبات التكتيكية';
      case 'vehicle_detail':
        return 'ملف السجل الفني للمركبة';
      case 'faults':
        return 'سجل البلاغات والأعطال الميدانية';
      case 'reviews':
        return 'جدول الفحص والمراجعات الدورية';
      case 'analytics':
        return 'التقارير التحليلية وجاهزية الأسطول';
      case 'audit_logs':
        return 'سجلات التدقيق الأمني والعملياتي (Audit Logs)';
      case 'notifications':
        return 'مركز الإشعارات والبرقيات الفورية';
      case 'users':
        return 'إدارة الضباط والمستخدمين والصلاحيات (RBAC)';
      case 'settings':
        return 'إعدادات المنظومة والنسخ الاحتياطي';
      default:
        return 'نظام إدارة الأسطول العسكري';
    }
  };

  const handleOpenAddVehicle = () => {
    setEditingVehicle(null);
    setVehicleModalOpen(true);
  };

  const handleOpenAddFault = () => {
    setPresetVehicleForFault(null);
    setFaultModalOpen(true);
  };

  return (
    <header
      id="top-navbar"
      className="sticky top-0 z-30 w-full max-w-full bg-[#0A0A0B]/90 backdrop-blur-md border-b border-[#27272A] shadow-xs h-16 flex items-center justify-between gap-2 px-3 sm:px-6 md:px-8 transition-colors"
    >
      {/* Page Title & Status */}
      <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial">
        <h1 className="text-sm sm:text-base md:text-lg font-bold text-white font-['Cairo'] tracking-tight truncate">
          {getPageTitle()}
        </h1>
      </div>

      {/* Center Search Input (Flex Layout - No Absolute Icon Overlap) */}
      <div className="flex-1 max-w-md mx-2 lg:mx-4 hidden sm:block min-w-0">
        <div className="flex items-center gap-2 bg-[#18181B] border border-[#27272A] rounded-full px-3.5 py-1.5 focus-within:ring-2 focus-within:ring-emerald-500/50 focus-within:border-emerald-500/50 transition-all">
          <Search className="w-4 h-4 text-[#71717A] shrink-0" />
          <input
            id="global-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث برقم اللوحة، الرمز التكتيكي، أو السائق..."
            className="w-full min-w-0 bg-transparent text-xs text-[#FAFAFA] placeholder-[#71717A] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[#71717A] hover:text-white p-0.5 rounded-full shrink-0"
              aria-label="مسح البحث"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Right-side Actions */}
      <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 shrink-0">
        {/* Offline / Sync Quick Trigger */}
        <button
          type="button"
          onClick={() => setOfflineSyncModalOpen(true)}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all shrink-0 ${
            !isOnline || pendingOfflineCount > 0
              ? 'bg-amber-950/40 text-amber-300 border-amber-500/40 animate-pulse'
              : 'bg-[#18181B] text-emerald-400 border-emerald-500/30 hover:bg-[#27272A]'
          }`}
          title="حالة الاتصال والمزامنة الميدانية"
        >
          {isOnline ? (
            <Cloud className="w-4 h-4 shrink-0" />
          ) : (
            <CloudOff className="w-4 h-4 shrink-0" />
          )}
          <span className="hidden lg:inline text-[11px] whitespace-nowrap">
            {isOnline ? 'مزامنة نشطة' : 'وضع الميدان'}
          </span>
          {pendingOfflineCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-black text-[10px] font-black leading-none shrink-0">
              {pendingOfflineCount}
            </span>
          )}
        </button>

        {/* Quick Actions (Permission Protected) */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          {hasPermission('canManageVehicles') && (
            <button
              type="button"
              id="quick-add-vehicle-btn"
              onClick={handleOpenAddVehicle}
              className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95 border border-emerald-600/30 shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>مركبة جديدة</span>
            </button>
          )}

          {hasPermission('canCreateFaults') && (
            <button
              type="button"
              id="quick-add-fault-btn"
              onClick={handleOpenAddFault}
              className="flex items-center gap-1.5 bg-rose-700 hover:bg-rose-600 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95 border border-rose-600/30 shrink-0 whitespace-nowrap"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>بلاغ عطل</span>
            </button>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          type="button"
          id="theme-toggle-btn"
          onClick={toggleDarkMode}
          className="p-2 rounded-xl text-[#A1A1AA] hover:text-white hover:bg-[#18181B] border border-transparent hover:border-[#27272A] transition-colors shrink-0"
          title="تبديل النمط النهاري / الليلي"
          aria-label="تبديل النمط النهاري / الليلي"
        >
          {isDarkMode ? (
            <Sun className="w-4 h-4 shrink-0" />
          ) : (
            <Moon className="w-4 h-4 shrink-0" />
          )}
        </button>

        {/* Notifications Button with Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            id="notifications-bell-btn"
            onClick={() => {
              setShowUserDropdown(false);
              setShowNotificationsDropdown(!showNotificationsDropdown);
            }}
            className="relative p-2 rounded-xl text-[#A1A1AA] hover:text-white hover:bg-[#18181B] border border-transparent hover:border-[#27272A] transition-colors flex items-center justify-center"
            title="الإشعارات"
            aria-label="الإشعارات"
          >
            <Bell className="w-5 h-5 shrink-0" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-0.5 right-0.5 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow-xs">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotificationsDropdown && (
            <div className="absolute left-0 mt-2 w-[calc(100vw-1.5rem)] max-w-sm sm:w-96 bg-[#121214] rounded-2xl shadow-2xl border border-[#27272A] p-3.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-[#27272A]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-bold text-xs text-white truncate">البرقيات والتنبيهات العسكرية</span>
                  {unreadNotificationsCount > 0 && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 shrink-0 whitespace-nowrap">
                      {unreadNotificationsCount} جديد
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => markAllNotificationsAsRead()}
                  className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1 shrink-0 whitespace-nowrap"
                >
                  <CheckCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>تحديد الكل</span>
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2 custom-scrollbar">
                {notifications.slice(0, 4).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      markNotificationAsRead(n.id);
                      setActiveTab('notifications');
                      setShowNotificationsDropdown(false);
                    }}
                    className={`p-2.5 rounded-xl border text-right cursor-pointer transition-colors ${
                      !n.read
                        ? 'bg-[#18181B] border-emerald-800/40 hover:border-emerald-700/60'
                        : 'bg-[#121214] border-[#27272A] hover:bg-[#18181B]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-white line-clamp-1 min-w-0">{n.title}</p>
                      <span className="text-[10px] text-[#71717A] shrink-0 whitespace-nowrap">{n.timeAgo}</span>
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] line-clamp-2 mt-1">{n.description}</p>
                  </div>
                ))}
              </div>

              <div className="pt-2.5 mt-2 border-t border-[#27272A] text-center">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('notifications');
                    setShowNotificationsDropdown(false);
                  }}
                  className="text-xs font-bold text-emerald-400 hover:underline"
                >
                  عرض جميع البرقيات ({notifications.length})
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar with Switcher Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            id="user-profile-menu-btn"
            onClick={() => {
              setShowNotificationsDropdown(false);
              setShowUserDropdown(!showUserDropdown);
            }}
            className="flex items-center gap-2 p-1 rounded-full hover:bg-[#18181B] border border-transparent hover:border-[#27272A] transition-colors"
            aria-label="قائمة الحساب"
          >
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-emerald-500/40 shrink-0"
            />
          </button>

          {showUserDropdown && (
            <div className="absolute left-0 mt-2 w-[calc(100vw-2rem)] max-w-[18rem] sm:w-72 bg-[#121214] rounded-2xl shadow-2xl border border-[#27272A] p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="flex items-center gap-3 p-2.5 mb-2 bg-[#18181B] border border-[#27272A] rounded-xl">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-10 h-10 rounded-full object-cover ring-1 ring-[#27272A] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
                  <p className="text-[10px] text-zinc-400 font-mono truncate">
                    {currentUser.militaryRank} • <span dir="ltr">{currentUser.militaryId}</span>
                  </p>
                  <span className={`inline-block mt-1 px-2 py-0.5 text-[9px] font-bold rounded border ${roleMeta.badgeColor}`}>
                    {roleMeta.label}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    setShowLoginModal(true);
                  }}
                  className="w-full text-right px-3 py-2 text-xs font-medium text-[#E4E4E7] hover:bg-[#18181B] rounded-lg flex items-center gap-2"
                >
                  <UserCog className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">تسجيل الدخول بحساب آخر</span>
                </button>
                {hasPermission('canManageUsers') && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      setActiveTab('users');
                    }}
                    className="w-full text-right px-3 py-2 text-xs font-medium text-[#E4E4E7] hover:bg-[#18181B] rounded-lg flex items-center gap-2"
                  >
                    <Users className="w-4 h-4 text-[#A1A1AA] shrink-0" />
                    <span className="truncate">إدارة الضباط والمستخدمين</span>
                  </button>
                )}
                {hasPermission('canViewAuditLogs') && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowUserDropdown(false);
                      setActiveTab('audit_logs');
                    }}
                    className="w-full text-right px-3 py-2 text-xs font-medium text-[#E4E4E7] hover:bg-[#18181B] rounded-lg flex items-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="truncate">سجلات التدقيق الأمني</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowUserDropdown(false);
                    logout();
                  }}
                  className="w-full text-right px-3 py-2 text-xs font-medium text-rose-400 hover:bg-rose-950/30 rounded-lg flex items-center gap-2 border-t border-[#27272A] mt-1 pt-2"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span className="truncate">تسجيل الخروج</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
