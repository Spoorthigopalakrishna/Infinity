import React, { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Calendar,
  User,
  Search,
  Filter,
  RotateCcw,
  AlertCircle,
  Stethoscope,
  Microscope,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import HealthMetricsDashboard from '@/components/health/HealthMetricsDashboard';

interface RecordType {
  id: string;
  label: string;
  icon: React.ElementType;
}

const recordTypes: RecordType[] = [
  { id: 'general-checkup', label: 'General Checkup', icon: Stethoscope },
  { id: 'lab-results', label: 'Lab Results', icon: Microscope },
  { id: 'consultation', label: 'Consultation', icon: User },
  { id: 'imaging', label: 'Imaging', icon: FileText },
];

const PatientRecordsPage: React.FC = () => {
  const { user } = useAuth();
  const [recordsSearchQuery, setRecordsSearchQuery] = useState('');
  const [showRecordsFilterDropdown, setShowRecordsFilterDropdown] = useState(false);
  const [activeRecord, setActiveRecord] = useState<string | null>('general-checkup');

  const recordsSearchMatches = recordTypes.filter(record =>
    record.label.toLowerCase().includes(recordsSearchQuery.toLowerCase())
  );

  // Auto-redirect when exactly one record matches
  useEffect(() => {
    if (recordsSearchQuery && recordsSearchMatches.length === 1) {
      setActiveRecord(recordsSearchMatches[0].id);
    }
  }, [recordsSearchQuery, recordsSearchMatches]);

  const handleRecordNavigation = (recordId: string) => {
    setActiveRecord(recordId);
    setShowRecordsFilterDropdown(false);
    setRecordsSearchQuery('');
  };

  const handleResetRecordsSearch = () => {
    setRecordsSearchQuery('');
  };

  const handleFilterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-display font-bold text-foreground">Medical Records</h1>
        <p className="text-muted-foreground">View and download your medical history</p>
      </div>

      {/* Quick Access Record Type Cards */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Record Types</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {recordTypes.map(recordType => {
            const Icon = recordType.icon;
            const isActive = activeRecord === recordType.id;
            return (
              <button
                key={recordType.id}
                onClick={() => handleRecordNavigation(recordType.id)}
                className={`p-4 rounded-lg border transition-all duration-200 text-left ${
                  isActive
                    ? 'bg-primary/10 border-primary shadow-md'
                    : 'bg-card border-border hover:border-primary/50 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${
                    isActive ? 'bg-primary/20' : 'bg-muted'
                  }`}>
                    <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  </div>
                  <div>
                    <p className={`font-medium text-sm ${isActive ? 'text-primary' : 'text-foreground'}`}>
                      {recordType.label}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">Click to view</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Navigate Records */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Search Medical Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            {/* Records Search Bar */}
            <div className="relative w-full sm:flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <input
                type="text"
                placeholder="Search records (Checkup, Lab, Consultation, Imaging)..."
                value={recordsSearchQuery}
                onChange={(e) => setRecordsSearchQuery(e.target.value)}
                className="w-full pl-10 pr-3 py-2 text-sm border border-border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
              />
            </div>

            {/* Records Navigate Dropdown */}
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative">
                <button
                  onClick={() => setShowRecordsFilterDropdown(!showRecordsFilterDropdown)}
                  className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-md bg-background hover:bg-accent transition-colors"
                >
                  <Filter className="h-4 w-4" />
                  <span className="text-xs font-medium">Browse Records</span>
                </button>

                {/* Records Dropdown Menu */}
                {showRecordsFilterDropdown && (
                  <div
                    onClick={handleFilterClick}
                    className="absolute top-full left-0 mt-1 w-56 bg-card border border-border rounded-md shadow-lg z-50 max-h-64 overflow-y-auto"
                  >
                    <div className="p-2 space-y-1">
                      {recordTypes.map(record => {
                        const Icon = record.icon;
                        const isActive = activeRecord === record.id;
                        return (
                          <button
                            key={record.id}
                            onClick={() => handleRecordNavigation(record.id)}
                            className={`w-full flex items-center gap-2 p-2 rounded text-sm transition-colors ${
                              isActive
                                ? 'bg-primary/20 text-primary font-medium'
                                : 'text-foreground hover:bg-accent'
                            }`}
                          >
                            <Icon className="h-4 w-4 flex-shrink-0" />
                            <span className="flex-1 text-left">{record.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Clear Records Search */}
              {recordsSearchQuery && (
                <button
                  onClick={handleResetRecordsSearch}
                  title="Clear search"
                  className="flex items-center gap-1 px-3 py-2 text-sm border border-border rounded-md bg-background hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Records Search Results */}
          {recordsSearchQuery && (
            <div className="p-3 rounded-md bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
              {recordsSearchMatches.length > 0 ? (
                <div className="space-y-2">
                  <div className="text-sm text-foreground">
                    Found <strong>{recordsSearchMatches.length}</strong> record{recordsSearchMatches.length !== 1 ? 's' : ''}: 
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recordsSearchMatches.map(record => {
                      const Icon = record.icon;
                      return (
                        <button
                          key={record.id}
                          onClick={() => handleRecordNavigation(record.id)}
                          className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 hover:bg-primary/30 text-primary hover:text-primary font-medium text-sm transition-colors cursor-pointer"
                        >
                          <Icon className="h-3 w-3" />
                          {record.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertCircle className="h-4 w-4" />
                  <span>No records match "{recordsSearchQuery}"</span>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Record Type Contents - Conditionally Show Based on Active Record */}
      {activeRecord === 'general-checkup' && (
        <div className="space-y-6">
          {/* Health Metrics Dashboard */}
          {user?.id && <HealthMetricsDashboard patientId={user.id} />}

          {/* Existing Checkup Records */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">General Checkup Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded">
                  <p className="font-medium text-sm">Annual Physical Exam</p>
                  <p className="text-xs text-muted-foreground">Date: Jan 15, 2024</p>
                  <p className="text-xs text-muted-foreground">Status: Completed</p>
                </div>
                <div className="p-3 bg-green-500/10 border border-green-500/30 rounded">
                  <p className="font-medium text-sm">Routine Checkup</p>
                  <p className="text-xs text-muted-foreground">Date: Dec 10, 2023</p>
                  <p className="text-xs text-muted-foreground">Status: Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeRecord === 'lab-results' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Lab Results</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Complete Blood Count (CBC)</p>
                  <p className="text-xs text-muted-foreground">Jan 15, 2024</p>
                </div>
                <Button variant="ghost" size="sm" className="gap-1">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </div>
              <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Blood Glucose Test</p>
                  <p className="text-xs text-muted-foreground">Dec 20, 2023</p>
                </div>
                <Button variant="ghost" size="sm" className="gap-1">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeRecord === 'consultation' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Consultation Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-card border rounded-lg">
                <p className="font-medium text-sm">Dr. Smith - General Physician</p>
                <p className="text-xs text-muted-foreground">Date: Jan 10, 2024</p>
                <p className="text-xs text-muted-foreground">Notes: Patient discussed symptoms and treatment options</p>
              </div>
              <div className="p-3 bg-card border rounded-lg">
                <p className="font-medium text-sm">Dr. Johnson - Cardiologist</p>
                <p className="text-xs text-muted-foreground">Date: Dec 5, 2023</p>
                <p className="text-xs text-muted-foreground">Notes: Follow-up consultation for cardiac health</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeRecord === 'imaging' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Imaging Records</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Chest X-ray</p>
                  <p className="text-xs text-muted-foreground">Jan 12, 2024</p>
                </div>
                <Button variant="ghost" size="sm" className="gap-1">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </div>
              <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Abdominal Ultrasound</p>
                  <p className="text-xs text-muted-foreground">Dec 15, 2023</p>
                </div>
                <Button variant="ghost" size="sm" className="gap-1">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Records Summary Card */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/30">
        <CardHeader>
          <CardTitle className="text-base">Total Medical Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">2</p>
              <p className="text-xs text-muted-foreground mt-1">Checkups</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">2</p>
              <p className="text-xs text-muted-foreground mt-1">Lab Results</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">2</p>
              <p className="text-xs text-muted-foreground mt-1">Consultations</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">2</p>
              <p className="text-xs text-muted-foreground mt-1">Imaging</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientRecordsPage;
