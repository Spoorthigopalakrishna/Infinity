import React, { useState, useCallback } from 'react';
import { Wifi, WifiOff, RefreshCw, Trash2, Users, Clock, TrendingUp, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import QueueItemCard from '@/components/dashboard/QueueItemCard';
import { toast } from 'sonner';
import { useQueueWebSocket, type QueueItem } from '@/hooks/useQueueWebSocket';

interface QueueDashboardProps {
  wsUrl?: string;
  title?: string;
  description?: string;
}

/**
 * Queue Dashboard Component
 * Real-time queue management with WebSocket updates
 * Displays live queue status, position tracking, and item management
 */
const QueueDashboard: React.FC<QueueDashboardProps> = ({
  wsUrl = 'ws://localhost:8000/ws/queue',
  title = 'Patient Queue',
  description = 'Live queue management system',
}) => {
  const [queueItems, setQueueItems] = useState<QueueItem[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Handle queue item added
  const handleItemAdded = useCallback((item: QueueItem) => {
    setQueueItems((prev) => {
      const newItems = [...prev, item];
      // Sort by position
      return newItems.sort((a, b) => a.position - b.position);
    });
    toast.success(`${item.name} added to queue`);
  }, []);

  // Handle queue item updated
  const handleItemUpdated = useCallback((item: QueueItem) => {
    setQueueItems((prev) =>
      prev
        .map((existing) => (existing.id === item.id ? item : existing))
        .sort((a, b) => a.position - b.position)
    );
    toast.info(`${item.name} status updated`);
  }, []);

  // Handle queue item removed
  const handleItemRemoved = useCallback((id: string) => {
    setQueueItems((prev) => {
      const removed = prev.find((item) => item.id === id);
      const filtered = prev.filter((item) => item.id !== id);
      // Recalculate positions
      return filtered
        .map((item, index) => ({ ...item, position: index + 1 }))
        .sort((a, b) => a.position - b.position);
    });
    toast.success('Item removed from queue');
  }, []);

  // Handle queue snapshot (initial state or refresh)
  const handleQueueSnapshot = useCallback((items: QueueItem[]) => {
    const sortedItems = (Array.isArray(items) ? items : [])
      .map((item, index) => ({
        ...item,
        position: index + 1,
      }))
      .sort((a, b) => a.position - b.position);
    setQueueItems(sortedItems);
  }, []);

  // Handle connection status change
  const handleConnectionChange = useCallback((connected: boolean) => {
    setIsConnected(connected);
    if (connected) {
      toast.success('Connected to queue server');
    } else {
      toast.error('Disconnected from queue server');
    }
  }, []);

  // Handle errors
  const handleError = useCallback((error: string) => {
    console.error('Queue error:', error);
    toast.error(`Queue error: ${error}`);
  }, []);

  // WebSocket hook
  const { sendMessage } = useQueueWebSocket({
    url: wsUrl,
    onItemAdded: handleItemAdded,
    onItemUpdated: handleItemUpdated,
    onItemRemoved: handleItemRemoved,
    onQueueSnapshot: handleQueueSnapshot,
    onConnectionChange: handleConnectionChange,
    onError: handleError,
  });

  // Remove item from queue
  const handleRemoveItem = useCallback(
    (id: string) => {
      if (!isConnected) {
        toast.error('Not connected to queue server');
        return;
      }

      setIsLoading(true);
      try {
        sendMessage({
          type: 'remove_item',
          payload: { id },
        });
      } finally {
        setIsLoading(false);
      }
    },
    [isConnected, sendMessage]
  );

  // Update item status (waiting → in_progress → completed)
  const handleStatusChange = useCallback(
    (id: string, newStatus: string) => {
      if (!isConnected) {
        toast.error('Not connected to queue server');
        return;
      }

      setIsLoading(true);
      try {
        sendMessage({
          type: 'update_item',
          payload: { id, status: newStatus },
        });
        toast.success(`Status updated to ${newStatus.replace('_', ' ')}`);
      } finally {
        setIsLoading(false);
      }
    },
    [isConnected, sendMessage]
  );

  // Clear entire queue
  const handleClearQueue = useCallback(() => {
    if (!isConnected) {
      toast.error('Not connected to queue server');
      return;
    }

    if (window.confirm('Are you sure you want to clear the entire queue?')) {
      setIsLoading(true);
      try {
        sendMessage({
          type: 'clear_queue',
        });
      } finally {
        setIsLoading(false);
      }
    }
  }, [isConnected, sendMessage]);

  const totalWaiting = queueItems.filter((item) => item.status === 'waiting').length;
  const totalInProgress = queueItems.filter((item) => item.status === 'in_progress').length;
  const totalCompleted = queueItems.filter((item) => item.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header with Connection Status */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-cyan-400 bg-clip-text text-transparent">
            {title}
          </h1>
          <p className="text-muted-foreground mt-2">{description}</p>
        </div>

        {/* Connection Status Indicator */}
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${
          isConnected
            ? 'bg-emerald-500/10 border-emerald-500/30'
            : 'bg-red-500/10 border-red-500/30'
        }`}>
          {isConnected ? (
            <>
              <div className="relative w-2 h-2">
                <div className="absolute inset-0 bg-emerald-500 rounded-full animate-pulse"></div>
                <div className="absolute inset-0 bg-emerald-500 rounded-full"></div>
              </div>
              <span className="text-sm font-medium text-emerald-400">Live</span>
            </>
          ) : (
            <>
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span className="text-sm font-medium text-red-400">Offline</span>
            </>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-4">
        {/* Total */}
        <Card className="bg-gradient-to-br from-card to-secondary border-border hover:border-primary/50 transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Total Queue</p>
                <p className="text-3xl font-bold text-foreground mt-2">{queueItems.length}</p>
              </div>
              <div className="p-3 rounded-lg bg-primary/10">
                <Users className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Waiting */}
        <Card className="bg-gradient-to-br from-card to-secondary border-border hover:border-primary/50 transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Waiting</p>
                <p className="text-3xl font-bold text-foreground mt-2">{totalWaiting}</p>
              </div>
              <div className="p-3 rounded-lg bg-amber-500/10">
                <Clock className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* In Progress */}
        <Card className="bg-gradient-to-br from-card to-secondary border-border hover:border-primary/50 transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">In Progress</p>
                <p className="text-3xl font-bold text-foreground mt-2">{totalInProgress}</p>
              </div>
              <div className="p-3 rounded-lg bg-primary/10">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Completed */}
        <Card className="bg-gradient-to-br from-card to-secondary border-border hover:border-primary/50 transition-all">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground font-medium">Completed</p>
                <p className="text-3xl font-bold text-foreground mt-2">{totalCompleted}</p>
              </div>
              <div className="p-3 rounded-lg bg-emerald-500/10">
                <CheckCircle2 className="h-6 w-6 text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Queue Items Section */}
      <Card className="border-border">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border pb-4">
          <div>
            <CardTitle className="text-xl">Queue Items</CardTitle>
            <CardDescription>Real-time patient queue management</CardDescription>
          </div>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleClearQueue}
            disabled={isLoading || queueItems.length === 0 || !isConnected}
            className="gap-2 bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30"
          >
            <Trash2 className="h-4 w-4" />
            Clear
          </Button>
        </CardHeader>

        <CardContent className="pt-6">
          {queueItems.length === 0 ? (
            <div className="text-center py-16">
              <div className="mb-4 flex justify-center">
                <div className="p-3 rounded-full bg-muted">
                  <Users className="h-8 w-8 text-muted-foreground" />
                </div>
              </div>
              <p className="text-muted-foreground text-lg font-medium">
                {isConnected ? 'No patients in queue' : 'Connecting to server...'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {queueItems.map((item) => (
                <QueueItemCard
                  key={item.id}
                  item={item}
                  onRemove={handleRemoveItem}
                  onStatusChange={handleStatusChange}
                  isLoading={isLoading}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Connection Warning */}
      {!isConnected && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="p-4 text-sm text-amber-400 flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-amber-400 flex-shrink-0"></div>
            <span>Queue server is disconnected. Check connection and refresh to resume updates.</span>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default QueueDashboard;
