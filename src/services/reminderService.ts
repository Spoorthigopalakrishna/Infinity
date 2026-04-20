import type { Reminder } from '@/types';

const mockReminders: Reminder[] = [
  {
    id: 'rem-1',
    patientId: 'patient-1',
    patientName: 'Emily Davis',
    type: 'follow-up',
    dueDate: new Date().toISOString(),
    priority: 'high',
    status: 'pending',
    notes: 'Confirm lab values and review medication updates after last visit.',
    visitId: 'visit-103',
  },
  {
    id: 'rem-2',
    patientId: 'patient-2',
    patientName: 'Carlos Alvarez',
    type: 'medication',
    dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
    priority: 'medium',
    status: 'pending',
    notes: 'Follow up on medication adherence for hypertension therapy.',
    visitId: 'visit-107',
  },
  {
    id: 'rem-3',
    patientId: 'patient-3',
    patientName: 'Priya Singh',
    type: 'checkup',
    dueDate: new Date(Date.now() + 9 * 86400000).toISOString(),
    priority: 'low',
    status: 'pending',
    notes: 'Routine wellness check after discharge.',
  },
  {
    id: 'rem-4',
    patientId: 'patient-4',
    patientName: 'Sofia Martinez',
    type: 'follow-up',
    dueDate: new Date(Date.now() + 1 * 86400000).toISOString(),
    priority: 'critical',
    status: 'pending',
    notes: 'Urgent follow-up for abnormal screening results.',
    visitId: 'visit-115',
  },
  {
    id: 'rem-5',
    patientId: 'patient-5',
    patientName: 'Jordan Lee',
    type: 'medication',
    dueDate: new Date(Date.now() + 4 * 86400000).toISOString(),
    priority: 'high',
    status: 'snoozed',
    notes: 'Reschedule medication review after holiday weekend.',
    visitId: 'visit-99',
  },
  {
    id: 'rem-6',
    patientId: 'patient-123', // Current user
    patientName: 'Current User',
    type: 'follow-up',
    dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
    priority: 'medium',
    status: 'pending',
    notes: 'Follow-up on recent consultation and medication adjustment.',
    visitId: 'visit-120',
  },
];

const reminderService = {
  async getReminders(patientId?: string): Promise<Reminder[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // For demo purposes, return all reminders if no patientId specified
        // In production, this would filter by patientId
        if (patientId) {
          const filtered = mockReminders.filter(reminder => reminder.patientId === patientId);
          // If no reminders for this patient, return a few sample ones
          resolve(filtered.length > 0 ? filtered : mockReminders.slice(0, 2));
        } else {
          resolve(mockReminders);
        }
      }, 200);
    });
  },
};

export default reminderService;
