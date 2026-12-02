import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { BottomMobileNav } from './components/BottomMobileNav';
import { DashboardView } from './components/views/DashboardView';
import { VehiclesView } from './components/views/VehiclesView';
import { VehicleDetailView } from './components/views/VehicleDetailView';
import { FaultsView } from './components/views/FaultsView';
import { ReviewsView } from './components/views/ReviewsView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { AuditLogsView } from './components/views/AuditLogsView';
import { NotificationsView } from './components/views/NotificationsView';
import { UsersView } from './components/views/UsersView';
import { SettingsView } from './components/views/SettingsView';
import { VehicleModal } from './components/modals/VehicleModal';
import { FaultModal } from './components/modals/FaultModal';
import { ReviewModal } from './components/modals/ReviewModal';
import { ChecklistDrawer } from './components/modals/ChecklistDrawer';
import { OfflineSyncModal } from './components/modals/OfflineSyncModal';
import { LoginModal } from './components/LoginModal';
import { AuthView } from './components/AuthView';
import { ToastContainer } from './components/ToastContainer';

const MainLayout: React.FC = () => {
  const { activeTab, isLoggedIn } = useApp();

  if (!isLoggedIn) {
    return (
      <>
        <AuthView />
        <ToastContainer />
      </>
    );
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'vehicles':
        return <VehiclesView />;
      case 'vehicle_detail':
        return <VehicleDetailView />;
      case 'faults':
        return <FaultsView />;
      case 'reviews':
        return <ReviewsView />;
      case 'analytics':
        return <AnalyticsView />;
      case 'audit_logs':
        return <AuditLogsView />;
      case 'notifications':
        return <NotificationsView />;
      case 'users':
        return <UsersView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#0A0A0B] text-[#E4E4E7] flex transition-colors font-['Cairo'] antialiased">
      {/* Right Sidebar (Desktop) */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 w-full max-w-full overflow-x-hidden md:mr-64 flex flex-col min-h-screen pb-20 md:pb-8">
        {/* Top Sticky Navbar */}
        <TopNavbar />

        {/* Dynamic Page View Body */}
        <main className="flex-1 px-3 py-4 sm:px-6 sm:py-6 md:p-8 max-w-7xl w-full min-w-0 mx-auto overflow-x-hidden">
          {renderActiveView()}
        </main>
      </div>

      {/* Bottom Navigation (Mobile) */}
      <BottomMobileNav />

      {/* Modals & Dialogs */}
      <VehicleModal />
      <FaultModal />
      <ReviewModal />
      <ChecklistDrawer />
      <OfflineSyncModal />
      <LoginModal />

      {/* Floating Toasts */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
