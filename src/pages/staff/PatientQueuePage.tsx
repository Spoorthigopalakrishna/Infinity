import React, { useState } from 'react';
import { Clock, CheckCircle, AlertCircle, User } from 'lucide-react';
import { toast } from 'sonner';

interface QueuedPatient {
  id: string;
  name: string;
  appointmentTime: string;
  status: 'waiting' | 'in_progress' | 'completed';
  doctor: string;
  waitTime: number; // in minutes
  roomNumber?: string;
}

const PatientQueuePage: React.FC = () => {
  const [queue, setQueue] = useState<QueuedPatient[]>([
    {
      id: '001',
      name: 'Robert Brown',
      appointmentTime: '10:00 AM',
      status: 'in_progress',
      doctor: 'Dr. Sarah Johnson',
      waitTime: 5,
      roomNumber: '101',
    },
    {
      id: '002',
      name: 'Alice Williams',
      appointmentTime: '10:30 AM',
      status: 'waiting',
      doctor: 'Dr. Michael Chen',
      waitTime: 8,
    },
    {
      id: '003',
      name: 'Charlie Davis',
      appointmentTime: '11:00 AM',
      status: 'waiting',
      doctor: 'Dr. Sarah Johnson',
      waitTime: 25,
    },
    {
      id: '004',
      name: 'Emma Wilson',
      appointmentTime: '11:30 AM',
      status: 'waiting',
      doctor: 'Dr. James Wilson',
      waitTime: 40,
    },
    {
      id: '005',
      name: 'Frank Martinez',
      appointmentTime: '12:00 PM',
      status: 'completed',
      doctor: 'Dr. Michael Chen',
      waitTime: 0,
    },
  ]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'in_progress':
        return <AlertCircle className="h-5 w-5 text-info" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-success" />;
      default:
        return <Clock className="h-5 w-5 text-warning" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_progress':
        return 'bg-info/10 text-info';
      case 'completed':
        return 'bg-success/10 text-success';
      default:
        return 'bg-warning/10 text-warning';
    }
  };

  const handleUpdateStatus = (id: string, newStatus: 'waiting' | 'in_progress' | 'completed') => {
    setQueue(queue.map(patient =>
      patient.id === id ? { ...patient, status: newStatus } : patient
    ));
    toast.success('Patient status updated');
  };

  const waitingPatients = queue.filter(p => p.status === 'waiting').length;
  const inProgressPatients = queue.filter(p => p.status === 'in_progress').length;
  const completedToday = queue.filter(p => p.status === 'completed').length;
  const avgWaitTime = queue.filter(p => p.status === 'waiting').reduce((sum, p) => sum + p.waitTime, 0) / (waitingPatients || 1);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Patient Queue</h1>
        <p className="text-muted-foreground mt-2">Manage patient check-in and appointments</p>
      </div>

      {/* Queue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Waiting</h3>
            <Clock className="h-5 w-5 text-warning" />
          </div>
          <p className="text-2xl font-bold text-foreground">{waitingPatients}</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-muted-foreground">In Progress</h3>
            <AlertCircle className="h-5 w-5 text-info" />
          </div>
          <p className="text-2xl font-bold text-foreground">{inProgressPatients}</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Completed</h3>
            <CheckCircle className="h-5 w-5 text-success" />
          </div>
          <p className="text-2xl font-bold text-foreground">{completedToday}</p>
        </div>

        <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-muted-foreground">Avg Wait Time</h3>
            <Clock className="h-5 w-5 text-primary" />
          </div>
          <p className="text-2xl font-bold text-foreground">{Math.round(avgWaitTime)}m</p>
        </div>
      </div>

      {/* Queue List */}
      <div className="bg-card rounded-xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Queue #</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Patient Name</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Doctor</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">Appointment</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">Wait Time</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">Room</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">Status</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((patient) => (
                <tr key={patient.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4 text-sm text-foreground font-bold text-lg">#{patient.id}</td>
                  <td className="px-6 py-4 text-sm text-foreground flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    {patient.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-foreground">{patient.doctor}</td>
                  <td className="px-6 py-4 text-center text-sm text-foreground">{patient.appointmentTime}</td>
                  <td className="px-6 py-4 text-center text-sm text-foreground">
                    {patient.waitTime > 0 ? `${patient.waitTime} min` : '—'}
                  </td>
                  <td className="px-6 py-4 text-center text-sm text-foreground">
                    {patient.roomNumber ? (
                      <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-medium text-xs">
                        {patient.roomNumber}
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium inline-flex items-center gap-1 ${getStatusColor(patient.status)}`}>
                      {getStatusIcon(patient.status)}
                      {patient.status.replace('_', ' ').charAt(0).toUpperCase() + patient.status.replace('_', ' ').slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {patient.status !== 'completed' && (
                        <button
                          onClick={() => handleUpdateStatus(patient.id, patient.status === 'waiting' ? 'in_progress' : 'completed')}
                          className="text-primary hover:underline text-xs font-medium"
                        >
                          {patient.status === 'waiting' ? 'Check-in' : 'Complete'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PatientQueuePage;