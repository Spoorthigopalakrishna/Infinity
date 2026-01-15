import React from 'react';
import { FileText, Download, Calendar, User } from 'lucide-react';

const mockRecords = [
  {
    id: '1',
    title: 'Annual Physical Examination',
    doctor: 'Dr. Michael Chen',
    date: '2024-01-15',
    type: 'General Checkup',
  },
  {
    id: '2',
    title: 'Blood Test Results',
    doctor: 'Dr. Sarah Williams',
    date: '2024-01-10',
    type: 'Lab Results',
  },
  {
    id: '3',
    title: 'Cardiology Consultation',
    doctor: 'Dr. James Martinez',
    date: '2023-12-20',
    type: 'Consultation',
  },
  {
    id: '4',
    title: 'X-Ray Report - Chest',
    doctor: 'Dr. Michael Chen',
    date: '2023-12-15',
    type: 'Imaging',
  },
];

const PatientRecordsPage: React.FC = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Medical Records</h1>
        <p className="text-muted-foreground">View and download your medical history</p>
      </div>

      <div className="grid gap-4">
        {mockRecords.map(record => (
          <div
            key={record.id}
            className="flex items-center gap-4 p-5 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-all duration-200"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 flex-shrink-0">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground">{record.title}</h3>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mt-1">
                <span className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  {record.doctor}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {new Date(record.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              </div>
            </div>
            <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-muted text-sm font-medium text-muted-foreground">
              {record.type}
            </span>
            <button className="p-2 rounded-lg hover:bg-muted transition-colors">
              <Download className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
        ))}
      </div>

      {mockRecords.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No records yet</h3>
          <p className="text-muted-foreground">
            Your medical records will appear here after your appointments
          </p>
        </div>
      )}
    </div>
  );
};

export default PatientRecordsPage;
