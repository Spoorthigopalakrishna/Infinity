/**
 * REAL-TIME CHART DATA FETCHING - COMPLETE EXAMPLE
 * 
 * This file demonstrates how to implement real-time chart data fetching
 * with visual charts that update automatically from the backend.
 */

import React, { useState } from 'react';
import RealtimeChartDisplay from '@/components/RealtimeChartDisplay';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Activity,
  Droplets,
  Heart,
  Thermometer,
  Wifi,
  WifiOff,
  RefreshCw,
} from 'lucide-react';

/**
 * ========================================
 * EXAMPLE 1: SINGLE REAL-TIME CHART
 * ========================================
 */
export const SingleChartExample: React.FC<{ patientId: string }> = ({
  patientId,
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Single Real-Time Chart</h2>
        <p className="text-muted-foreground">
          Displays blood pressure data that auto-updates every 10 seconds
        </p>
      </div>

      {/* Blood Pressure Chart with Real-Time Updates */}
      <RealtimeChartDisplay
        patientId={patientId}
        chartType="blood-pressure"
        title="Blood Pressure Monitoring"
        pollInterval={10000}  // Update every 10 seconds
        enabled={true}
      />

      {/* Code Example */}
      <Card className="bg-muted border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm">Code</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs overflow-x-auto bg-black/50 p-4 rounded">
{`<RealtimeChartDisplay
  patientId="patient-123"
  chartType="blood-pressure"
  title="Blood Pressure Monitoring"
  pollInterval={10000}
  enabled={true}
/>`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
};

/**
 * ========================================
 * EXAMPLE 2: MULTIPLE CHARTS WITH CONTROLS
 * ========================================
 */
export const MultipleChartsExample: React.FC<{ patientId: string }> = ({
  patientId,
}) => {
  const [pollInterval, setPollInterval] = useState(10000);
  const [enabledCharts, setEnabledCharts] = useState({
    'blood-pressure': true,
    'blood-sugar': true,
    'heart-rate': true,
    'temperature': true,
  });

  const toggleChart = (chartType: keyof typeof enabledCharts) => {
    setEnabledCharts((prev) => ({
      ...prev,
      [chartType]: !prev[chartType],
    }));
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Multiple Real-Time Charts</h2>
        <p className="text-muted-foreground">
          All metrics update simultaneously with configurable refresh rate
        </p>
      </div>

      {/* Control Panel */}
      <Card className="bg-card border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm">Controls</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Poll Interval Slider */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium">
                Auto-Refresh Interval
              </label>
              <span className="text-sm text-primary font-semibold">
                {pollInterval / 1000}s
              </span>
            </div>
            <input
              type="range"
              min="5000"
              max="60000"
              step="5000"
              value={pollInterval}
              onChange={(e) => setPollInterval(Number(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>5s (Fast)</span>
              <span>60s (Slow)</span>
            </div>
          </div>

          {/* Chart Toggle Buttons */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {Object.entries(enabledCharts).map(([chart, enabled]) => (
              <button
                key={chart}
                onClick={() =>
                  toggleChart(chart as keyof typeof enabledCharts)
                }
                className={`px-3 py-2 rounded text-sm font-medium transition-all ${
                  enabled
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {chart === 'blood-pressure' && '🩸 BP'}
                {chart === 'blood-sugar' && '🩸 Sugar'}
                {chart === 'heart-rate' && '❤️ HR'}
                {chart === 'temperature' && '🌡️ Temp'}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {enabledCharts['blood-pressure'] && (
          <RealtimeChartDisplay
            patientId={patientId}
            chartType="blood-pressure"
            title="Blood Pressure"
            pollInterval={pollInterval}
          />
        )}

        {enabledCharts['blood-sugar'] && (
          <RealtimeChartDisplay
            patientId={patientId}
            chartType="blood-sugar"
            title="Blood Sugar Level"
            pollInterval={pollInterval}
          />
        )}

        {enabledCharts['heart-rate'] && (
          <RealtimeChartDisplay
            patientId={patientId}
            chartType="heart-rate"
            title="Heart Rate"
            pollInterval={pollInterval}
          />
        )}

        {enabledCharts['temperature'] && (
          <RealtimeChartDisplay
            patientId={patientId}
            chartType="temperature"
            title="Body Temperature"
            pollInterval={pollInterval}
          />
        )}
      </div>
    </div>
  );
};

/**
 * ========================================
 * EXAMPLE 3: CHART WITH CUSTOM HOOK USAGE
 * ========================================
 */
export const CustomHookExample: React.FC<{ patientId: string }> = ({
  patientId,
}) => {
  // This example shows direct hook usage without the pre-built component
  const { useRealtimeChartData } = require('@/hooks/useRealtimeChartData');

  const {
    chartData,
    isLoading,
    isConnected,
    error,
    refetch,
  } = useRealtimeChartData({
    patientId,
    chartType: 'blood-sugar',
    pollInterval: 10000,
    enabled: true,
  });

  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Direct Hook Usage</h2>
        <p className="text-muted-foreground">
          Using the useRealtimeChartData hook directly with Recharts
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-3 gap-4">
        <StatusCard
          icon={<Wifi className="h-4 w-4" />}
          label="Connection"
          value={isConnected ? 'Connected' : 'Offline'}
          color={isConnected ? 'text-green-500' : 'text-red-500'}
        />
        <StatusCard
          icon={<RefreshCw className="h-4 w-4" />}
          label="Loading"
          value={isLoading ? 'Fetching...' : 'Ready'}
          color={isLoading ? 'text-yellow-500' : 'text-green-500'}
        />
        <StatusCard
          icon={error ? <WifiOff className="h-4 w-4" /> : <Thermometer className="h-4 w-4" />}
          label="Status"
          value={error ? 'Error' : 'Healthy'}
          color={error ? 'text-red-500' : 'text-green-500'}
        />
      </div>

      {/* Data Display */}
      <Card className="bg-card border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm">Real-Time Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {chartData && (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Metric Label</p>
                  <p className="font-semibold">{chartData.label}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Unit</p>
                  <p className="font-semibold">{chartData.unit}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Data Points</p>
                  <p className="font-semibold">{chartData.data.length}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Last Updated</p>
                  <p className="font-semibold text-xs">
                    {new Date(chartData.lastUpdated).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              {/* Latest Data Point */}
              <div className="bg-muted/50 p-3 rounded">
                <p className="text-xs text-muted-foreground mb-2">Latest Data Point</p>
                <pre className="text-xs overflow-x-auto">
                  {JSON.stringify(
                    chartData.data[chartData.data.length - 1],
                    null,
                    2
                  )}
                </pre>
              </div>
            </>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 p-3 rounded text-sm text-red-600">
              ⚠️ {error}
            </div>
          )}

          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90 disabled:opacity-50 text-sm font-medium"
          >
            {isLoading ? 'Refreshing...' : 'Manual Refresh'}
          </button>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card className="bg-muted border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm">Code</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs overflow-x-auto bg-black/50 p-4 rounded">
{`import { useRealtimeChartData } from '@/hooks/useRealtimeChartData';

const { chartData, isLoading, isConnected, error, refetch } = 
  useRealtimeChartData({
    patientId: 'patient-123',
    chartType: 'blood-sugar',
    pollInterval: 10000,  // Update every 10s
    enabled: true
  });

// Use chartData.data with your chart library
// chartData.data = [
//   { timestamp, value: 95 },
//   { timestamp, value: 98 },
//   ...
// ]`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
};

/**
 * ========================================
 * EXAMPLE 4: RESPONSIVE DASHBOARD
 * ========================================
 */
export const ResponsiveDashboardExample: React.FC<{ patientId: string }> = ({
  patientId,
}) => {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshRate, setRefreshRate] = useState(10000);

  return (
    <div className="w-full min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-4xl font-bold">Health Dashboard</h1>
          <p className="text-lg text-muted-foreground">
            Real-time monitoring with auto-refreshing charts
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <QuickStatCard
            icon={<Activity className="h-5 w-5" />}
            label="Blood Pressure"
            value="120/80"
            status="Normal"
            color="text-red-500"
          />
          <QuickStatCard
            icon={<Droplets className="h-5 w-5" />}
            label="Blood Sugar"
            value="95"
            status="mg/dL"
            color="text-yellow-500"
          />
          <QuickStatCard
            icon={<Heart className="h-5 w-5" />}
            label="Heart Rate"
            value="72"
            status="bpm"
            color="text-pink-500"
          />
          <QuickStatCard
            icon={<Thermometer className="h-5 w-5" />}
            label="Temperature"
            value="98.6"
            status="°F"
            color="text-purple-500"
          />
        </div>

        {/* Settings */}
        <Card className="bg-card border-primary/20">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Monitoring Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Auto-Refresh</p>
                <p className="text-xs text-muted-foreground">
                  Automatically update all charts
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="w-5 h-5"
              />
            </div>

            {autoRefresh && (
              <div>
                <label className="text-sm font-medium">
                  Refresh Rate: {refreshRate / 1000}s
                </label>
                <input
                  type="range"
                  min="5000"
                  max="60000"
                  step="5000"
                  value={refreshRate}
                  onChange={(e) => setRefreshRate(Number(e.target.value))}
                  className="w-full mt-2"
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <RealtimeChartDisplay
            patientId={patientId}
            chartType="blood-pressure"
            pollInterval={autoRefresh ? refreshRate : 0}
            enabled={autoRefresh}
          />
          <RealtimeChartDisplay
            patientId={patientId}
            chartType="blood-sugar"
            pollInterval={autoRefresh ? refreshRate : 0}
            enabled={autoRefresh}
          />
          <RealtimeChartDisplay
            patientId={patientId}
            chartType="heart-rate"
            pollInterval={autoRefresh ? refreshRate : 0}
            enabled={autoRefresh}
          />
          <RealtimeChartDisplay
            patientId={patientId}
            chartType="temperature"
            pollInterval={autoRefresh ? refreshRate : 0}
            enabled={autoRefresh}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * ========================================
 * HELPER COMPONENTS
 * ========================================
 */

const StatusCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}> = ({ icon, label, value, color }) => (
  <Card className="bg-card border-primary/20">
    <CardContent className="pt-6">
      <div className="flex items-center gap-3">
        <div className={color}>{icon}</div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="font-semibold">{value}</p>
        </div>
      </div>
    </CardContent>
  </Card>
);

const QuickStatCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  status: string;
  color: string;
}> = ({ icon, label, value, status, color }) => (
  <Card className="bg-card border-primary/20">
    <CardContent className="pt-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground mb-1">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground mt-1">{status}</p>
        </div>
        <div className={`${color} opacity-50`}>{icon}</div>
      </div>
    </CardContent>
  </Card>
);

/**
 * ========================================
 * USAGE IN YOUR PAGES
 * ========================================
 * 
 * In your pages directory:
 * 
 * import { ResponsiveDashboardExample } from '@/examples/RealtimeChartExamples';
 * 
 * export default function Dashboard() {
 *   const { patientId } = useParams();
 *   return <ResponsiveDashboardExample patientId={patientId} />;
 * }
 */
