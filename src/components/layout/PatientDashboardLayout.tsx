import React, { useState, useMemo } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import CategoryTabs from '@/components/patient/CategoryTabs';
import { cn } from '@/lib/utils';

/**
 * Patient Dashboard Layout
 * - Access to personal appointments
 * - Book new appointments
 * - View medical records
 * - Simplified navigation for end-users
 */
const PatientDashboardLayout: React.FC = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const toggleMobileSidebar = () => {
    setIsMobileSidebarOpen(!isMobileSidebarOpen);
  };

  // Derive active category from current route
  const location = useLocation();
  const navigate = useNavigate();

  const categories = useMemo(
    () => [
      { id: 'dashboard', label: 'Dashboard', path: '/patient' },
      { id: 'symptom-checker', label: 'AI Symptom Checker', path: '/patient/symptom-checker' },
      { id: 'imaging', label: 'AI Medical Imaging', path: '/patient/imaging' },
      { id: 'risk-prediction', label: 'AI Risk Prediction', path: '/patient/risk-prediction' },
      { id: 'appointments', label: 'Appointments', path: '/patient/appointments' },
      { id: 'book', label: 'Book Appointments', path: '/patient/appointments/book' },
      { id: 'records', label: 'Records', path: '/patient/records' },
      { id: 'medical-records', label: 'Medical Records', path: '/patient/medical-records' },
    ],
    []
  );

  const getActiveFromPath = (pathname: string) => {
    if (pathname.startsWith('/patient/symptom-checker')) return 'symptom-checker';
    if (pathname.startsWith('/patient/imaging')) return 'imaging';
    if (pathname.startsWith('/patient/risk-prediction')) return 'risk-prediction';
    if (pathname.startsWith('/patient/appointments/book')) return 'book';
    if (pathname.startsWith('/patient/appointments')) return 'appointments';
    if (pathname.startsWith('/patient/records')) return 'records';
    if (pathname.startsWith('/patient/medical-records')) return 'medical-records';
    if (pathname.startsWith('/patient/profile')) return 'profile';
    return 'dashboard';
  };

  const [activeCategory, setActiveCategory] = useState<string>(getActiveFromPath(location.pathname));

  // Keep active category in sync with route changes
  React.useEffect(() => {
    const current = getActiveFromPath(location.pathname);
    setActiveCategory(current);
  }, [location.pathname]);

  const handleCategoryChange = (id: string) => {
    const cat = categories.find(c => c.id === id);
    if (cat) {
      navigate(cat.path);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm lg:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Desktop */}
      <div className="hidden lg:block">
        <Sidebar isCollapsed={isSidebarCollapsed} onToggle={toggleSidebar} />
      </div>

      {/* Sidebar - Mobile */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out lg:hidden',
          isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <Sidebar isCollapsed={false} onToggle={() => setIsMobileSidebarOpen(false)} />
      </div>

      {/* Main content */}
      <div
        className={cn(
          'transition-all duration-300',
          isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'
        )}
      >
        <Header
          onMenuClick={toggleMobileSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
        />
        <main className="pt-16 min-h-screen">
          <div className="p-4 md:p-6 lg:p-8">
            {/* Persistent patient area category tabs */}
            <div className="mb-4">
              <CategoryTabs value={activeCategory} onChange={handleCategoryChange} categories={categories} />
            </div>

            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default PatientDashboardLayout;
