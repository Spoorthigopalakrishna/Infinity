import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Calendar, DollarSign, Activity, TrendingUp, Clock, UserPlus, FileText } from 'lucide-react';
import StatCard from '@/components/dashboard/StatCard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import userService from '@/services/userService';
import type { AdminStats } from '@/types';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { toast } from 'sonner';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data for charts
  const bedAvailabilityData = [
    { name: 'Occupied', value: 70, color: '#ef4444' },
    { name: 'Available', value: 30, color: '#22c55e' },
  ];

  const revenueTrendsData = [
    { month: 'Jan', revenue: 500000 },
    { month: 'Feb', revenue: 520000 },
    { month: 'Mar', revenue: 480000 },
    { month: 'Apr', revenue: 550000 },
    { month: 'May', revenue: 530000 },
    { month: 'Jun', revenue: 570000 },
  ];

  const staffAvailabilityData = [
    { department: 'Doctors', available: 8, total: 10 },
    { department: 'Nurses', available: 15, total: 20 },
    { department: 'Admin', available: 5, total: 6 },
  ];

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await userService.getAdminStats();
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats:', error);
        toast.error('Failed to load dashboard statistics.');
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Admin Dashboard - System Overview</h1>
          <p className="text-muted-foreground">Overview of your healthcare platform</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <button aria-label="View recent activity" className="p-2 rounded-lg hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Activity className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Row 1 (Overview Section) */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Total Patients Card */}
        <div className="animate-slide-up delay-75">
          <StatCard
            title="Total Patients"
            value={stats?.totalPatients || 1250}
            icon={UserPlus}
            variant="primary"
            trend={{ value: 15, isPositive: true }}
          />
        </div>

        {/* Bed Availability Pie Chart */}
        <div className="animate-slide-up delay-300">
          <Card>
            <CardHeader>
              <CardTitle>Bed Availability</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{ occupied: { label: "Occupied", color: "#ef4444" }, available: { label: "Available", color: "#22c55e" } }}>
                <PieChart>
                  <Pie
                    data={bedAvailabilityData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {bedAvailabilityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Emergency Cases Card */}
        <div className="animate-slide-up delay-100">
          <StatCard
            title="Emergency Cases"
            value={45}
            icon={Activity}
            variant="warning"
            trend={{ value: 5, isPositive: false }}
          />
        </div>
      </div>

      {/* Row 2 (Operations & Performance Section) */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Trends Bar Chart */}
        <div className="animate-slide-up delay-500">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{ revenue: { label: "Revenue", color: "hsl(var(--primary))" } }}>
                <BarChart data={revenueTrendsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Staff Availability Table */}
        <Card className="animate-slide-up delay-700">
          <CardHeader>
            <CardTitle>Staff Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2">Department</th>
                    <th className="text-left py-2">Available</th>
                    <th className="text-left py-2">Total</th>
                    <th className="text-left py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {staffAvailabilityData.map((staff, index) => (
                    <tr key={index} className="border-b border-border/50">
                      <td className="py-2 truncate">{staff.department}</td>
                      <td className="py-2">{staff.available}</td>
                      <td className="py-2">{staff.total}</td>
                      <td className="py-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${staff.available / staff.total > 0.8 ? 'bg-success/10 text-success' :
                            staff.available / staff.total > 0.5 ? 'bg-warning/10 text-warning' :
                              'bg-destructive/10 text-destructive'
                          }`}>
                          {staff.available / staff.total > 0.8 ? 'Good' :
                            staff.available / staff.total > 0.5 ? 'Moderate' : 'Low'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="bg-card rounded-xl border border-border p-6 shadow-sm animate-slide-up delay-700">
        <h2 className="font-display font-semibold text-lg text-foreground mb-4">Quick Actions</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <button
            onClick={() => navigate('/admin/users')}
            className="flex items-center gap-3 p-4 rounded-lg bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Users className="h-5 w-5 text-primary" aria-hidden="true" />
            <span className="font-medium text-foreground truncate">Manage Users</span>
          </button>
          <button
            onClick={() => navigate('/admin/appointments')}
            className="flex items-center gap-3 p-4 rounded-lg bg-info/5 border border-info/20 hover:bg-info/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Calendar className="h-5 w-5 text-info" aria-hidden="true" />
            <span className="font-medium text-foreground truncate">View Appointments</span>
          </button>
          <button
            onClick={() => navigate('/admin/reports')}
            className="flex items-center gap-3 p-4 rounded-lg bg-success/5 border border-success/20 hover:bg-success/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FileText className="h-5 w-5 text-success" aria-hidden="true" />
            <span className="font-medium text-foreground truncate">Generate Reports</span>
          </button>
          <button
            className="flex items-center gap-3 p-4 rounded-lg bg-warning/5 border border-warning/20 hover:bg-warning/10 transition-colors cursor-not-allowed opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title="Coming Soon"
          >
            <DollarSign className="h-5 w-5 text-warning" aria-hidden="true" />
            <span className="font-medium text-foreground truncate">Financial Overview</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
