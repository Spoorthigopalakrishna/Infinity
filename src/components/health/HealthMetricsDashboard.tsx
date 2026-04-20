import React from 'react';
import { useHealthMetrics } from '@/hooks/useHealthMetrics';
import MetricChart from './MetricChart';
import BloodPressureChart from './BloodPressureChart';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { HealthMetric } from '@/types';

interface HealthMetricsDashboardProps {
  patientId: string;
}

const HealthMetricsDashboard: React.FC<HealthMetricsDashboardProps> = ({ patientId }) => {
  const { metrics, isLoading, error } = useHealthMetrics({
    patientId,
    pollInterval: 30000, // 30 seconds
    enabled: true,
  });

  const getMetricByType = (type: HealthMetric['type']) => metrics.find(metric => metric.type === type);

  const bloodPressureMetric = getMetricByType('blood-pressure');
  const bloodSugarMetric = getMetricByType('blood-sugar');
  const bodyTempMetric = getMetricByType('body-temperature');

  if (error) {
    return (
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-base text-red-600">Health Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-500">Failed to load health metrics: {error}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Real-Time Health Metrics</CardTitle>
        <p className="text-sm text-muted-foreground">
          Live monitoring of your vital signs. Data refreshes every 30 seconds.
        </p>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="blood-pressure">Blood Pressure</TabsTrigger>
            <TabsTrigger value="blood-sugar">Blood Sugar</TabsTrigger>
            <TabsTrigger value="temperature">Temperature</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6 mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4 lg:col-span-2">
                <BloodPressureChart
                  data={bloodPressureMetric?.data as any || []}
                  isLoading={isLoading}
                  error={error}
                />
              </div>

              <div>
                <MetricChart
                  data={bloodSugarMetric?.data as any || []}
                  label={bloodSugarMetric?.label || 'Blood Sugar'}
                  unit={bloodSugarMetric?.unit || 'mg/dL'}
                  color="#10b981"
                  isLoading={isLoading}
                  error={error}
                />
              </div>

              <div>
                <MetricChart
                  data={bodyTempMetric?.data as any || []}
                  label={bodyTempMetric?.label || 'Body Temperature'}
                  unit={bodyTempMetric?.unit || '°F'}
                  color="#f59e0b"
                  isLoading={isLoading}
                  error={error}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="blood-pressure" className="mt-6">
            <BloodPressureChart
              data={bloodPressureMetric?.data as any || []}
              isLoading={isLoading}
              error={error}
            />
          </TabsContent>

          <TabsContent value="blood-sugar" className="mt-6">
            <MetricChart
              data={bloodSugarMetric?.data as any || []}
              label={bloodSugarMetric?.label || 'Blood Sugar'}
              unit={bloodSugarMetric?.unit || 'mg/dL'}
              color="#10b981"
              isLoading={isLoading}
              error={error}
            />
          </TabsContent>

          <TabsContent value="temperature" className="mt-6">
            <MetricChart
              data={bodyTempMetric?.data as any || []}
              label={bodyTempMetric?.label || 'Body Temperature'}
              unit={bodyTempMetric?.unit || '°F'}
              color="#f59e0b"
              isLoading={isLoading}
              error={error}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default HealthMetricsDashboard;