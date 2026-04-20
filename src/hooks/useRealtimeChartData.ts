import { useState, useEffect, useCallback, useRef } from 'react';
import api from '@/lib/api';

interface ChartDataPoint {
  timestamp: string;
  value?: number;
  systolic?: number;
  diastolic?: number;
}

interface RealtimeChartData {
  id: string;
  label: string;
  unit: string;
  type: 'blood-pressure' | 'blood-sugar' | 'heart-rate' | 'temperature';
  data: ChartDataPoint[];
  lastUpdated: string;
}

interface UseRealtimeChartOptions {
  patientId: string;
  chartType: 'blood-pressure' | 'blood-sugar' | 'heart-rate' | 'temperature';
  pollInterval?: number; // milliseconds, default 10000 (10 seconds)
  enabled?: boolean;
  maxDataPoints?: number; // keep last N data points, default 20
}

interface UseRealtimeChartReturn {
  chartData: RealtimeChartData | null;
  isLoading: boolean;
  isConnected: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useRealtimeChartData = ({
  patientId,
  chartType,
  pollInterval = 10000,
  enabled = true,
  maxDataPoints = 20,
}: UseRealtimeChartOptions): UseRealtimeChartReturn => {
  const [chartData, setChartData] = useState<RealtimeChartData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch real-time data from backend
  const fetchChartData = useCallback(async () => {
    if (!enabled || !patientId) return;

    setIsLoading(true);
    setError(null);

    try {
      // Example API call to fetch health metrics
      // Adjust the endpoint based on your backend
      const response = await api.get(`/api/health-metrics/${patientId}/${chartType}`);
      const responseData = response.data as {
        id?: string;
        label?: string;
        unit?: string;
        data?: ChartDataPoint[];
        trend?: Array<{ timestamp: string; data: { systolic?: number; diastolic?: number; value?: number } }>;
      };

      const parsedData: ChartDataPoint[] = responseData.data
        ? responseData.data
        : responseData.trend
        ? responseData.trend.map((item) => ({
            timestamp: item.timestamp,
            systolic: item.data?.systolic,
            diastolic: item.data?.diastolic,
            value: item.data?.value,
          }))
        : [];

      const newData: RealtimeChartData = {
        id: responseData.id || `${chartType}-${patientId}`,
        label: responseData.label || formatChartLabel(chartType),
        unit: responseData.unit || getChartUnit(chartType),
        type: chartType,
        data: parsedData,
        lastUpdated: new Date().toISOString(),
      };

      // Keep only the last N data points for performance
      if (newData.data.length > maxDataPoints) {
        newData.data = newData.data.slice(-maxDataPoints);
      }

      setChartData(newData);
      setIsConnected(true);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch chart data';
      setError(errorMessage);
      setIsConnected(false);

      // Use mock data as fallback for development
      setChartData(generateMockChartData(chartType, patientId));
    } finally {
      setIsLoading(false);
    }
  }, [patientId, chartType, enabled, maxDataPoints]);

  // Manual refetch function
  const refetch = useCallback(async () => {
    await fetchChartData();
  }, [fetchChartData]);

  // Initial fetch
  useEffect(() => {
    if (enabled && patientId) {
      fetchChartData();
    }
  }, [enabled, patientId, fetchChartData]);

  // Setup polling for real-time updates
  useEffect(() => {
    if (!enabled || pollInterval <= 0) return;

    // Clear existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    // Set up new interval for continuous polling
    intervalRef.current = setInterval(() => {
      fetchChartData();
    }, pollInterval);

    // Cleanup
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, pollInterval, fetchChartData]);

  return {
    chartData,
    isLoading,
    isConnected,
    error,
    refetch,
  };
};

// Helper Functions
function formatChartLabel(chartType: string): string {
  const labels: Record<string, string> = {
    'blood-pressure': 'Blood Pressure',
    'blood-sugar': 'Blood Sugar Level',
    'heart-rate': 'Heart Rate',
    'temperature': 'Body Temperature',
  };
  return labels[chartType] || 'Health Metric';
}

function getChartUnit(chartType: string): string {
  const units: Record<string, string> = {
    'blood-pressure': 'mmHg',
    'blood-sugar': 'mg/dL',
    'heart-rate': 'bpm',
    'temperature': '°F',
  };
  return units[chartType] || '';
}

// Generate mock data for development/fallback
function generateMockChartData(
  chartType: string,
  patientId: string
): RealtimeChartData {
  const now = new Date();
  const data: ChartDataPoint[] = [];

  // Generate last 20 hours of data
  for (let i = 20; i >= 0; i--) {
    const timestamp = new Date(now.getTime() - i * 3600000).toISOString();
    
    if (chartType === 'blood-pressure') {
      data.push({
        timestamp,
        systolic: 110 + Math.random() * 20,
        diastolic: 70 + Math.random() * 15,
      });
    } else if (chartType === 'blood-sugar') {
      data.push({
        timestamp,
        value: 90 + Math.random() * 30,
      });
    } else if (chartType === 'heart-rate') {
      data.push({
        timestamp,
        value: 60 + Math.random() * 40,
      });
    } else if (chartType === 'temperature') {
      data.push({
        timestamp,
        value: 98 + Math.random() * 1.5,
      });
    }
  }

  return {
    id: `${chartType}-${patientId}`,
    label: formatChartLabel(chartType),
    unit: getChartUnit(chartType),
    type: chartType as any,
    data,
    lastUpdated: now.toISOString(),
  };
}
