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
import type { BloodPressureDataPoint } from '@/types';

interface BloodPressureChartProps {
  data: BloodPressureDataPoint[];
  isLoading?: boolean;
  error?: string | null;
}

const BloodPressureChart: React.FC<BloodPressureChartProps> = ({
  data,
  isLoading = false,
  error = null,
}) => {
  if (error) {
    return (
      <div className="flex items-center justify-center h-64 text-red-500">
        <p>Error loading blood pressure: {error}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2">Loading blood pressure...</span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <p>No blood pressure data available</p>
      </div>
    );
  }

  // Format data for Recharts
  const chartData = data.map(point => ({
    timestamp: format(new Date(point.timestamp), 'MMM dd, HH:mm'),
    systolic: point.systolic,
    diastolic: point.diastolic,
    fullTimestamp: point.timestamp,
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium">{`Time: ${label}`}</p>
          <p className="text-sm text-red-500">
            {`Systolic: ${data.systolic} mmHg`}
          </p>
          <p className="text-sm text-blue-500">
            {`Diastolic: ${data.diastolic} mmHg`}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="w-full">
      <h3 className="text-lg font-semibold mb-4">Blood Pressure</h3>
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
            label={{ value: 'mmHg', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line
            type="monotone"
            dataKey="systolic"
            stroke="#ef4444"
            strokeWidth={2}
            dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6 }}
            name="Systolic"
          />
          <Line
            type="monotone"
            dataKey="diastolic"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6 }}
            name="Diastolic"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BloodPressureChart;