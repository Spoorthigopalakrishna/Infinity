import React, { useEffect, useState } from 'react';
import { FileText, Download, Eye } from 'lucide-react';

interface MedicalRecord {
  id: string;
  patientName: string;
  recordType: string;
  date: string;
  fileName: string;
}

const DoctorRecordsPage: React.FC = () => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'reports' | 'prescriptions' | 'lab'>('all');

  useEffect(() => {
    // Simulating fetch - replace with actual API call
    setTimeout(() => {
      setRecords([
        {
          id: '1',
          patientName: 'John Doe',
          recordType: 'Lab Report',
          date: '2024-01-10',
          fileName: 'lab_report_jan.pdf',
        },
        {
          id: '2',
          patientName: 'Jane Smith',
          recordType: 'Prescription',
          date: '2024-01-09',
          fileName: 'prescription_jan.pdf',
        },
        {
          id: '3',
          patientName: 'John Doe',
          recordType: 'Medical Report',
          date: '2024-01-08',
          fileName: 'medical_report.pdf',
        },
      ]);
      setIsLoading(false);
    }, 500);
  }, [filter]);

  const filteredRecords = records.filter((record) => {
    if (filter === 'all') return true;
    return record.recordType.toLowerCase().includes(filter);
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-foreground">Medical Records</h1>
        <p className="text-muted-foreground">Access and manage patient medical records</p>
      </div>

      {/* Filter buttons */}
      <div className="flex gap-3 flex-wrap">
        {(['all', 'reports', 'prescriptions', 'lab'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors capitalize ${
              filter === type
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border border-border text-foreground hover:bg-muted'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Records table */}
      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted border-b border-border">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Patient</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Record Type</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Date</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">File</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center">
                    <div className="space-y-2">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                      ))}
                    </div>
                  </td>
                </tr>
              ) : filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No records found</p>
                  </td>
                </tr>
              ) : (
                filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-muted/50 transition-colors">
                    <td className="px-6 py-4 text-sm text-foreground">{record.patientName}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{record.recordType}</td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {new Date(record.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{record.fileName}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="flex gap-2">
                        <button className="p-2 rounded-lg hover:bg-muted transition-colors text-primary" title="View">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="p-2 rounded-lg hover:bg-muted transition-colors text-primary" title="Download">
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DoctorRecordsPage;
