import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  Menu,
  Bell,
  LogOut,
  User,
  Settings,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface HeaderProps {
  onMenuClick: () => void;
  isSidebarCollapsed: boolean;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, isSidebarCollapsed }) => {
  const { user, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
  };

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-30 h-16 bg-card/80 backdrop-blur-sm border-b border-border transition-all duration-300',
        isSidebarCollapsed ? 'left-20' : 'left-64'
      )}
    >
      <div className="flex h-full items-center justify-between px-4 md:px-6">
        {/* Left section */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onMenuClick} aria-label="Toggle menu" className="lg:hidden">
            <Menu className="h-5 w-5 text-foreground" />
          </Button>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Welcome back, <span className="text-primary">{user?.firstName || 'user'}</span>
            </h2>
            <p className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
            <Bell className="h-5 w-5 text-muted-foreground" />
            <span className="absolute top-1 right-1 h-2.5 w-2.5 rounded-full bg-destructive border-2 border-card" />
          </Button>

          {/* User dropdown */}
          <div className="relative">
            <Button
              variant="outline"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={cn(
                "flex items-center gap-3 h-12 pl-2 pr-4 rounded-full border-border/50 bg-card/40 hover:bg-card/80 hover:border-primary/50 transition-all duration-300 backdrop-blur-sm",
                isDropdownOpen && "bg-card border-primary/50 shadow-glow-sm"
              )}
              aria-expanded={isDropdownOpen}
            >
              <div className="relative h-8 w-8 rounded-full overflow-hidden border border-primary/20 bg-primary/10 flex items-center justify-center group-hover:border-primary/40 transition-colors">
                <span className="text-sm font-bold text-primary">
                  {user?.firstName?.[0]?.toUpperCase() || 'U'}
                </span>
              </div>

              <div className="hidden md:flex flex-col items-start justify-center -space-y-0.5">
                <p className="text-sm font-medium text-foreground leading-tight">
                  {user?.firstName || 'User'}
                </p>
                <span className="text-[10px] font-semibold text-primary/80 uppercase tracking-wider">
                  {user?.role || 'patient'}
                </span>
              </div>

              <ChevronDown className={cn(
                'h-4 w-4 text-muted-foreground transition-transform duration-300 ml-1 hidden md:block',
                isDropdownOpen && 'rotate-180 text-primary'
              )} />
            </Button>

            {/* Dropdown menu */}
            {isDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsDropdownOpen(false)}
                />
                <div className="absolute right-0 top-full mt-3 w-64 rounded-2xl bg-card border border-border/50 shadow-xl z-50 animate-scale-in overflow-hidden ring-1 ring-white/5 origin-top-right">
                  <div className="p-4 border-b border-border/40 bg-muted/20">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shadow-inner">
                        <span className="text-sm font-bold text-primary">
                          {user?.firstName?.[0]?.toUpperCase() || 'U'}
                        </span>
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-semibold text-foreground truncate">
                          {user?.firstName || 'User'} {user?.lastName || ''}
                        </span>
                        <span className="text-xs text-muted-foreground truncate">
                          {user?.email || `${(user?.firstName || 'user').toLowerCase()}@example.com`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-2 flex flex-col gap-1">
                    <Link
                      to={`/${user?.role}/profile`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-primary/10 transition-colors group"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <User className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      Profile
                    </Link>
                    <Link
                      to={`/${user?.role}/settings`}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-primary/10 transition-colors group"
                      onClick={() => setIsDropdownOpen(false)}
                    >
                      <Settings className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                      Settings
                    </Link>

                    <div className="my-1 border-t border-border/40" />

                    <Button
                      variant="ghost"
                      onClick={handleLogout}
                      className="w-full justify-start text-destructive/90 hover:text-destructive hover:bg-destructive/10 px-3 py-2.5 h-auto rounded-xl font-medium transition-colors group"
                    >
                      <LogOut className="h-4 w-4 mr-0 text-destructive/70 group-hover:text-destructive transition-colors" />
                      Logout
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;