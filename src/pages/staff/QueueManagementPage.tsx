import React from 'react';
import QueueDashboard from '@/components/dashboard/QueueDashboard';

/**
 * Queue Management Page
 * Staff dashboard for managing patient queue
 * Real-time queue updates with WebSocket connection
 */
const QueueManagementPage: React.FC = () => {
  // In production, you would get the WebSocket URL from environment variables
  const wsUrl = import.meta.env.VITE_QUEUE_WS_URL || 'ws://localhost:8000/ws/queue';

  return (
    <div className="space-y-6 animate-fade-in">
      <QueueDashboard
        wsUrl={wsUrl}
        title="Patient Queue Management"
        description="Monitor and manage the patient queue in real-time"
      />
    </div>
  );
};

export default QueueManagementPage;
