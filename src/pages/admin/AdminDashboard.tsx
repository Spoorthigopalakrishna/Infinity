import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Calendar, DollarSign, Activity, TrendingUp, Clock, UserPlus, FileText } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import userService from '@/services/userService';
import type { AdminStats } from '@/types';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await userService.getAdminStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of your healthcare platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="animate-slide-up delay-75">
          <StatCard
            title="Total Users"
            value={stats?.totalUsers || 0}
            icon={Users}
            variant="primary"
            trend={{ value: 12, isPositive: true }}
          />
        </div>
        <div className="animate-slide-up delay-100">
          <StatCard
            title="Total Doctors"
            value={stats?.totalDoctors || 0}
            icon={Activity}
            variant="info"
            trend={{ value: 8, isPositive: true }}
          />
        </div>
        <div className="animate-slide-up delay-150">
          <StatCard
            title="Total Patients"
            value={stats?.totalPatients || 0}
            icon={UserPlus}
            variant="success"
            trend={{ value: 15, isPositive: true }}
          />
        </div>
        <div className="animate-slide-up delay-200">
          <StatCard
            title="Revenue"
            value={stats?.revenue ? `₹${(stats.revenue).toLocaleString('en-IN')}` : '₹0'}
            icon={DollarSign}
            variant="warning"
            trend={{ value: 23, isPositive: true }}
          />
        </div>
      </div>

      {/* Appointments Overview */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="animate-slide-up delay-300">
          <StatCard
            title="Total Appointments"
            value={stats?.totalAppointments || 0}
            icon={Calendar}
          />
        </div>
        <div className="animate-slide-up delay-500">
          <StatCard
            title="Upcoming"
            value={stats?.upcomingAppointments || 0}
            icon={Clock}
            variant="info"
          />
        </div>
        <div className="animate-slide-up delay-700">
          <StatCard
            title="Completed"
            value={stats?.completedAppointments || 0}
            icon={TrendingUp}
            variant="success"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm animate-slide-up delay-700">
        <h2 className="font-display font-semibold text-lg text-foreground mb-4">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            onClick={() => navigate('/admin/users')}
            className="flex items-center gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors"
          >
            <Users className="h-5 w-5 text-primary" />
            <span className="font-medium text-foreground">Manage Users</span>
          </button>
          <button
            onClick={() => navigate('/admin/appointments')}
            className="flex items-center gap-3 p-4 rounded-lg bg-info/5 border border-info/20 hover:bg-info/10 transition-colors"
          >
            <Calendar className="h-5 w-5 text-info" />
            <span className="font-medium text-foreground">View Appointments</span>
          </button>
          <button
            onClick={() => navigate('/admin/reports')}
            className="flex items-center gap-3 p-4 rounded-lg bg-success/5 border border-success/20 hover:bg-success/10 transition-colors"
          >
            <FileText className="h-5 w-5 text-success" />
            <span className="font-medium text-foreground">Generate Reports</span>
          </button>
          <button
            className="flex items-center gap-3 p-4 rounded-lg bg-warning/5 border border-warning/20 hover:bg-warning/10 transition-colors cursor-not-allowed opacity-70"
            title="Coming Soon"
          >
            <DollarSign className="h-5 w-5 text-warning" />
            <span className="font-medium text-foreground">Financial Overview</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
