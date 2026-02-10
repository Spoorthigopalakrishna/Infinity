# Queue Management Workflow - Complete Setup Guide

## 🎯 Current Status: READY TO USE

Your Queue Management system is **fully integrated** into the Staff Dashboard!

---

## 📊 View the Queue Dashboard

### Method 1: Via Staff Dashboard (Recommended)
1. **Login as Staff** user
2. You'll see the **Staff Dashboard** at `/staff`
3. Click the **"Check Queue"** button in Quick Actions
4. → You'll be taken to the Queue Management page at `/staff/queue`

### Method 2: Direct Navigation
- **URL**: `http://localhost:8082/staff/queue`
- **Sidebar Menu**: Staff → Queue

---

## 🏗️ What's Already Set Up

### ✅ Routes Configured
- **Staff Dashboard**: `/staff` 
- **Queue Management**: `/staff/queue` ← *Uses your new QueueDashboard component*
- **Navigation**: Sidebar has "Queue" menu item (with Clock icon)

### ✅ Components Integrated
| Component | Location | Status |
|-----------|----------|--------|
| `QueueDashboard` | `src/components/dashboard/QueueDashboard.tsx` | ✅ Integrated |
| `QueueItemCard` | `src/components/dashboard/QueueItemCard.tsx` | ✅ Integrated |
| `useQueueWebSocket` | `src/hooks/useQueueWebSocket.ts` | ✅ Ready |
| `PatientQueuePage` | `src/pages/staff/PatientQueuePage.tsx` | ✅ Updated to use QueueDashboard |
| `StaffDashboard` | `src/pages/staff/StaffDashboard.tsx` | ✅ "Check Queue" button links to /staff/queue |

---

## 🚀 Quick Start Workflow

### Step 1: Start Development Server
```bash
npm run dev
```
✅ App runs on `http://localhost:8082`

### Step 2: Login as Staff
- Use any staff credentials
- Navigate to Staff Dashboard

### Step 3: Click "Check Queue" Button
- This takes you directly to the Queue Management page
- You'll see the Queue Dashboard with real-time updates

### Step 4: Start WebSocket Server (Optional but Recommended)
In a separate terminal:
```bash
node queue-server-example.js
```
✅ WebSocket server runs on `ws://localhost:8000/ws/queue`

---

## 📱 Queue Dashboard Features

Once you're on the Queue page, you'll see:

### 🟢 Connection Status
- **Green indicator** = Connected to WebSocket
- **Gray indicator** = Disconnected (auto-reconnects)

### 📊 Statistics Cards
- **Total** - Total queue items
- **Waiting** - Items waiting to be processed
- **In Progress** - Currently being processed
- **Completed** - Finished items

### 👥 Queue Items List
Each item shows:
- Position number (#1, #2, etc.)
- Patient name
- Queue item ID
- Phone number (if available)
- Visit reason (if available)
- Status badge (color-coded)
- Timestamp

### 🎯 Actions
- **Remove individual item** - Delete from queue
- **Clear entire queue** - Empty the queue (with confirmation)

---

## 🔄 How It Works

### Without WebSocket Server (Demo Mode)
- Queue shows empty by default
- Connection shows "Disconnected"
- UI is fully functional, just no live data

### With WebSocket Server (Real Mode)
1. Server sends initial queue snapshot
2. New items appear in real-time
3. Status updates reflect instantly
4. Position numbers auto-adjust
5. Toast notifications for every action

---

## 📝 Configuration

### Environment Variables (Optional)
Create `.env` file in project root:
```env
VITE_QUEUE_WS_URL=ws://localhost:8000/ws/queue
```

Default (if not set):
```
ws://localhost:8000/ws/queue
```

### For Production
Update `.env.production`:
```env
VITE_QUEUE_WS_URL=wss://your-domain.com/ws/queue
```

---

## 🧪 Testing Workflow

### Test 1: Navigate to Queue
1. Login as Staff
2. Click "Check Queue" button on Staff Dashboard
3. **Expected**: Queue page loads with empty queue
4. **Status indicator**: Should show "Disconnected" (if server not running)

### Test 2: With WebSocket Server
1. Start WebSocket server: `node queue-server-example.js`
2. Refresh queue page
3. **Expected**: Status indicator turns green "Connected"

### Test 3: Add Queue Item (Via Server API)
```bash
curl -X POST http://localhost:8000/api/queue/add \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phoneNumber": "+1234567890",
    "reason": "Consultation"
  }'
```
**Expected**: Item appears in queue immediately across all connected clients

### Test 4: Multi-Tab Testing
1. Open queue page in 2 browser tabs
2. Add item via API
3. **Expected**: Both tabs update in real-time simultaneously

---

## 📋 Complete User Journey

```
┌─────────────────────────────────────────────────────┐
│  Login as Staff                                      │
│  ↓                                                   │
│  Staff Dashboard (/staff)                            │
│  ├─ Dashboard (home)                                 │
│  ├─ Queue ← YOU ARE HERE                             │
│  ├─ Support                                          │
│  └─ Profile                                          │
│  ↓                                                   │
│  Click "Check Queue" Button                          │
│  ↓                                                   │
│  Queue Management Page (/staff/queue)               │
│  ├─ Connection Status Indicator                      │
│  ├─ Statistics Cards (Total, Waiting, etc.)          │
│  ├─ Real-Time Queue List                             │
│  ├─ Remove Individual Item Button                    │
│  └─ Clear Entire Queue Button                        │
│  ↓                                                   │
│  Items Update in Real-Time                           │
│  (WebSocket messages from server)                    │
└─────────────────────────────────────────────────────┘
```

---

## 🔧 File Structure

```
src/
├── pages/staff/
│   ├── StaffDashboard.tsx ← Updated with "Check Queue" navigation
│   ├── PatientQueuePage.tsx ← Updated to use QueueDashboard
│   ├── StaffProfilePage.tsx
│   └── StaffSupportPage.tsx
│
├── components/dashboard/
│   ├── QueueDashboard.tsx ← Main component (272 lines)
│   └── QueueItemCard.tsx ← Item card (71 lines)
│
└── hooks/
    └── useQueueWebSocket.ts ← WebSocket management (145 lines)
```

---

## ⚙️ Data Flow

```
WebSocket Server (Optional)
        ↓
Message (item_added, item_updated, etc.)
        ↓
useQueueWebSocket Hook
        ↓
QueueDashboard Component
        ↓
QueueItemCard Components
        ↓
UI Updates in Real-Time
```

---

## 🎨 UI/UX Details

### Status Colors
| Status | Color | Icon |
|--------|-------|------|
| Waiting | 🟡 Yellow | Clock |
| In Progress | 🔵 Blue | Spinner |
| Completed | 🟢 Green | CheckCircle |
| Cancelled | 🔴 Red | X |

### Responsive Design
- ✅ Mobile-friendly
- ✅ Tablet-optimized
- ✅ Desktop full-featured
- ✅ Works on all modern browsers

---

## 📚 Related Documentation

- **QUEUE_DASHBOARD_DOCUMENTATION.md** - Complete technical docs
- **QUEUE_DASHBOARD_SUMMARY.md** - Features and structure overview
- **queue-server-example.js** - Node.js/Express server reference

---

## ✨ Next Steps

1. **Start the app**: `npm run dev`
2. **Login as staff**: Use staff credentials
3. **View queue**: Click "Check Queue" or navigate to `/staff/queue`
4. **Start server** (optional): `node queue-server-example.js`
5. **Test live updates**: Add items via API and watch them appear

---

## 🆘 Troubleshooting

### Queue shows empty but should have items
- ✅ WebSocket server not running?
  - Start: `node queue-server-example.js`
  - Check server is on port 8000

- ✅ Wrong WebSocket URL?
  - Check browser console for connection errors
  - Update VITE_QUEUE_WS_URL environment variable

### Connection indicator stays gray/disconnected
- ✅ Verify server is running
- ✅ Check firewall isn't blocking port 8000
- ✅ Browser console should show connection errors

### Items appear but don't update
- ✅ Verify server is sending WebSocket messages
- ✅ Check browser WebSocket frame in DevTools Network tab

---

**Status**: ✅ **Fully Integrated and Ready to Use**

The Queue Management system is now part of your Staff Dashboard. Just login as staff and click "Check Queue" to start!
