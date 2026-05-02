import { useEffect, useRef, useCallback } from 'react';

interface WebSocketMessage {
  type: 'item_added' | 'item_updated' | 'item_removed' | 'queue_snapshot';
  payload?: unknown;
  data?: unknown;
}

export interface QueueItem {
  id: string;
  name: string;
  status: 'waiting' | 'in_progress' | 'completed' | 'cancelled';
  position: number;
  timestamp?: string;
  phoneNumber?: string;
  reason?: string;
}

interface UseQueueWebSocketProps {
  url: string;
  onItemAdded?: (item: QueueItem) => void;
  onItemUpdated?: (item: QueueItem) => void;
  onItemRemoved?: (id: string) => void;
  onQueueSnapshot?: (items: QueueItem[]) => void;
  onConnectionChange?: (connected: boolean) => void;
  onError?: (error: string) => void;
}

/**
 * Custom hook for WebSocket connection and queue state management
 * Handles real-time queue updates with automatic reconnection
 */
export const useQueueWebSocket = ({
  url,
  onItemAdded,
  onItemUpdated,
  onItemRemoved,
  onQueueSnapshot,
  onConnectionChange,
  onError,
}: UseQueueWebSocketProps) => {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>();
  const reconnectAttemptsRef = useRef(0);
  const MAX_RECONNECT_ATTEMPTS = 5;
  const RECONNECT_DELAY = 3000;

  const connect = useCallback(() => {
    try {
      wsRef.current = new WebSocket(url);

      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        onConnectionChange?.(true);
        reconnectAttemptsRef.current = 0;
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);

          switch (message.type) {
            case 'item_added':
              onItemAdded?.((message.payload || message.data) as QueueItem);
              break;
            case 'item_updated':
              onItemUpdated?.((message.payload || message.data) as QueueItem);
              break;
            case 'item_removed':
              onItemRemoved?.(((message.payload as any)?.id) || ((message.data as any)?.id));
              break;
            case 'queue_snapshot':
              onQueueSnapshot?.((message.payload || message.data || []) as QueueItem[]);
              break;
            default:
              break;
          }
        } catch (parseError) {
          console.error('Failed to parse WebSocket message:', parseError);
          onError?.('Failed to parse server message');
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
        onError?.('WebSocket connection error');
      };

      wsRef.current.onclose = () => {
        console.log('WebSocket disconnected');
        onConnectionChange?.(false);

        // Attempt to reconnect
        if (reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttemptsRef.current += 1;
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`Attempting to reconnect... (${reconnectAttemptsRef.current}/${MAX_RECONNECT_ATTEMPTS})`);
            connect();
          }, RECONNECT_DELAY);
        } else {
          onError?.('Failed to reconnect after multiple attempts');
        }
      };
    } catch (error) {
      console.error('WebSocket connection error:', error);
      onError?.(error instanceof Error ? error.message : 'Failed to establish connection');
    }
  }, [url, onItemAdded, onItemUpdated, onItemRemoved, onQueueSnapshot, onConnectionChange, onError]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
    }
  }, []);

  const sendMessage = useCallback((message: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      onError?.('WebSocket not connected');
    }
  }, [onError]);

  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
    sendMessage,
    disconnect,
  };
};

export default useQueueWebSocket;
