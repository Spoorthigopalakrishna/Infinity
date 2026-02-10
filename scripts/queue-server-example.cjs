/**
 * Example WebSocket Queue Server
 * 
 * This is a reference implementation showing how to set up a WebSocket server
 * that works with the QueueDashboard frontend component.
 * 
 * Installation:
 * npm install ws express
 * 
 * Usage:
 * node server.js
 * 
 * Then connect to: ws://localhost:8000/ws/queue
 */

const WebSocket = require('ws');
const express = require('express');
const http = require('http');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server, path: '/ws/queue' });

// Store queue items in memory (use database in production)
let queue = [];
let itemIdCounter = 1;

/**
 * Broadcast message to all connected clients
 */
function broadcast(message) {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  });
}

/**
 * Recalculate positions for all queue items
 */
function updatePositions() {
  queue.forEach((item, index) => {
    item.position = index + 1;
  });
}

/**
 * Handle new WebSocket connection
 */
wss.on('connection', (ws) => {
  console.log('Client connected. Total clients:', wss.clients.size);

  // Send initial queue snapshot
  ws.send(
    JSON.stringify({
      type: 'queue_snapshot',
      payload: queue,
    })
  );

  /**
   * Handle incoming messages from client
   */
  ws.on('message', (data) => {
    try {
      const message = JSON.parse(data);

      switch (message.type) {
        case 'add_item': {
          // Add new item to queue
          const newItem = {
            id: `q${itemIdCounter++}`,
            name: message.payload?.name || 'Unknown Patient',
            status: 'waiting',
            position: queue.length + 1,
            timestamp: new Date().toISOString(),
            phoneNumber: message.payload?.phoneNumber,
            reason: message.payload?.reason,
          };

          queue.push(newItem);

          // Broadcast to all clients
          broadcast({
            type: 'item_added',
            payload: newItem,
          });

          console.log(`Item added: ${newItem.name} (${newItem.id})`);
          break;
        }

        case 'update_item': {
          // Update item status
          const itemId = message.payload?.id;
          const updatedItem = queue.find((item) => item.id === itemId);

          if (updatedItem) {
            Object.assign(updatedItem, message.payload);

            broadcast({
              type: 'item_updated',
              payload: updatedItem,
            });

            console.log(`Item updated: ${updatedItem.name}`);
          }
          break;
        }

        case 'remove_item': {
          // Remove item from queue
          const itemId = message.payload?.id;
          const itemIndex = queue.findIndex((item) => item.id === itemId);

          if (itemIndex !== -1) {
            const removedItem = queue.splice(itemIndex, 1)[0];
            updatePositions();

            broadcast({
              type: 'item_removed',
              payload: { id: itemId },
            });

            // Send updated queue snapshot
            broadcast({
              type: 'queue_snapshot',
              payload: queue,
            });

            console.log(`Item removed: ${removedItem.name}`);
          }
          break;
        }

        case 'clear_queue': {
          // Clear entire queue
          queue = [];
          itemIdCounter = 1;

          broadcast({
            type: 'queue_snapshot',
            payload: [],
          });

          console.log('Queue cleared');
          break;
        }

        default:
          console.log('Unknown message type:', message.type);
      }
    } catch (error) {
      console.error('Error processing message:', error);
    }
  });

  /**
   * Handle client disconnect
   */
  ws.on('close', () => {
    console.log('Client disconnected. Total clients:', wss.clients.size);
  });

  /**
   * Handle errors
   */
  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
  });
});

// REST API endpoint to add item (for testing)
app.post('/api/queue/add', express.json(), (req, res) => {
  try {
    const { name, phoneNumber, reason } = req.body;

    const newItem = {
      id: `q${itemIdCounter++}`,
      name: name || 'Unknown Patient',
      status: 'waiting',
      position: queue.length + 1,
      timestamp: new Date().toISOString(),
      phoneNumber,
      reason,
    };

    queue.push(newItem);

    // Broadcast to WebSocket clients
    broadcast({
      type: 'item_added',
      payload: newItem,
    });

    res.json({ success: true, item: newItem });
  } catch (error) {
    console.error('Error adding item:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// REST API endpoint to get queue
app.get('/api/queue', (req, res) => {
  res.json(queue);
});

// REST API endpoint to clear queue
app.delete('/api/queue/clear', (req, res) => {
  try {
    queue = [];
    itemIdCounter = 1;
    
    broadcast({
      type: 'queue_snapshot',
      payload: [],
    });
    
    res.json({ success: true, message: 'Queue cleared' });
  } catch (error) {
    console.error('Error clearing queue:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    queueSize: queue.length,
    connectedClients: wss.clients.size,
  });
});

// Start server
const PORT = process.env.PORT || 8000;
server.listen(PORT, () => {
  console.log(`\n🚀 Queue Server started on port ${PORT}`);
  console.log(`📡 WebSocket: ws://localhost:${PORT}/ws/queue`);
  console.log(`📊 Health Check: http://localhost:${PORT}/health`);
  console.log(`➕ Add Item: POST http://localhost:${PORT}/api/queue/add`);
  console.log(`📋 Get Queue: GET http://localhost:${PORT}/api/queue\n`);
});

// Error handler for server
server.on('error', (error) => {
  console.error('Server error:', error);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});
