import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Activity, Clock, AlertCircle, Zap } from 'lucide-react';

interface StatCard {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
  textColor: string;
}

const StaffDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const stats: StatCard[] = [
    {
      label: 'Active Tickets',
      value: '12',
      icon: AlertCircle,
      color: 'bg-warning/10',
      textColor: 'text-warning',
    },
    {
      label: 'Pending Support',
      value: '8',
      icon: Clock,
      color: 'bg-info/10',
      textColor: 'text-info',
    },
    {
      label: 'Resolved Today',
      value: '24',
      icon: Activity,
      color: 'bg-success/10',
      textColor: 'text-success',
    },
    {
      label: 'Response Time',
      value: '2.3m',
      icon: Zap,
      color: 'bg-primary/10',
      textColor: 'text-primary',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">
          Welcome, {user?.firstName || 'Staff'}
        </h1>
        <p className="text-muted-foreground mt-2">
          Manage patient support and operations
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-card rounded-xl border border-border p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-muted-foreground">
                  {stat.label}
                </h3>
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <Icon className={`h-5 w-5 ${stat.textColor}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button 
            onClick={() => navigate('/staff/queue')}
            className="px-4 py-3 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
          >
            Check Queue
          </button>
          <button 
            onClick={() => navigate('/staff/support')}
            className="px-4 py-3 rounded-lg border border-border text-foreground hover:bg-muted transition-colors font-medium"
          >
            View Appointments
          </button>
          <button className="px-4 py-3 rounded-lg border border-border text-foreground hover:bg-muted transition-colors font-medium">
            Manage Schedule
          </button>
          <button className="px-4 py-3 rounded-lg border border-border text-foreground hover:bg-muted transition-colors font-medium">
            Reports
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-foreground mb-4">
          Recent Activity
        </h2>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center justify-between pb-3 border-b border-border last:border-0">
              <div>
                <p className="text-sm font-medium text-foreground">
                  Patient appointment #{1001 + i}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Updated 2 hours ago
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-info/10 text-info text-xs font-medium">
                In Progress
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
