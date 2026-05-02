import React, { useState } from 'react';
import {
    FileText,
    Download,
    Filter,
    Calendar as CalendarIcon,
    TrendingUp,
    Users,
    Activity,
    DollarSign,
    ChevronDown,
    Printer,
    Share2,
    Table as TableIcon,
    BarChart3,
    PieChart as PieChartIcon
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend
} from 'recharts';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';

const AdminReportsPage: React.FC = () => {
    const [reportType, setReportType] = useState('clinical');
    const [dateRange, setDateRange] = useState('last-30');

    // Mock data for Patient Growth
    const patientGrowthData = [
        { month: 'Jan', total: 850, new: 45 },
        { month: 'Feb', total: 910, new: 60 },
        { month: 'Mar', total: 980, new: 70 },
        { month: 'Apr', total: 1050, new: 70 },
        { month: 'May', total: 1120, new: 85 },
        { month: 'Jun', total: 1250, new: 130 },
    ];

    // Mock data for Department Performance
    const departmentData = [
        { name: 'Cardiology', appointments: 145, revenue: 28500 },
        { name: 'Neurology', appointments: 98, revenue: 22400 },
        { name: 'Pediatrics', appointments: 187, revenue: 15600 },
        { name: 'Orthopedics', appointments: 112, revenue: 31200 },
        { name: 'General', appointments: 245, revenue: 18400 },
    ];

    // Mock data for Appointment Status
    const statusData = [
        { name: 'Completed', value: 75, color: '#22c55e' },
        { name: 'Cancelled', value: 12, color: '#ef4444' },
        { name: 'No-show', value: 8, color: '#f59e0b' },
        { name: 'Rescheduled', value: 5, color: '#3b82f6' },
    ];

    // Mock data for Financial Trends
    const financialData = [
        { date: '2024-05-01', revenue: 4200, expenses: 3100 },
        { date: '2024-05-08', revenue: 4800, expenses: 3200 },
        { date: '2024-05-15', revenue: 5100, expenses: 3400 },
        { date: '2024-05-22', revenue: 4600, expenses: 3300 },
        { date: '2024-05-29', revenue: 5400, expenses: 3500 },
    ];

    const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

    return (
        <div className="space-y-8 animate-fade-in pb-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-display font-bold text-foreground">Advanced Reports & Analytics</h1>
                    <p className="text-muted-foreground mt-1">Generate and analyze system-wide healthcare data</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <Button variant="outline" className="flex items-center gap-2">
                        <Share2 className="h-4 w-4" />
                        Share
                    </Button>
                    <Button variant="outline" className="flex items-center gap-2">
                        <Printer className="h-4 w-4" />
                        Print
                    </Button>
                    <Button className="flex items-center gap-2 bg-primary hover:bg-primary/90">
                        <Download className="h-4 w-4" />
                        Export CSV
                    </Button>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-card border border-border shadow-sm">
                <div className="flex items-center gap-2 min-w-[200px]">
                    <Filter className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium mr-2">Filters:</span>
                    <Select defaultValue={dateRange} onValueChange={setDateRange}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Date Range" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="last-7">Last 7 Days</SelectItem>
                            <SelectItem value="last-30">Last 30 Days</SelectItem>
                            <SelectItem value="last-90">Last 90 Days</SelectItem>
                            <SelectItem value="last-year">Last Year</SelectItem>
                            <SelectItem value="custom">Custom Range</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Select defaultValue="all-departments">
                    <SelectTrigger className="w-[200px]">
                        <SelectValue placeholder="Department" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all-departments">All Departments</SelectItem>
                        <SelectItem value="cardiology">Cardiology</SelectItem>
                        <SelectItem value="neurology">Neurology</SelectItem>
                        <SelectItem value="pediatrics">Pediatrics</SelectItem>
                        <SelectItem value="orthopedics">Orthopedics</SelectItem>
                    </SelectContent>
                </Select>

                <Select defaultValue="all-doctors">
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Doctor" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all-doctors">All Doctors</SelectItem>
                        <SelectItem value="dr-smith">Dr. Sarah Smith</SelectItem>
                        <SelectItem value="dr-johnson">Dr. Michael Johnson</SelectItem>
                    </SelectContent>
                </Select>

                <div className="md:ml-auto">
                    <Button variant="ghost" className="text-primary hover:text-primary/80">
                        Reset Filters
                    </Button>
                </div>
            </div>

            {/* Quick Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
                                <h3 className="text-2xl font-bold">$124,500</h3>
                            </div>
                            <div className="p-2 bg-blue-500/10 rounded-lg">
                                <DollarSign className="h-6 w-6 text-blue-500" />
                            </div>
                        </div>
                        <div className="flex items-center mt-4 text-sm text-green-600 font-medium">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            <span>+12.5% from last month</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-purple-500 hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Active Patients</p>
                                <h3 className="text-2xl font-bold">1,250</h3>
                            </div>
                            <div className="p-2 bg-purple-500/10 rounded-lg">
                                <Users className="h-6 w-6 text-purple-500" />
                            </div>
                        </div>
                        <div className="flex items-center mt-4 text-sm text-green-600 font-medium">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            <span>+8.2% from last month</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-emerald-500 hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Avg. Consultation</p>
                                <h3 className="text-2xl font-bold">24 min</h3>
                            </div>
                            <div className="p-2 bg-emerald-500/10 rounded-lg">
                                <Activity className="h-6 w-6 text-emerald-500" />
                            </div>
                        </div>
                        <div className="flex items-center mt-4 text-sm text-red-600 font-medium">
                            <TrendingUp className="h-4 w-4 mr-1 rotate-180" />
                            <span>-2 min from last month</span>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-amber-500 hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground mb-1">Satisfaction Rate</p>
                                <h3 className="text-2xl font-bold">94.8%</h3>
                            </div>
                            <div className="p-2 bg-amber-500/10 rounded-lg">
                                <FileText className="h-6 w-6 text-amber-500" />
                            </div>
                        </div>
                        <div className="flex items-center mt-4 text-sm text-green-600 font-medium">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            <span>+1.5% from last month</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid grid-cols-4 w-full md:w-[600px] mb-8">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="financial">Financials</TabsTrigger>
                    <TabsTrigger value="clinical">Clinical</TabsTrigger>
                    <TabsTrigger value="staff">Operations</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Patient Growth Chart */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="h-5 w-5 text-primary" />
                                    Patient Growth Trend
                                </CardTitle>
                                <CardDescription>Monthly new and total patient volume</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="h-[350px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={patientGrowthData}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="month" />
                                            <YAxis />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="total" name="Total Patients" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                            <Bar dataKey="new" name="New Patients" fill="#10b981" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Appointment Status Distribution */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <PieChartIcon className="h-5 w-5 text-primary" />
                                    Appointment Outcomes
                                </CardTitle>
                                <CardDescription>Distribution of appointment statuses</CardDescription>
                            </CardHeader>
                            <CardContent className="flex flex-col items-center">
                                <div className="h-[300px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={statusData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {statusData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend verticalAlign="bottom" height={36} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="grid grid-cols-2 gap-4 w-full mt-4">
                                    {statusData.map((item) => (
                                        <div key={item.name} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                                            <span className="text-sm font-medium">{item.name}</span>
                                            <span className="font-bold">{item.value}%</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Department Performance Table */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2">
                                    <TableIcon className="h-5 w-5 text-primary" />
                                    Departmental Performance
                                </CardTitle>
                                <CardDescription>Appointments and revenue by medical department</CardDescription>
                            </div>
                            <Button variant="ghost" size="sm" className="text-primary">
                                View Full Table
                            </Button>
                        </CardHeader>
                        <CardContent>
                            <div className="relative overflow-x-auto rounded-lg border border-border">
                                <table className="w-full text-sm text-left">
                                    <thead className="bg-muted/50 text-muted-foreground uppercase text-xs">
                                        <tr>
                                            <th className="px-6 py-3 font-semibold">Department</th>
                                            <th className="px-6 py-3 font-semibold text-center">Appointments</th>
                                            <th className="px-6 py-3 font-semibold text-right">Revenue</th>
                                            <th className="px-6 py-3 font-semibold text-center">Trend</th>
                                            <th className="px-6 py-3 font-semibold text-right">Efficiency</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {departmentData.map((dept, i) => (
                                            <tr key={dept.name} className="hover:bg-muted/30 transition-colors">
                                                <td className="px-6 py-4 font-medium text-foreground">{dept.name}</td>
                                                <td className="px-6 py-4 text-center">{dept.appointments}</td>
                                                <td className="px-6 py-4 text-right font-mono">${dept.revenue.toLocaleString()}</td>
                                                <td className="px-6 py-4 text-center">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${i % 3 === 0 ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                                                        <TrendingUp className="h-3 w-3 mr-1" />
                                                        {8 + i}%
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Progress value={85 - i * 5} className="w-16 h-1.5" />
                                                        <span className="text-xs font-medium">{85 - i * 5}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="financial" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Revenue vs Expenses</CardTitle>
                            <CardDescription>Weekly comparison of operational financials</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="h-[400px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={financialData}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                        <XAxis dataKey="date" />
                                        <YAxis />
                                        <Tooltip />
                                        <Legend />
                                        <Line type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                        <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Other tabs can be expanded as needed */}
                <TabsContent value="clinical">
                    <Card className="flex items-center justify-center p-20 text-muted-foreground italic">
                        Detailed clinical analytics modules are being initialized...
                    </Card>
                </TabsContent>

                <TabsContent value="staff">
                    <Card className="flex items-center justify-center p-20 text-muted-foreground italic">
                        Operational and staff utilization reports are coming soon.
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default AdminReportsPage;
