import React from 'react';
import QueueDashboard from '@/components/dashboard/QueueDashboard';

const DoctorQueuePage: React.FC = () => {
  // Get WebSocket URL from environment variable
  const wsUrl = import.meta.env.VITE_QUEUE_WS_URL || 'ws://localhost:8000/ws/queue';

  return (
    <div className="space-y-8 animate-fade-in">
      <QueueDashboard
        wsUrl={wsUrl}
        title="Patient Queue"
        description="View and manage your patient queue in real-time"
      />
    </div>
  );
};

export default DoctorQueuePage;
