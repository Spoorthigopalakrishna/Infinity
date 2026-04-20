import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import RealtimeChartDisplay from '@/components/RealtimeChartDisplay';
import { Activity, Droplets, Heart, Thermometer } from 'lucide-react';

/**
 * Real-time Health Metrics Dashboard
 * 
 * This is a complete example showing:
 * 1. How to fetch real-time data from the backend
 * 2. How to display charts with live updates
 * 3. How to handle multiple metrics simultaneously
 * 
 * Key Features:
 * - Auto-polling from backend every 10 seconds
 * - Real-time chart updates
 * - Connection status indicator
 * - Error handling with fallback mock data
 * - Manual refresh capability
 */
export const RealtimeHealthMetricsDashboard: React.FC<{ patientId: string }> = ({
  patientId,
}) => {
  const [pollInterval, setPollInterval] = useState(10000); // 10 seconds

  return (
    <div className="w-full space-y-6 p-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          Real-Time Health Monitoring
        </h1>
        <p className="text-muted-foreground">
          Live health metrics updates from the backend
        </p>
      </div>

      {/* Poll Interval Control */}
      <Card className="bg-card border border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">
                Poll Interval: {pollInterval / 1000}s
              </label>
              <input
                type="range"
                min="5000"
                max="60000"
                step="5000"
                value={pollInterval}
                onChange={(e) => setPollInterval(Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-2">
                <span>5s</span>
                <span>60s</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Blood Pressure Chart */}
        <RealtimeChartDisplay
          patientId={patientId}
          chartType="blood-pressure"
          title="Blood Pressure Monitoring"
          pollInterval={pollInterval}
          className="col-span-full md:col-span-1"
        />

        {/* Blood Sugar Chart */}
        <RealtimeChartDisplay
          patientId={patientId}
          chartType="blood-sugar"
          title="Blood Sugar Levels"
          pollInterval={pollInterval}
          className="col-span-full md:col-span-1"
        />

        {/* Heart Rate Chart */}
        <RealtimeChartDisplay
          patientId={patientId}
          chartType="heart-rate"
          title="Heart Rate Monitor"
          pollInterval={pollInterval}
          className="col-span-full md:col-span-1"
        />

        {/* Temperature Chart */}
        <RealtimeChartDisplay
          patientId={patientId}
          chartType="temperature"
          title="Body Temperature"
          pollInterval={pollInterval}
          className="col-span-full md:col-span-1"
        />
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <MetricInfoCard
          icon={<Activity className="h-5 w-5" />}
          label="Blood Pressure"
          value="Normal Range"
          color="bg-red-500"
        />
        <MetricInfoCard
          icon={<Droplets className="h-5 w-5" />}
          label="Blood Sugar"
          value="Optimal"
          color="bg-yellow-500"
        />
        <MetricInfoCard
          icon={<Heart className="h-5 w-5" />}
          label="Heart Rate"
          value="Stable"
          color="bg-pink-500"
        />
        <MetricInfoCard
          icon={<Thermometer className="h-5 w-5" />}
          label="Temperature"
          value="Normal"
          color="bg-purple-500"
        />
      </div>

      {/* Implementation Guide */}
      <Card className="bg-card border border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Implementation Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div>
            <h4 className="font-semibold text-foreground mb-2">1. Hook Usage</h4>
            <code className="block bg-muted p-3 rounded text-xs overflow-x-auto">
              {`const { chartData, isLoading, isConnected, error } = 
  useRealtimeChartData({
    patientId: "patient-123",
    chartType: "blood-pressure",
    pollInterval: 10000, // 10 seconds
    enabled: true,
    maxDataPoints: 20
  });`}
            </code>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-2">2. Component Usage</h4>
            <code className="block bg-muted p-3 rounded text-xs overflow-x-auto">
              {`<RealtimeChartDisplay
  patientId="patient-123"
  chartType="blood-pressure"
  pollInterval={10000}
  title="Blood Pressure Chart"
/>`}
            </code>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-2">3. Backend Endpoint</h4>
            <code className="block bg-muted p-3 rounded text-xs overflow-x-auto">
              {`GET /api/health-metrics/:patientId/:chartType

Response:
{
  "id": "bp-123",
  "label": "Blood Pressure",
  "unit": "mmHg",
  "data": [
    {
      "timestamp": "2024-01-15T10:30:00Z",
      "systolic": 120,
      "diastolic": 80
    }
  ],
  "lastUpdated": "2024-01-15T10:30:00Z"
}`}
            </code>
          </div>

          <div>
            <h4 className="font-semibold text-foreground mb-2">Features</h4>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>✅ Real-time data polling from backend</li>
              <li>✅ Automatic reconnection on error</li>
              <li>✅ Connection status indicator (green/red dot)</li>
              <li>✅ Configurable poll interval</li>
              <li>✅ Mock data fallback for development</li>
              <li>✅ Manual refresh capability</li>
              <li>✅ Performance optimized (max 20 data points)</li>
              <li>✅ Responsive charts with Recharts</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

/**
 * Metric Info Card Component
 */
const MetricInfoCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}> = ({ icon, label, value, color }) => {
  return (
    <Card className="bg-card border border-primary/20">
      <CardContent className="pt-6">
        <div className="flex items-center gap-3">
          <div className={`${color} bg-opacity-20 p-3 rounded-lg text-foreground`}>
            {icon}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-lg font-semibold text-foreground">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RealtimeHealthMetricsDashboard;
