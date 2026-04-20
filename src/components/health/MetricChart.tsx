import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import type { HealthMetricDataPoint } from '@/types';

interface MetricChartProps {
  data: HealthMetricDataPoint[];
  label: string;
  unit: string;
  color?: string;
  isLoading?: boolean;
  error?: string | null;
}

const MetricChart: React.FC<MetricChartProps> = ({
  data,
  label,
  unit,
  color = '#3b82f6',
  isLoading = false,
  error = null,
}) => {
  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        <p>Error loading {label.toLowerCase()}: {error}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading {label.toLowerCase()}...</span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <p>No {label.toLowerCase()} data available</p>
      </div>
    );
  }

  // Format data for Recharts
  const chartData = data.map(point => ({
    timestamp: format(new Date(point.timestamp), 'MMM dd, HH:mm'),
    value: point.value,
    fullTimestamp: point.timestamp,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium">{`Time: ${label}`}</p>
          <p className="text-sm" style={{ color: payload[0].color }}>
            {`${label}: ${payload[0].value} ${unit}`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold mb-4">{label}</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
          <XAxis
            dataKey="timestamp"
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 12 }}
            label={{ value: unit, angle: -90, position: 'insideLeft' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={{ fill: color, strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6 }}
            name={label}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default MetricChart;