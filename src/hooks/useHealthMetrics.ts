import { useState, useEffect, useCallback } from 'react';
import { getPatientHealthMetrics, getHealthMetricByType } from '@/services/healthMetricsService';
import type { HealthMetricsResponse, HealthMetric } from '@/types';

interface UseHealthMetricsOptions {
  patientId: string;
  pollInterval?: number; // in milliseconds, default 30000 (30 seconds)
  enabled?: boolean;
}

interface UseHealthMetricsReturn {
  metrics: HealthMetric[];
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useHealthMetrics = ({
  patientId,
  pollInterval = 30000,
  enabled = true,
}: UseHealthMetricsOptions): UseHealthMetricsReturn => {
  const [metrics, setMetrics] = useState<HealthMetric[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    if (!enabled || !patientId) return;

    setIsLoading(true);
    setError(null);

    try {
      const response: HealthMetricsResponse = await getPatientHealthMetrics(patientId);
      setMetrics(response.metrics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch health metrics');
    } finally {
      setIsLoading(false);
    }
  }, [patientId, enabled]);

  const refetch = useCallback(async () => {
    await fetchMetrics();
  }, [fetchMetrics]);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  useEffect(() => {
    if (!enabled || pollInterval <= 0) return;

    const interval = setInterval(() => {
      fetchMetrics();
    }, pollInterval);

    return () => clearInterval(interval);
  }, [fetchMetrics, pollInterval, enabled]);

  return {
    metrics,
    isLoading,
    error,
    refetch,
  };
};

interface UseHealthMetricOptions {
  patientId: string;
  type: HealthMetric['type'];
  pollInterval?: number;
  enabled?: boolean;
}

interface UseHealthMetricReturn {
  metric: HealthMetric | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export const useHealthMetric = ({
  patientId,
  type,
  pollInterval = 30000,
  enabled = true,
}: UseHealthMetricOptions): UseHealthMetricReturn => {
  const [metric, setMetric] = useState<HealthMetric | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMetric = useCallback(async () => {
    if (!enabled || !patientId) return;

    setIsLoading(true);
    setError(null);

    try {
      const data = await getHealthMetricByType(patientId, type);
      setMetric(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to fetch ${type} metric`);
    } finally {
      setIsLoading(false);
    }
  }, [patientId, type, enabled]);

  const refetch = useCallback(async () => {
    await fetchMetric();
  }, [fetchMetric]);

  useEffect(() => {
    fetchMetric();
  }, [fetchMetric]);

  useEffect(() => {
    if (!enabled || pollInterval <= 0) return;

    const interval = setInterval(() => {
      fetchMetric();
    }, pollInterval);

    return () => clearInterval(interval);
  }, [fetchMetric, pollInterval, enabled]);

  return {
    metric,
    isLoading,
    error,
    refetch,
  };
};