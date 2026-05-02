import React from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRealtimeChartData } from '@/hooks/useRealtimeChartData';

interface RealtimeChartDisplayProps {
  patientId: string;
  chartType: 'blood-pressure' | 'blood-sugar' | 'heart-rate' | 'temperature';
  title?: string;
  pollInterval?: number;
  enabled?: boolean;
  className?: string;
}

/**
 * Real-time Chart Component
 * Fetches and displays live health metrics data from the backend
 * 
 * Example usage:
 * <RealtimeChartDisplay 
 *   patientId="patient-123"
 *   chartType="blood-pressure"
 *   pollInterval={5000}
 * />
 */
export const RealtimeChartDisplay: React.FC<RealtimeChartDisplayProps> = ({
  patientId,
  chartType,
  title,
  pollInterval = 10000,
  enabled = true,
  className = '',
}) => {
  const { chartData, isLoading, isConnected, error, refetch } = useRealtimeChartData({
    patientId,
    chartType,
    pollInterval,
    enabled,
  });

  if (!chartData) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{title || 'Health Chart'}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="mt-2 text-muted-foreground">Loading chart data...</p>
            </div>
          )}
          {!isLoading && error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    );
  }

  const formattedData = chartData.data.map((point) => ({
    time: new Date(point.timestamp).toLocaleTimeString(),
    timestamp: point.timestamp,
    ...point,
  }));

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <span>{title || chartData.label}</span>
          <div className="flex items-center gap-2">
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <span className="text-xs text-muted-foreground">
              {isConnected ? 'Connected' : 'Offline'}
            </span>
          </div>
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-1">
          Unit: {chartData.unit} • Last Updated: {new Date(chartData.lastUpdated).toLocaleTimeString()}
        </p>
      </CardHeader>

      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error} - Showing mock data
            </AlertDescription>
          </Alert>
        )}

        {chartType === 'blood-pressure' ? (
          <RealtimeBloodPressureChart data={formattedData} />
        ) : (
          <RealtimeSingleMetricChart
            data={formattedData}
            metric={chartType}
            unit={chartData.unit}
          />
        )}

        <div className="mt-4 flex gap-2">
          <Button
            onClick={() => refetch()}
            disabled={isLoading}
            className="px-3 py-1 text-sm"
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </Button>
          <p className="text-xs text-muted-foreground flex items-center gap-2">
            <Wifi className="h-3 w-3" />
            Auto-refreshing every {pollInterval / 1000}s
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

type DataPoint = { time: string; timestamp: string; [key: string]: unknown };

// Blood Pressure Chart Component
const RealtimeBloodPressureChart: React.FC<{ data: DataPoint[] }> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 12 }}
          stroke="rgba(255,255,255,0.5)"
        />
        <YAxis
          tick={{ fontSize: 12 }}
          stroke="rgba(255,255,255,0.5)"
          label={{ value: 'mmHg', angle: -90, position: 'insideLeft' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(0,0,0,0.8)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '8px',
          }}
          formatter={(value: unknown) => (typeof value === 'number' ? value.toFixed(1) : String(value))}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="systolic"
          stroke="#ef4444"
          dot={false}
          isAnimationActive={true}
          name="Systolic (mmHg)"
          strokeWidth={2}
        />
        <Line
          type="monotone"
          dataKey="diastolic"
          stroke="#3b82f6"
          dot={false}
          isAnimationActive={true}
          name="Diastolic (mmHg)"
          strokeWidth={2}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

// Single Metric Chart Component (Blood Sugar, Heart Rate, Temperature)
const RealtimeSingleMetricChart: React.FC<{
  data: DataPoint[];
  metric: string;
  unit: string;
}> = ({ data, metric, unit }) => {
  const colors: Record<string, string> = {
    'blood-sugar': '#f59e0b',
    'heart-rate': '#ec4899',
    'temperature': '#8b5cf6',
  };

  const labels: Record<string, string> = {
    'blood-sugar': 'Blood Sugar (mg/dL)',
    'heart-rate': 'Heart Rate (bpm)',
    'temperature': 'Temperature (°F)',
  };

  const color = colors[metric] || '#3b82f6';
  const label = labels[metric] || 'Value';

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={color} stopOpacity={0.8} />
            <stop offset="95%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
        <XAxis
          dataKey="time"
          tick={{ fontSize: 12 }}
          stroke="rgba(255,255,255,0.5)"
        />
        <YAxis
          tick={{ fontSize: 12 }}
          stroke="rgba(255,255,255,0.5)"
          label={{ value: unit, angle: -90, position: 'insideLeft' }}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(0,0,0,0.8)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: '8px',
          }}
          formatter={(value: unknown) => (typeof value === 'number' ? value.toFixed(1) : String(value))}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={color}
          fill="url(#colorValue)"
          isAnimationActive={true}
          name={label}
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

export default RealtimeChartDisplay;
