import api from '@/lib/api';
import type { HealthMetricsResponse, HealthMetric } from '@/types';

// Mock data for development - replace with actual API calls
const mockHealthMetrics: HealthMetric[] = [
  {
    id: 'bp-1',
    type: 'blood-pressure',
    label: 'Blood Pressure',
    unit: 'mmHg',
    lastUpdated: new Date().toISOString(),
    data: [
      { timestamp: '2024-01-01T08:00:00Z', systolic: 120, diastolic: 80 },
      { timestamp: '2024-01-02T08:00:00Z', systolic: 118, diastolic: 78 },
      { timestamp: '2024-01-03T08:00:00Z', systolic: 122, diastolic: 82 },
      { timestamp: '2024-01-04T08:00:00Z', systolic: 119, diastolic: 79 },
      { timestamp: '2024-01-05T08:00:00Z', systolic: 121, diastolic: 81 },
      { timestamp: '2024-01-06T08:00:00Z', systolic: 117, diastolic: 77 },
      { timestamp: '2024-01-07T08:00:00Z', systolic: 123, diastolic: 83 },
    ] as any,
  },
  {
    id: 'bs-1',
    type: 'blood-sugar',
    label: 'Blood Sugar',
    unit: 'mg/dL',
    lastUpdated: new Date().toISOString(),
    data: [
      { timestamp: '2024-01-01T08:00:00Z', value: 95 },
      { timestamp: '2024-01-02T08:00:00Z', value: 98 },
      { timestamp: '2024-01-03T08:00:00Z', value: 92 },
      { timestamp: '2024-01-04T08:00:00Z', value: 97 },
      { timestamp: '2024-01-05T08:00:00Z', value: 94 },
      { timestamp: '2024-01-06T08:00:00Z', value: 99 },
      { timestamp: '2024-01-07T08:00:00Z', value: 96 },
    ],
  },
  {
    id: 'temp-1',
    type: 'body-temperature',
    label: 'Body Temperature',
    unit: '°F',
    lastUpdated: new Date().toISOString(),
    data: [
      { timestamp: '2024-01-01T08:00:00Z', value: 98.6 },
      { timestamp: '2024-01-02T08:00:00Z', value: 98.4 },
      { timestamp: '2024-01-03T08:00:00Z', value: 98.8 },
      { timestamp: '2024-01-04T08:00:00Z', value: 98.5 },
      { timestamp: '2024-01-05T08:00:00Z', value: 98.7 },
      { timestamp: '2024-01-06T08:00:00Z', value: 98.3 },
      { timestamp: '2024-01-07T08:00:00Z', value: 98.9 },
    ],
  },
];

function normalizeHealthMetric(rawMetric: any): HealthMetric | null {
  if (!rawMetric) {
    return null;
  }

  // Support both old and new shape
  const metricType = rawMetric.type || rawMetric.metric;
  const metricData = rawMetric.data ?? rawMetric.trend;

  if (!metricType || !metricData) {
    return null;
  }

  const normalized: HealthMetric = {
    id: rawMetric.id ?? `${metricType}-${Math.random().toString(36).slice(2)}`,
    type: metricType === 'blood_pressure' ? 'blood-pressure' : metricType === 'blood-sugar' ? 'blood-sugar' : metricType === 'body-temperature' ? 'body-temperature' : metricType as HealthMetric['type'],
    label: rawMetric.label ?? (metricType === 'blood_pressure' ? 'Blood Pressure' : metricType === 'blood-sugar' ? 'Blood Sugar' : metricType === 'body-temperature' ? 'Body Temperature' : 'Health Metric'),
    unit: rawMetric.unit ?? (metricType === 'blood_pressure' ? 'mmHg' : metricType === 'blood-sugar' ? 'mg/dL' : '°F'),
    lastUpdated: rawMetric.lastUpdated ?? new Date().toISOString(),
    data: [],
  };

  const points = Array.isArray(metricData) ? metricData : [];

  if (normalized.type === 'blood-pressure') {
    normalized.data = points.map((p: any) => {
      const inner = p.data ?? p;
      return {
        timestamp: p.timestamp || inner.timestamp || inner.time || new Date().toISOString(),
        systolic: inner.systolic ?? inner.systolicValue ?? inner.Systolic ?? 0,
        diastolic: inner.diastolic ?? inner.diastolicValue ?? inner.Diastolic ?? 0,
      };
    });
  } else {
    normalized.data = points.map((p: any) => {
      const inner = p.data ?? p;
      return {
        timestamp: p.timestamp || inner.timestamp || inner.time || new Date().toISOString(),
        value: inner.value ?? inner.reading ?? inner.measurement ?? 0,
      };
    });
  }

  return normalized;
}

export async function getPatientHealthMetrics(patientId: string): Promise<HealthMetricsResponse> {
  try {
    // Make actual API call to backend
    const res = await api.get<HealthMetricsResponse>(`/patients/${patientId}/health-metrics`);
    const normalized = res.data.metrics.map(normalizeHealthMetric).filter(Boolean) as HealthMetric[];
    return { ...res.data, metrics: normalized };

    // Fallback to mock data if API fails (for development)
    // await new Promise(resolve => setTimeout(resolve, 500));
    // const sampleApiResponse = {
    //   metric: 'blood_pressure',
    //   unit: 'mmHg',
    //   trend: [
    //     {
    //       timestamp: '2026-03-10T08:00:00Z',
    //       data: {
    //         systolic: 120,
    //         diastolic: 80,
    //       },
    //     },
    //   ],
    // };
    // const normalized = [sampleApiResponse, ...mockHealthMetrics]
    //   .map((m) => normalizeHealthMetric(m))
    //   .filter((m): m is HealthMetric => m !== null);
    // return {
    //   metrics: normalized,
    //   patientId,
    // };
  } catch (error) {
    console.error('Failed to fetch health metrics from API:', error);
    // Fallback to mock data if API is not available
    console.log('Falling back to mock data...');
    await new Promise(resolve => setTimeout(resolve, 500));

    const sampleApiResponse = {
      metric: 'blood_pressure',
      unit: 'mmHg',
      trend: [
        {
          timestamp: '2026-03-10T08:00:00Z',
          data: {
            systolic: 120,
            diastolic: 80,
          },
        },
      ],
    };

    const normalized = [sampleApiResponse, ...mockHealthMetrics]
      .map((m) => normalizeHealthMetric(m))
      .filter((m): m is HealthMetric => m !== null);

    return {
      metrics: normalized,
      patientId,
    };
  }
}

export async function getHealthMetricByType(patientId: string, type: HealthMetric['type']): Promise<HealthMetric | null> {
  try {
    const response = await getPatientHealthMetrics(patientId);
    return response.metrics.find(metric => metric.type === type) || null;
  } catch (error) {
    console.error(`Failed to fetch ${type} metric:`, error);
    return null;
  }
}