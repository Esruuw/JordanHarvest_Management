import React, { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BasketPage } from './pages/BasketPage';
import { DashboardPage } from './pages/DashboardPage';
import { GroupsPage } from './pages/GroupsPage';
import { HarvestHistoryPage } from './pages/HarvestHistoryPage';
import { LoginPage } from './pages/LoginPage';
import { PendingProcessingPage } from './pages/PendingProcessingPage';
import { ProcessingHistoryPage } from './pages/ProcessingHistoryPage';
import { RegisterCleaningPage } from './pages/RegisterCleaningPage';
import { RegisterHarvestPage } from './pages/RegisterHarvestPage';
import { RejectionDisposalPage } from './pages/RejectionDisposalPage';
import { ReportsPage } from './pages/ReportsPage';
import { RoleAccessPage } from './pages/RoleAccessPage';
import { TunnelPage } from './pages/TunnelPage';
import { UsersAuditPage } from './pages/UsersAuditPage';
import { canAccessPage, NAV_PAGE_ORDER, type NavPage } from './types/navigation';

const AppContent: React.FC = () => {
  const { user, hasRole, hasPermission } = useAuth();
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [selectedHarvestId, setSelectedHarvestId] = useState<number | null>(null);

  const firstPermittedPage = NAV_PAGE_ORDER.find((page) =>
    canAccessPage(page, hasRole, hasPermission)
  );

  useEffect(() => {
    if (user && !canAccessPage(activePage, hasRole, hasPermission) && firstPermittedPage) {
      setActivePage(firstPermittedPage);
    }
  }, [user, activePage, firstPermittedPage, hasRole, hasPermission]);

  if (!user) {
    return <LoginPage />;
  }

  const handleSelectForCleaning = (harvestId: number) => {
    setSelectedHarvestId(harvestId);
    setActivePage('register-cleaning');
  };

  const currentPage = canAccessPage(activePage, hasRole, hasPermission)
    ? activePage
    : firstPermittedPage;

  return (
    <div className="app-shell">
      <Sidebar activePage={currentPage ?? activePage} onNavigate={setActivePage} />
      <main className="main-content">
        {!currentPage && (
          <div className="alert">No modules are currently enabled for your assigned role.</div>
        )}
        {currentPage === 'dashboard' && <DashboardPage onNavigate={setActivePage} />}
        {currentPage === 'groups' && <GroupsPage />}
        {currentPage === 'basket' && <BasketPage />}
        {currentPage === 'tunnel' && <TunnelPage />}
        {currentPage === 'register-harvest' && <RegisterHarvestPage />}
        {currentPage === 'harvest-history' && <HarvestHistoryPage />}
        {currentPage === 'pending-processing' && (
          <PendingProcessingPage onSelectForCleaning={handleSelectForCleaning} />
        )}
        {currentPage === 'register-cleaning' && (
          <RegisterCleaningPage preselectedHarvestId={selectedHarvestId} />
        )}
        {currentPage === 'processing-history' && <ProcessingHistoryPage />}
        {currentPage === 'rejection-disposal' && <RejectionDisposalPage />}
        {currentPage === 'reports' && <ReportsPage />}
        {currentPage === 'users-audit' && <UsersAuditPage />}
        {currentPage === 'role-access' && <RoleAccessPage />}
      </main>
    </div>
  );
};

export const App: React.FC = () => (
  <AuthProvider>
    <AppContent />
  </AuthProvider>
);

export default App;
