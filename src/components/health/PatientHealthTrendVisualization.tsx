import React, { useEffect, useMemo, useState } from 'react';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from 'recharts';
import { useAuth } from '@/contexts/AuthContext';
import { getPatientHealthMetrics } from '@/services/healthMetricsService';
import type { HealthMetric, HealthMetricDataPoint, BloodPressureDataPoint } from '@/types';

type MetricKey = 'heartRate' | 'bloodPressure' | 'bloodSugar' | 'temperature' | 'oxygenLevel';

interface HealthRecord {
  date: string;
  bloodPressure: number;
  bloodSugar: number;
  temperature: number;
}

interface MetricDefinition {
  key: MetricKey;
  label: string;
  color: string;
  unit: string;
  normalRange: { low: number; high: number };
}

const metricDefinitions: MetricDefinition[] = [
  {
    key: 'bloodPressure',
    label: 'Blood Pressure',
    color: '#10b981',
    unit: 'mmHg',
    normalRange: { low: 90, high: 120 }
  },
  {
    key: 'bloodSugar',
    label: 'Blood Sugar',
    color: '#f59e0b',
    unit: 'mg/dL',
    normalRange: { low: 70, high: 140 }
  },
  {
    key: 'temperature',
    label: 'Temperature',
    color: '#8b5cf6',
    unit: '°F',
    normalRange: { low: 97, high: 99 }
  }
];

const formatDateLabel = (value: string) => {
  const date = new Date(value);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const isValueAbnormal = (metric: MetricDefinition, value: number) => {
  return value < metric.normalRange.low || value > metric.normalRange.high;
};

const getMetricByKey = (key: MetricKey) => {
  return metricDefinitions.find((metric) => metric.key === key)!;
};

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey: string;
    value: number;
    color: string;
  }>;
  label?: string;
}

const HealthTrendTooltip = ({ active, payload, label }: TooltipProps) => {
  if (!active || !payload || payload.length === 0) return null;

  const timestamp = new Date(label || '').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="rounded-xl border border-border bg-card/95 p-3 text-foreground shadow-xl">
      <div className="mb-2 text-sm font-semibold text-foreground">{timestamp}</div>
      {payload.map((item) => {
        const metric = getMetricByKey(item.dataKey as MetricKey);
        const abnormal = isValueAbnormal(metric, item.value);
        return (
          <div key={item.dataKey} className="flex justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className="inline-flex h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              {metric.label}
            </span>
            <span className={abnormal ? 'text-destructive' : 'text-foreground'}>
              {item.value} {metric.unit}
            </span>
          </div>
        );
      })}
    </div>
  );
};

interface AbnormalDotProps {
  cx?: number | null;
  cy?: number | null;
  payload?: HealthRecord;
  value?: number;
  metricKey?: MetricKey;
}

const AbnormalDot = ({ cx, cy, payload, value, metricKey }: AbnormalDotProps) => {
  if (cx === null || cy === null || !metricKey || value === undefined) return null;

  const metric = getMetricByKey(metricKey);
  const abnormal = isValueAbnormal(metric, value);
  const radius = abnormal ? 6 : 3;
  const fill = abnormal ? '#f87171' : metric.color;
  const stroke = abnormal ? '#fca5a5' : 'transparent';

  return <circle cx={cx} cy={cy} r={radius} fill={fill} stroke={stroke} strokeWidth={1.5} />;
};

const PatientHealthTrendVisualization: React.FC = () => {
  const { user } = useAuth();
  const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>(['bloodPressure', 'bloodSugar', 'temperature']);
  const [startDate, setStartDate] = useState('2026-04-01');
  const [endDate, setEndDate] = useState('2026-04-14');
  const [loading, setLoading] = useState(true);
  const [healthData, setHealthData] = useState<HealthRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHealthData = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        setError(null);
        const response = await getPatientHealthMetrics(user.id);

        // Transform API data to chart format
        const transformedData: HealthRecord[] = [];

        // Create a map of dates to records
        const dateMap = new Map<string, Partial<HealthRecord>>();

        response.metrics.forEach((metric: HealthMetric) => {
          metric.data.forEach((point: HealthMetricDataPoint | BloodPressureDataPoint) => {
            const date = new Date(point.timestamp).toISOString().split('T')[0]; // YYYY-MM-DD format

            if (!dateMap.has(date)) {
              dateMap.set(date, { date });
            }

            const record = dateMap.get(date)!;

            if (metric.type === 'blood-pressure') {
              const bpPoint = point as BloodPressureDataPoint;
              record.bloodPressure = bpPoint.systolic; // Using systolic for the chart
            } else if (metric.type === 'blood-sugar') {
              const bsPoint = point as HealthMetricDataPoint;
              record.bloodSugar = bsPoint.value;
            } else if (metric.type === 'body-temperature') {
              const tempPoint = point as HealthMetricDataPoint;
              record.temperature = tempPoint.value;
            }
          });
        });

        // Convert map to array and fill missing values
        const allDates = Array.from(dateMap.keys()).sort();
        allDates.forEach(date => {
          const record = dateMap.get(date)!;
          transformedData.push({
            date,
            bloodPressure: record.bloodPressure || 0,
            bloodSugar: record.bloodSugar || 0,
            temperature: record.temperature || 0,
          });
        });

        setHealthData(transformedData);

        // Update date range based on actual data
        if (transformedData.length > 0) {
          const dates = transformedData.map(d => d.date).sort();
          setStartDate(dates[0]);
          setEndDate(dates[dates.length - 1]);
        }

      } catch (err) {
        console.error('Failed to fetch health data:', err);
        setError('Failed to load health data');
      } finally {
        setLoading(false);
      }
    };

    fetchHealthData();

    // Set up polling for real-time updates every 30 seconds
    const interval = setInterval(fetchHealthData, 30000);

    return () => clearInterval(interval);
  }, [user?.id]);

  const sortedData = useMemo(() => {
    return [...healthData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [healthData]);

  const filteredData = useMemo(() => {
    const start = new Date(startDate).getTime();
    const end = new Date(endDate).getTime();

    return sortedData.filter((record) => {
      const recordTime = new Date(record.date).getTime();
      return recordTime >= start && recordTime <= end;
    });
  }, [endDate, startDate, sortedData]);

  const handleMetricChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const options = Array.from(event.target.selectedOptions).map((option) => option.value as MetricKey);
    setSelectedMetrics(options.length ? options : ['heartRate']);
  };

  const handleResetFilters = () => {
    setSelectedMetrics(['bloodPressure', 'bloodSugar', 'temperature']);
    setStartDate('2026-04-01');
    setEndDate('2026-04-14');
  };

  return (
    <section className="space-y-6 rounded-3xl border border-border bg-card p-6 shadow-md backdrop-blur-xl">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-muted-foreground">Patient Health Trend</p>
          <h2 className="mt-2 text-3xl font-semibold text-foreground">Vital Metrics Over Time</h2>
          <p className="max-w-2xl pt-2 text-sm leading-6 text-muted-foreground">
            View trends across heart rate, blood pressure, blood sugar, temperature, and oxygen saturation. Use the filters to zoom into a date range and compare selected metrics.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start gap-4">
          <div className="flex flex-col gap-1.5 w-full sm:w-52">
            <label htmlFor="metric-select" className="text-sm font-medium text-foreground">Metric selection</label>
            <select
              id="metric-select"
              title="Metric selection"
              className="min-h-[48px] w-full rounded-xl border border-border bg-background p-1.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 scrollbar-thin"
              multiple
              size={3}
              value={selectedMetrics}
              onChange={handleMetricChange}
              aria-label="Select metrics to display"
            >
              {metricDefinitions.map((metric) => (
                <option key={metric.key} value={metric.key} className="px-2 py-1 mb-0.5 rounded-md focus:bg-primary/20 hover:bg-muted">
                  {metric.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-muted-foreground leading-snug">Hold Ctrl/Cmd to select multiple.</p>
          </div>

          <div className="flex flex-col gap-1.5 w-full sm:w-40">
            <label htmlFor="start-date" className="text-sm font-medium text-foreground">Start date</label>
            <input
              id="start-date"
              title="Start date"
              type="date"
              className="h-[48px] w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              value={startDate}
              max={endDate}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5 w-full sm:w-40">
            <label htmlFor="end-date" className="text-sm font-medium text-foreground">End date</label>
            <input
              id="end-date"
              title="End date"
              type="date"
              className="h-[48px] w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
              value={endDate}
              min={startDate}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-border bg-background p-4">
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="rounded-full bg-muted text-foreground px-3 py-1">Metrics selected: {selectedMetrics.length}</span>
          <span className="rounded-full bg-muted text-foreground px-3 py-1">Data points: {filteredData.length}</span>
          <span className="rounded-full bg-muted text-foreground px-3 py-1">Range: {formatDateLabel(startDate)} — {formatDateLabel(endDate)}</span>
        </div>
        <button
          type="button"
          className="btn-secondary h-11 rounded-2xl px-4 text-sm font-semibold transition"
          onClick={handleResetFilters}
        >
          Reset filters
        </button>
      </div>

      <div className="rounded-3xl border border-border bg-background p-5 shadow-sm">
        {error ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <div className="rounded-full bg-destructive/10 p-4 text-destructive">Error loading data</div>
            <p className="max-w-xl text-sm text-muted-foreground">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-primary mt-3 px-5 py-2.5 text-sm font-semibold transition"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            <div className="h-5 w-48 rounded-full bg-muted" />
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="h-44 rounded-3xl bg-muted" />
              <div className="h-44 rounded-3xl bg-muted" />
            </div>
          </div>
        ) : filteredData.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <div className="rounded-full bg-destructive/10 p-4 text-destructive">No records found for this range.</div>
            <p className="max-w-xl text-sm text-muted-foreground">Try widening the date range or selecting a different combination of metrics to display the patient trend data.</p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="btn-primary mt-3 px-5 py-2.5 text-sm font-semibold transition"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="min-h-[400px]">
            <ResponsiveContainer width="100%" height={420} minHeight={320}>
              <LineChart data={filteredData} margin={{ top: 24, right: 28, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(210, 30%, 18%)" />
                <XAxis dataKey="date" tickFormatter={formatDateLabel} tickLine={false} axisLine={false} minTickGap={20} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip content={<HealthTrendTooltip />} />
                <Legend verticalAlign="top" height={36} />
                {selectedMetrics.map((metricKey) => {
                  const metric = getMetricByKey(metricKey);
                  return (
                    <Line
                      key={metric.key}
                      type="monotone"
                      dataKey={metric.key}
                      name={metric.label}
                      stroke={metric.color}
                      strokeWidth={3}
                      dot={(props) => <AbnormalDot {...props} metricKey={metric.key} />}
                      activeDot={{ r: 8 }}
                      connectNulls
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {selectedMetrics.map((metricKey) => {
          const metric = getMetricByKey(metricKey);
          const latest = filteredData[filteredData.length - 1]?.[metricKey];
          const abnormal = latest !== undefined ? isValueAbnormal(metric, latest) : false;
          return (
            <div key={metricKey} className="rounded-3xl border border-border bg-background p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-foreground">
                    {latest ?? '--'} {metric.unit}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${abnormal ? 'bg-destructive/10 text-destructive' : 'bg-success/10 text-success'}`}>
                  {abnormal ? 'Abnormal' : 'Normal'}
                </span>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Healthy range: {metric.normalRange.low} – {metric.normalRange.high} {metric.unit}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default PatientHealthTrendVisualization;
