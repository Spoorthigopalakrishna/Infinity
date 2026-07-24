import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Users,
  FileText,
  Calendar,
  UserCircle,
  Stethoscope,
  ClipboardList,
  FolderOpen,
  ChevronLeft,
  ChevronRight,
  Headset,
  Clock,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';
import type { UserRole } from '@/types';
import infinityLogo from '@/assets/logo.png';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  // Admin routes
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, roles: ['admin'] },
  { label: 'Users', path: '/admin/users', icon: Users, roles: ['admin'] },
  { label: 'Profile', path: '/admin/profile', icon: UserCircle, roles: ['admin'] },
  { label: 'Reports', path: '/admin/reports', icon: FileText, roles: ['admin'] },
  { label: 'Appointments', path: '/admin/appointments', icon: Calendar, roles: ['admin'] },

  // Doctor routes
  { label: 'Dashboard', path: '/doctor', icon: LayoutDashboard, roles: ['doctor'] },
  { label: 'Schedule', path: '/doctor/schedule', icon: Calendar, roles: ['doctor'] },
  { label: 'Patients', path: '/doctor/patients', icon: Users, roles: ['doctor'] },
  { label: 'Appointments', path: '/doctor/appointments', icon: ClipboardList, roles: ['doctor'] },
  { label: 'Messages', path: '/doctor/messages', icon: MessageSquare, roles: ['doctor'] },
  { label: 'Queue', path: '/doctor/queue', icon: Clock, roles: ['doctor'] },
  { label: 'Profile', path: '/doctor/profile', icon: UserCircle, roles: ['doctor'] },

  // Staff routes
  { label: 'Dashboard', path: '/staff', icon: LayoutDashboard, roles: ['staff'] },
  { label: 'Queue', path: '/staff/queue', icon: Clock, roles: ['staff'] },
  { label: 'Support', path: '/staff/support', icon: Headset, roles: ['staff'] },
  { label: 'Profile', path: '/staff/profile', icon: UserCircle, roles: ['staff'] },

  // Patient routes
  { label: 'Dashboard', path: '/patient', icon: LayoutDashboard, roles: ['patient'] },
  { label: 'Symptom Checker', path: '/patient/symptom-checker', icon: Stethoscope, roles: ['patient'] },
  { label: 'Medical Imaging', path: '/patient/imaging', icon: FileText, roles: ['patient'] },
  { label: 'Risk Prediction', path: '/patient/risk-prediction', icon: ClipboardList, roles: ['patient'] },
  { label: 'Appointments', path: '/patient/appointments', icon: Calendar, roles: ['patient'] },
  { label: 'Book Appointment', path: '/patient/appointments/book', icon: ClipboardList, roles: ['patient'] },
  { label: 'Messages', path: '/patient/messages', icon: MessageSquare, roles: ['patient'] },
  { label: 'Records', path: '/patient/records', icon: FolderOpen, roles: ['patient'] },
  { label: 'Medical Records', path: '/patient/medical-records', icon: FileText, roles: ['patient'] },
  { label: 'Profile', path: '/patient/profile', icon: UserCircle, roles: ['patient'] },
  { label: 'Privacy & Data', path: '/patient/privacy', icon: ShieldAlert, roles: ['patient'] },
];

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle }) => {
  const { user } = useAuth();
  const location = useLocation();

  const filteredNavItems = navItems.filter(item =>
    user && item.roles.includes(user.role)
  );

  React.useEffect(() => {
    // TEMP LOG - remove after debugging
    console.log('Sidebar debug - user:', user, 'filteredNavItems:', filteredNavItems, 'location:', location.pathname);
  }, [user, filteredNavItems, location.pathname]);

  const isActive = (path: string) => {
    if (location.pathname === path) return true;

    if (path === `/${user?.role}`) {
      return false;
    }

    if (location.pathname.startsWith(path)) {
      const hasMoreSpecificMatch = filteredNavItems.some(
        item => item.path !== path && location.pathname.startsWith(item.path) && item.path.length > path.length
      );
      return !hasMoreSpecificMatch;
    }

    return false;
  };

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 h-screen border-r border-sidebar-border transition-all duration-300 ease-in-out',
        isCollapsed ? 'w-20' : 'w-64'
      )}
      style={{ background: 'var(--gradient-sidebar)' }}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          {/* Logo Image */}
          <div className="animate-logo-glow-sm">
            <img
              src={infinityLogo}
              alt="Infinity"
              className={cn(
                "object-contain rounded-full transition-all duration-300",
                isCollapsed ? "w-10 h-10" : "w-10 h-10"
              )}
            />
          </div>
          {!isCollapsed && (
            <div className="animate-fade-in">
              <h1 className="font-display font-bold text-foreground">Infinity</h1>
              <p className="text-xs text-primary tracking-wider uppercase">Medical Technology</p>
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="p-2 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin">
        <ul className="space-y-1">
          {filteredNavItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === `/${user?.role}`}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                  isActive(item.path)
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-sidebar-foreground hover:bg-primary/10 hover:text-primary'
                )}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" />
                {!isCollapsed && (
                  <span className="animate-fade-in truncate">{item.label}</span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Role indicator */}
      {!isCollapsed && user && (
        <div className="p-4 border-t border-sidebar-border">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-primary/10 border border-primary/30">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/20">
              <Stethoscope className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground capitalize">{user.role}</p>
              <p className="text-xs text-primary">Portal</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;