# Queue Dashboard - WebSocket Implementation Guide

## Overview

A real-time queue management system built with React and WebSocket for live queue updates. The system displays patient queue items with position tracking, status management, and automatic UI updates without page refresh.

---

## Architecture

### Component Structure

```
QueueDashboard (Main Container)
├── QueueDashboardHeader
│   ├── Title & Description
│   └── Connection Status Badge
├── StatsCards (4 columns)
│   ├── Total in Queue
│   ├── Waiting Count
│   ├── In Progress Count
│   └── Completed Count
├── QueueItemsList
│   └── QueueItemCard (Repeating)
│       ├── Position Badge
│       ├── Item Details
│       └── Action Buttons
└── ConnectionWarning (Conditional)
```

### Data Flow

```
[WebSocket Server]
        ↓
[useQueueWebSocket Hook]
        ↓
[Message Handlers]
    - onItemAdded
    - onItemUpdated
    - onItemRemoved
    - onQueueSnapshot
        ↓
[QueueDashboard State]
        ↓
[UI Components Render]
```

---

## Key Components

### 1. **useQueueWebSocket Hook** (`src/hooks/useQueueWebSocket.ts`)

Custom React hook for WebSocket connection and management.

**Features:**
- Automatic reconnection with exponential backoff
- Message type handling (added, updated, removed, snapshot)
- Connection status tracking
- Error handling and recovery

**Usage:**
```typescript
const { isConnected, sendMessage } = useQueueWebSocket({
  url: 'ws://localhost:8000/ws/queue',
  onItemAdded: handleItemAdded,
  onItemUpdated: handleItemUpdated,
  onItemRemoved: handleItemRemoved,
  onQueueSnapshot: handleQueueSnapshot,
  onConnectionChange: handleConnectionChange,
  onError: handleError,
});
```

### 2. **QueueItemCard Component** (`src/components/dashboard/QueueItemCard.tsx`)

Displays individual queue items with status indicators and actions.

**Props:**
- `item: QueueItem` - Queue item data
- `onRemove: (id: string) => void` - Remove item callback
- `isLoading: boolean` - Loading state

**Status Badges:**
- 🟡 **Waiting** - Yellow badge with clock icon
- 🔵 **In Progress** - Blue badge with alert icon
- 🟢 **Completed** - Green badge with checkmark icon
- 🔴 **Cancelled** - Red badge with alert icon

### 3. **QueueDashboard Component** (`src/components/dashboard/QueueDashboard.tsx`)

Main dashboard component combining all elements.

**Features:**
- Real-time queue updates
- Connection status display
- Statistics cards (Total, Waiting, In Progress, Completed)
- Queue item list with sorting
- Clear queue action
- Error handling with toast notifications

**Props:**
- `wsUrl: string` - WebSocket server URL
- `title: string` - Dashboard title
- `description: string` - Dashboard description

---

## Data Models

### QueueItem Interface

```typescript
interface QueueItem {
  id: string;                    // Unique identifier
  name: string;                  // Patient name
  status: 'waiting' | 'in_progress' | 'completed' | 'cancelled';
  position: number;              // Queue position (1, 2, 3...)
  timestamp?: string;            // When added (ISO format)
  phoneNumber?: string;          // Patient contact
  reason?: string;               // Visit reason
}
```

### WebSocket Message Format

**Server → Client:**
```typescript
// Item added to queue
{
  "type": "item_added",
  "payload": {
    "id": "q001",
    "name": "John Doe",
    "status": "waiting",
    "position": 1,
    "timestamp": "2026-01-20T10:30:00Z"
  }
}

// Item status updated
{
  "type": "item_updated",
  "payload": {
    "id": "q001",
    "name": "John Doe",
    "status": "in_progress",
    "position": 1
  }
}

// Item removed from queue
{
  "type": "item_removed",
  "payload": {
    "id": "q001"
  }
}

// Initial queue snapshot or refresh
{
  "type": "queue_snapshot",
  "payload": [
    { "id": "q001", "name": "John Doe", "status": "waiting", "position": 1 },
    { "id": "q002", "name": "Jane Smith", "status": "waiting", "position": 2 }
  ]
}
```

**Client → Server:**
```typescript
// Remove specific item
{
  "type": "remove_item",
  "payload": {
    "id": "q001"
  }
}

// Clear entire queue
{
  "type": "clear_queue"
}
```

---

## WebSocket Connection Lifecycle

### Connection States

1. **CONNECTING** - Initial connection attempt
2. **OPEN** - Connected and ready for messages
3. **CLOSING** - Graceful disconnection
4. **CLOSED** - Disconnected

### Reconnection Logic

- **Strategy:** Exponential backoff
- **Max Attempts:** 5
- **Base Delay:** 3000ms (3 seconds)
- **Delays:** 3s → 6s → 9s → 12s → 15s

### Error Handling

- Parse errors on incoming messages
- Connection failures with automatic retry
- Graceful degradation when disconnected
- User feedback via toast notifications

---

## Usage Example

### Integration in Staff Dashboard

```typescript
// In src/pages/staff/QueueManagementPage.tsx
import QueueDashboard from '@/components/dashboard/QueueDashboard';

const QueueManagementPage = () => {
  const wsUrl = 'ws://localhost:8000/ws/queue';

  return (
    <QueueDashboard
      wsUrl={wsUrl}
      title="Patient Queue"
      description="Real-time queue management"
    />
  );
};

export default QueueManagementPage;
```

### Custom Implementation

```typescript
import { useQueueWebSocket, type QueueItem } from '@/hooks/useQueueWebSocket';

function CustomQueueApp() {
  const [items, setItems] = useState<QueueItem[]>([]);

  const { sendMessage } = useQueueWebSocket({
    url: 'ws://your-server/ws/queue',
    onItemAdded: (item) => {
      setItems(prev => [...prev, item]);
    },
    onConnectionChange: (connected) => {
      console.log('Connected:', connected);
    },
  });

  return (
    <div>
      {items.map(item => (
        <div key={item.id}>{item.name} - #{item.position}</div>
      ))}
    </div>
  );
}
```

---

## Server Implementation Example

### Node.js + Express + ws

```javascript
const WebSocket = require('ws');
const express = require('express');

const app = express();
const wss = new WebSocket.Server({ port: 8000 });

let queue = [];

wss.on('connection', (ws) => {
  // Send initial queue snapshot
  ws.send(JSON.stringify({
    type: 'queue_snapshot',
    payload: queue
  }));

  ws.on('message', (data) => {
    const message = JSON.parse(data);

    if (message.type === 'remove_item') {
      const id = message.payload.id;
      queue = queue.filter(item => item.id !== id);
      
      // Broadcast to all clients
      wss.clients.forEach(client => {
        client.send(JSON.stringify({
          type: 'item_removed',
          payload: { id }
        }));
      });
    }
  });
});

app.listen(3000);
```

---

## Features

✅ **Real-Time Updates**
- Live queue updates without page refresh
- WebSocket for instant communication

✅ **Status Management**
- 4 status types with visual indicators
- Position tracking and auto-sorting

✅ **Connection Handling**
- Automatic reconnection with backoff
- Connection status display
- Error notifications

✅ **Admin Actions**
- Remove individual items
- Clear entire queue
- Confirmation dialogs

✅ **Statistics**
- Total queue count
- Status-based counts
- Real-time metrics

✅ **User Experience**
- Clean, minimal UI
- Toast notifications
- Loading states
- Empty state handling

---

## Environment Configuration

### .env

```bash
VITE_QUEUE_WS_URL=ws://localhost:8000/ws/queue
```

### .env.production

```bash
VITE_QUEUE_WS_URL=wss://your-domain.com/ws/queue
```

---

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- IE 11: ❌ Not supported (WebSocket API required)

---

## Performance Considerations

1. **Message Rate Limiting** - Limit updates to ~1 per second per item
2. **Item Batch Updates** - Send multiple updates in single message
3. **Memory Management** - Purge old completed items periodically
4. **Connection Pooling** - Reuse WebSocket for multiple queues

---

## Testing

### Manual Testing

1. Open dashboard in 2+ browser tabs
2. Add item in one tab
3. Verify update appears in all tabs instantly
4. Test disconnect/reconnect
5. Test queue actions (remove, clear)

### Automated Testing

```typescript
describe('QueueDashboard', () => {
  it('should update queue when item is added', async () => {
    const { getByText } = render(<QueueDashboard />);
    
    // Simulate WebSocket message
    act(() => {
      // Send item_added message
    });

    await waitFor(() => {
      expect(getByText('John Doe')).toBeInTheDocument();
    });
  });
});
```

---

## Troubleshooting

### WebSocket Connection Fails
- Check server is running on correct port
- Verify firewall/proxy settings
- Check browser console for errors

### Messages Not Received
- Verify WebSocket URL is correct
- Check server is broadcasting messages
- Ensure message format matches expected structure

### Performance Issues
- Reduce message frequency on server
- Implement message debouncing
- Use React.memo for list items

---

## Future Enhancements

- [ ] Queue filtering and search
- [ ] Item details modal
- [ ] Bulk operations
- [ ] Queue statistics/analytics
- [ ] Email notifications on status change
- [ ] Queue priority levels
- [ ] Estimated wait time calculation
- [ ] Mobile app integration

