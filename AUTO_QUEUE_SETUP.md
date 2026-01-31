# ✅ Auto Queue Management System - Complete Setup

## 🎯 What Was Created

You now have a **complete automatic queue system** that:

1. **Monitors appointments** - Watches all booked appointments
2. **Auto-adds patients** - Automatically adds to queue when appointment time arrives
3. **Auto-removes patients** - Removes from queue after appointment duration
4. **Real-time updates** - Syncs with WebSocket queue server

---

## 📁 Files Created

| File | Purpose |
|------|---------|
| `src/services/appointmentQueueService.ts` | Core service for appointment monitoring |
| `src/hooks/useAutoQueue.ts` | React hook for easy access to service |
| `src/components/dashboard/AutoQueueManagement.tsx` | UI component for auto queue dashboard |
| `src/pages/staff/AutoQueueDashboardPage.tsx` | Staff page for auto queue management |

---

## 🔄 Workflow

```
Patient Books Appointment
    ↓ (e.g., 2:00 PM)
System Waits Until 2:00 PM
    ↓
⏰ Appointment Time Arrives
    ↓
✅ AUTOMATICALLY Added to Queue
    ↓
Doctor Sees Patient in Queue
    ↓
Doctor Takes Consultation
    ↓
After Duration Ends (e.g., 30 min)
    ↓
✅ AUTOMATICALLY Removed from Queue
```

---

## 📱 How to Use

### **Step 1: Access Auto Queue Dashboard**
- Login as staff
- Go to: `http://localhost:8083/staff/auto-queue`
- OR click "Auto Queue" in sidebar menu

### **Step 2: View Upcoming Appointments**
You'll see:
- ✅ All appointments for next 24 hours
- ✅ Time until each appointment
- ✅ Patient name and doctor
- ✅ Status (Scheduled, Queued, In Progress, Completed)

### **Step 3: Auto-Management Happens**
The system automatically:
1. Watches appointment times
2. Adds patient to queue when time arrives
3. Removes patient after duration ends
4. Updates status in real-time

---

## 💻 How to Add Appointment to Auto Queue

### **Option 1: Using React Hook**

```typescript
import useAutoQueue from '@/hooks/useAutoQueue';

const MyComponent = () => {
  const { addAppointment } = useAutoQueue();

  const handleBookAppointment = () => {
    addAppointment({
      id: 'apt-001',
      patientId: 'pat-123',
      patientName: 'John Doe',
      doctorId: 'doc-456',
      doctorName: 'Dr. Smith',
      appointmentTime: '2026-01-20T14:00:00', // ISO format
      duration: 30, // minutes
      reason: 'General Checkup',
      phoneNumber: '+1234567890',
      status: 'scheduled',
    });
  };

  return <button onClick={handleBookAppointment}>Book</button>;
};
```

### **Option 2: Using Service Directly**

```typescript
import appointmentQueueService from '@/services/appointmentQueueService';

appointmentQueueService.addAppointment({
  id: 'apt-001',
  patientId: 'pat-123',
  patientName: 'Jane Smith',
  doctorId: 'doc-456',
  doctorName: 'Dr. Johnson',
  appointmentTime: '2026-01-20T15:00:00',
  duration: 30,
  reason: 'Consultation',
  phoneNumber: '+9876543210',
  status: 'scheduled',
});
```

---

## 🔍 Key Features

### ✅ Automatic Time Monitoring
- Service watches appointments in background
- No manual action needed
- Works 24/7

### ✅ Real-Time Status Updates
- Appointment status: scheduled → queued → in_progress → completed
- Syncs with queue dashboard
- Shows in Auto Queue page

### ✅ Flexible Duration
- Each appointment can have different duration
- Auto-removes after duration ends
- Customizable timing

### ✅ Easy Cancellation
```typescript
const { cancelAppointment } = useAutoQueue();
cancelAppointment('apt-001');
```

---

## 📊 Status Flow

```
scheduled (waiting for appointment time)
    ↓
queued (added to queue automatically at appointment time)
    ↓
in_progress (doctor taking consultation)
    ↓
completed (appointment ended, auto-removed from queue)
```

Alternative:
```
scheduled
    ↓
cancelled (if patient cancels before appointment time)
```

---

## 🎯 API Reference

### **useAutoQueue Hook**

```typescript
const {
  addAppointment,           // Add new appointment
  getUpcomingAppointments,  // Get next 24h appointments
  getAllAppointments,       // Get all appointments
  getPatientAppointments,   // Get appointments for patient
  cancelAppointment,        // Cancel appointment
  getAppointmentStatus,     // Check status of appointment
  onQueueUpdate,            // Register callback when added to queue
  onQueueRemove,            // Register callback when removed from queue
} = useAutoQueue();
```

---

## 🔧 Integration with Existing System

### **Connect to BookAppointmentPage**

When patient books appointment in `BookAppointmentPage.tsx`:

```typescript
import useAutoQueue from '@/hooks/useAutoQueue';

const BookAppointmentPage = () => {
  const { addAppointment } = useAutoQueue();

  const handleConfirmBooking = (appointmentData) => {
    // 1. Save to database
    // await saveAppointmentToDatabase(appointmentData);

    // 2. Add to auto-queue system
    addAppointment({
      id: appointmentData.id,
      patientId: appointmentData.patientId,
      patientName: appointmentData.patientName,
      doctorId: appointmentData.doctorId,
      doctorName: appointmentData.doctorName,
      appointmentTime: appointmentData.scheduledTime,
      duration: 30, // or from appointment type
      reason: appointmentData.reason,
      phoneNumber: appointmentData.phoneNumber,
      status: 'scheduled',
    });

    // 3. Show confirmation
    toast.success('Appointment booked and added to auto-queue!');
  };
};
```

---

## 🧪 Test the System

### **Test Case 1: Appointment in Future**
1. Book appointment for 5 minutes from now
2. Go to Auto Queue Dashboard
3. See appointment in "Upcoming Appointments"
4. Watch countdown timer
5. When time arrives, patient auto-added to queue
6. Go to Queue page and see patient listed

### **Test Case 2: Multiple Appointments**
1. Book 3 appointments at different times
2. All show in Auto Queue Dashboard
3. Each auto-adds at correct time
4. View real-time status updates

### **Test Case 3: Cancellation**
1. Book appointment
2. Click "Cancel" in Auto Queue Dashboard
3. Status changes to "Cancelled"
4. Patient never added to queue

---

## 📋 Data Model

```typescript
interface Appointment {
  id: string;                    // Unique appointment ID
  patientId: string;             // Patient ID
  patientName: string;           // Patient name
  doctorId: string;              // Doctor ID
  doctorName: string;            // Doctor name
  appointmentTime: string;       // ISO 8601 datetime
  duration: number;              // Minutes
  reason: string;                // Reason for appointment
  phoneNumber?: string;          // Contact number
  status: 'scheduled' | 'queued' | 'in_progress' | 'completed' | 'cancelled';
}
```

---

## 🚀 Navigation

Your staff users can now:

1. **Dashboard** (`/staff`) - Overview
2. **Queue** (`/staff/queue`) - Real-time manual queue
3. **Auto Queue** (`/staff/auto-queue`) - Automatic appointment-based queue ← NEW!
4. **Support** (`/staff/support`) - Support tickets
5. **Profile** (`/staff/profile`) - Staff profile

---

## 💡 Next Steps

1. **Refresh browser** to load new components
2. **Go to** `http://localhost:8083/staff/auto-queue`
3. **See** Auto Queue Dashboard
4. **Book** an appointment with a future time
5. **Watch** patient auto-add to queue at appointment time

---

**Status: ✅ Ready to Use**

The auto-queue system is fully integrated and ready for use! 🎉
