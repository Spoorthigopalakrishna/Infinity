import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Link } from 'react-router-dom';
import {
  User,
  Heart,
  Stethoscope,
  Microscope,
  Pill,
  Hospital,
  Syringe,
  Cigarette,
  FileCheck,
  Lock,
  Download,
  Plus,
  Calendar,
  Clock,
  TrendingUp,
  FileText,
  Edit2,
  Save,
  X,
  Phone,
  MapPin,
  AlertCircle,
  Search,
  Filter,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import StatCard from '@/components/dashboard/StatCard';
import AppointmentCard from '@/components/dashboard/AppointmentCard';
import userService from '@/services/userService';
import appointmentService from '@/services/appointmentService';
import CalendarView from '@/components/calendar/CalendarView';
import PatientHealthTrendVisualization from '@/components/health/PatientHealthTrendVisualization';
import { RealTimeProvider } from '@/contexts/RealTimeContext';
import ReminderViews from '@/components/dashboard/ReminderViews';
import type { DashboardStats, Appointment, Patient } from '@/types';

// Simple doctor selector + wrapper mounted in Overview
const DoctorSelector: React.FC = () => {
  const [doctors, setDoctors] = React.useState<any[]>([]);
  const [selected, setSelected] = React.useState<string>('');

  React.useEffect(() => {
    (async () => {
      try {
        const d = await appointmentService.getDoctors();
        if (Array.isArray(d) && d.length > 0) {
          setDoctors(d);
          setSelected(d[0]?.id || '');
        }
      } catch (error) {
        console.error('Error loading doctors:', error);
      }
    })();
  }, []);

  React.useEffect(() => {
    sessionStorage.setItem('selected_doctor', selected || '');
  }, [selected]);

  if (!doctors.length) {
    return <div className="text-sm text-muted-foreground">Loading doctors...</div>;
  }

  return (
    <select value={selected} onChange={e => setSelected(e.target.value)} className="w-full p-2 border rounded">
      {doctors.map(d => (
        <option key={d.id} value={d.id}>{d.firstName} {d.lastName} — {d.specialization}</option>
      ))}
    </select>
  );
};

const CalendarViewWrapper: React.FC = () => {
  const [doctorId, setDoctorId] = React.useState<string>(sessionStorage.getItem('selected_doctor') || '');

  React.useEffect(() => {
    const v = sessionStorage.getItem('selected_doctor') || '';
    setDoctorId(v);
  }, []);

  if (!doctorId) {
    return <div className="text-sm text-muted-foreground">Select a doctor to view slots.</div>;
  }

  return <CalendarView doctorId={doctorId} role="patient" />;
};

interface TabConfig {
  id: string;
  label: string;
  icon: React.ElementType;
}

const tabs: TabConfig[] = [
  { id: 'overview', label: 'Overview', icon: Calendar },
  { id: 'identification', label: 'Patient', icon: User },
  { id: 'medical-history', label: 'Medical', icon: Heart },
  { id: 'clinical', label: 'Clinical', icon: Stethoscope },
  { id: 'lab', label: 'Lab', icon: Microscope },
  { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
  { id: 'hospitalization', label: 'Hospitalization', icon: Hospital },
  { id: 'immunization', label: 'Immunization', icon: Syringe },
  { id: 'lifestyle', label: 'Lifestyle', icon: Cigarette },
  { id: 'consent', label: 'Legal', icon: FileCheck },
  { id: 'audit', label: 'Security', icon: Lock },
];



const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patientProfile, setPatientProfile] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ===== SEARCH & FILTER STATE =====
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, appointmentsData] = await Promise.all([
          userService.getPatientStats(),
          appointmentService.getAppointments({ status: 'scheduled' }),
        ]);
        setStats(statsData);
        setAppointments(Array.isArray(appointmentsData) ? appointmentsData : []);

        // Load detailed patient profile if user available
        if (user?.id) {
          try {
            const profile = await userService.getPatientProfile(user.id);
            setPatientProfile(profile);
          } catch (err) {
            console.warn('Failed to load patient profile', err);
          }
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
        toast.error('Failed to load dashboard data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // ===== SEARCH LOGIC =====
  /**
   * Search only finds matching tabs by label (case-insensitive)
   * Does NOT hide any tabs - all tabs always visible
   * Used for highlighting/focusing matched tabs
   */
  const searchMatches = tabs.filter(tab =>
    tab.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Auto-redirect when exactly one tab matches
  useEffect(() => {
    if (searchQuery && searchMatches.length === 1) {
      setActiveTab(searchMatches[0].id);
    }
  }, [searchQuery, searchMatches]);



  // ===== EVENT HANDLERS =====
  /**
   * Navigate to tab from filter dropdown or search results
   */
  const handleTabNavigation = (tabId: string) => {
    setActiveTab(tabId);
    setShowFilterDropdown(false);
    setSearchQuery('');
  };

  /**
   * Reset search only (no tab hiding since tabs are never filtered)
   */
  const handleResetSearch = () => {
    setSearchQuery('');
  };



  /**
   * Auto-close filter dropdown when clicking outside
   */
  const handleFilterClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 rounded-xl bg-card border border-primary/20 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // 🏠 Overview Tab (Default Dashboard View)
  const OverviewTab = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">Patient Dashboard</h1>
          <p className="text-muted-foreground">Manage your health and appointments</p>
        </div>
        <Link to="/patient/appointments/book" className="btn-primary">
          <Plus className="h-5 w-5" />
          Book Appointment
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Appointments"
          value={stats?.totalAppointments || 0}
          icon={Calendar}
          variant="primary"
        />
        <StatCard
          title="Upcoming"
          value={stats?.upcomingAppointments || 0}
          icon={Clock}
          variant="info"
        />
        <StatCard
          title="Completed"
          value={stats?.completedAppointments || 0}
          icon={TrendingUp}
          variant="success"
          isHighlighted
        />
        <StatCard
          title="Medical Records"
          value={8}
          icon={FileText}
          variant="primary"
        />
      </div>

      {/* Upcoming Appointments */}
      <div className="bg-card rounded-xl border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-semibold text-lg text-foreground">Upcoming Appointments</h2>
          <Link to="/patient/appointments" className="text-sm text-primary hover:text-primary/80 transition-colors">
            View all
          </Link>
        </div>
        {appointments.length === 0 ? (
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">No upcoming appointments</p>
            <Link to="/patient/appointments/book" className="btn-primary">
              <Plus className="h-5 w-5" />
              Book Your First Appointment
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {appointments.slice(0, 2).map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} variant="full" />
            ))}
          </div>
        )}
      </div>

      {/* Care Reminders */}
      <div className="space-y-4">
        <ReminderViews patientId={user?.id} />
      </div>

      {/* Patient Charts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-semibold text-lg text-foreground">Patient Charts</h2>
            <p className="text-sm text-muted-foreground">Interactive health trend charts for your vital metrics.</p>
          </div>
        </div>
        <PatientHealthTrendVisualization />
      </div>

      {/* Health Tips */}
      <div className="bg-card rounded-xl border border-primary/30 p-6">
        <h2 className="font-display font-semibold text-lg text-foreground mb-4">Health Tip of the Day</h2>
        <p className="text-muted-foreground">
          Regular check-ups are essential for maintaining good health. Schedule your annual physical
          examination to catch potential health issues early and keep track of your vital signs.
        </p>
      </div>
    </div>
  );


  // 1️⃣ Patient Identification Tab
  const PatientIdentificationTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Patient ID</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">{patientProfile?.id || user?.id}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Full Name</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">{patientProfile?.firstName || user?.firstName} {patientProfile?.lastName || user?.lastName}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Date of Birth</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">{patientProfile?.dateOfBirth || user?.dateOfBirth || 'Not provided'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Age</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">{patientProfile?.dateOfBirth ? Math.max(0, new Date().getFullYear() - new Date(patientProfile.dateOfBirth).getFullYear()) + ' years' : '—'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Gender</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg capitalize">{patientProfile?.gender || user?.gender || 'Not provided'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm"><strong>Email:</strong> {user?.email}</p>
              <p className="text-sm"><strong>Phone:</strong> {patientProfile?.phone || user?.phone || 'Not provided'}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Address</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{user?.address || 'Not provided'}</p>
            <p className="text-sm">{user?.city && `${user.city}, ${user.state} ${user.postalCode}`}</p>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Emergency Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm"><strong>Name:</strong> {patientProfile?.emergencyContact?.name || user?.emergencyContactName || 'Not provided'}</p>
              <p className="text-sm"><strong>Phone:</strong> {patientProfile?.emergencyContact?.phone || user?.emergencyContactPhone || 'Not provided'}</p>
              <p className="text-sm"><strong>Relationship:</strong> {patientProfile?.emergencyContact?.relationship || user?.emergencyContactRelation || 'Not provided'}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 2️⃣ Medical History Tab
  const MedicalHistoryTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Past Illnesses</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {(patientProfile?.pastIllnesses && patientProfile.pastIllnesses.length > 0) ? (
                patientProfile.pastIllnesses.map((it, i) => <li key={i}>{it}</li>)
              ) : (
                <li>None reported</li>
              )}
            </ul>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Chronic Diseases</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {(patientProfile?.chronicDiseases && patientProfile.chronicDiseases.length > 0) ? (
                patientProfile.chronicDiseases.map((it, i) => <li key={i}>{it}</li>)
              ) : (
                <li>None reported</li>
              )}
            </ul>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Surgical History</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {(patientProfile?.surgicalHistory && patientProfile.surgicalHistory.length > 0) ? (
                patientProfile.surgicalHistory.map((it, i) => <li key={i}>{it}</li>)
              ) : (
                <li>None reported</li>
              )}
            </ul>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Family Medical History</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {(patientProfile?.familyHistory && patientProfile.familyHistory.length > 0) ? (
                patientProfile.familyHistory.map((it, i) => <li key={i}>{it}</li>)
              ) : (
                <li>None reported</li>
              )}
            </ul>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Allergies</CardTitle>
          </CardHeader>
          <CardContent>
            {patientProfile?.allergies && patientProfile.allergies.length > 0 ? (
              <ul className="list-disc list-inside space-y-1 text-sm">
                {patientProfile.allergies.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            ) : (
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>None reported</li>
              </ul>
            )}
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Current & Past Medications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {(patientProfile?.medications && patientProfile.medications.length > 0) ? (
                patientProfile.medications.map((m, i) => (
                  <div key={i} className="p-3 bg-card border rounded-lg">
                    <p className="font-medium text-sm">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.dosage || ''} {m.duration ? `- ${m.duration}` : ''} {m.ongoing ? '- ongoing' : ''}</p>
                  </div>
                ))
              ) : (
                <div className="p-3 bg-card border rounded-lg"><p className="text-sm">No medications on record</p></div>
              )}
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 3️⃣ Clinical Information Tab
  const ClinicalInformationTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Doctor's Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(patientProfile?.doctorNotes && patientProfile.doctorNotes.length > 0) ? (
                patientProfile.doctorNotes.map((n, i) => <p key={i} className="text-sm text-muted-foreground italic">{`"${n}"`}</p>)
              ) : (
                <p className="text-sm text-muted-foreground italic">No notes available</p>
              )}
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add Note
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Diagnosis</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {(patientProfile?.diagnosis && patientProfile.diagnosis.length > 0) ? (
                patientProfile.diagnosis.map((d, i) => (
                  <div key={i} className="p-2 bg-amber-500/10 rounded">
                    <p className="font-medium text-sm">{d}</p>
                  </div>
                ))
              ) : (
                <div className="p-2 bg-warning/10 text-warning rounded"><p className="text-sm">No diagnosis recorded</p></div>
              )}
            </ul>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Symptoms</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside space-y-1 text-sm">
              {(patientProfile?.symptoms && patientProfile.symptoms.length > 0) ? (
                patientProfile.symptoms.map((s, i) => <li key={i}>{s}</li>)
              ) : (
                <li>No symptoms recorded</li>
              )}
            </ul>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Vital Signs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <p><strong>BP:</strong> {patientProfile?.vitals?.bp || '—'}</p>
              <p><strong>Pulse:</strong> {patientProfile?.vitals?.pulse || '—'}</p>
              <p><strong>Temperature:</strong> {patientProfile?.vitals?.temperature || '—'}</p>
              <p><strong>Weight:</strong> {patientProfile?.vitals?.weight || '—'}</p>
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Treatment Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(patientProfile?.treatmentPlans && patientProfile.treatmentPlans.length > 0) ? (
                patientProfile.treatmentPlans.map((t, i) => (
                  <div key={i} className="p-3 bg-green-500/10 border border-green-500/30 rounded">
                    <p className="font-medium text-sm">{t.title}</p>
                    <p className="text-xs text-muted-foreground">{t.details || (t.duration ? `Duration: ${t.duration}` : '')}</p>
                  </div>
                ))
              ) : (
                <div className="p-3 bg-success/10 border border-success/30 text-success rounded"><p className="text-sm">No treatment plans</p></div>
              )}
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 4️⃣ Lab & Diagnostic Reports Tab
  const LabDiagnosticsTab = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Blood Test Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(patientProfile?.labReports && patientProfile.labReports.length > 0) ? (
              patientProfile.labReports.map((r) => (
                <div key={r.id} className="p-3 bg-card border rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.date}</p>
                  </div>
                  <Button variant="ghost" size="sm" className="gap-1">
                    <Download className="h-4 w-4" /> Download
                  </Button>
                </div>
              ))
            ) : (
              <div className="p-3 bg-card border rounded-lg"><p className="text-sm">No lab reports</p></div>
            )}
          </div>
          <Button variant="outline" size="sm" className="mt-3 gap-2">
            <Plus className="h-4 w-4" /> Upload
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Imaging Reports</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-3">X-ray, CT, MRI, Ultrasound</p>
          <div className="space-y-2">
            {(patientProfile?.imagingReports && patientProfile.imagingReports.length > 0) ? (
              patientProfile.imagingReports.map((r) => (
                <div key={r.id} className="p-3 bg-card border rounded-lg flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.date}</p>
                  </div>
                  <Button variant="ghost" size="sm" className="gap-1">
                    <Download className="h-4 w-4" /> Download
                  </Button>
                </div>
              ))
            ) : (
              <div className="p-3 bg-card border rounded-lg"><p className="text-sm">No imaging reports</p></div>
            )}
          </div>
          <Button variant="outline" size="sm" className="mt-3 gap-2">
            <Plus className="h-4 w-4" /> Upload
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  // 5️⃣ Prescriptions Tab
  const PrescriptionsTab = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Prescribed Medicines</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {(patientProfile?.prescriptions && patientProfile.prescriptions.length > 0) ? (
              patientProfile.prescriptions.map((p, i) => (
                <div key={i} className="p-3 bg-blue-500/10 border border-blue-500/30 rounded">
                  <p className="font-medium text-sm">{p.medicine}</p>
                  <p className="text-xs text-muted-foreground"><strong>Dosage:</strong> {p.dosage || '—'}</p>
                  <p className="text-xs text-muted-foreground"><strong>Duration:</strong> {p.duration || '—'}</p>
                </div>
              ))
            ) : (
              <div className="p-3 bg-card border rounded-lg"><p className="text-sm">No prescriptions</p></div>
            )}
          </div>
          <Button variant="outline" size="sm" className="mt-3 gap-2">
            <Plus className="h-4 w-4" /> Add Prescription
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  // 6️⃣ Hospitalization Tab
  const HospitalizationTab = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hospitalization Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {(patientProfile?.hospitalizations && patientProfile.hospitalizations.length > 0) ? (
              patientProfile.hospitalizations.map((h, i) => (
                <div key={i} className="p-4 bg-card border rounded-lg">
                  <p className="font-medium text-sm mb-2">Recent Hospitalization</p>
                  <div className="space-y-1 text-sm">
                    <p><strong>Admission Date:</strong> {h.admissionDate || '—'}</p>
                    <p><strong>Discharge Date:</strong> {h.dischargeDate || '—'}</p>
                    <p><strong>Hospital:</strong> {h.hospital || '—'}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 bg-card border rounded-lg"><p className="text-sm">No hospitalization records</p></div>
            )}
          </div>
          <Button variant="outline" size="sm" className="mt-3 gap-2">
            <Plus className="h-4 w-4" /> Add Record
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  // 7️⃣ Immunization Tab
  const ImmunizationTab = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vaccination Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {(patientProfile?.immunizations && patientProfile.immunizations.length > 0) ? (
              patientProfile.immunizations.map((v, i) => (
                <div key={i} className="p-3 bg-green-500/10 border border-green-500/30 rounded">
                  <p className="font-medium text-sm">{v.name}</p>
                  <p className="text-xs text-muted-foreground">{v.date}</p>
                </div>
              ))
            ) : (
              <div className="p-3 bg-card border rounded-lg"><p className="text-sm">No immunization records</p></div>
            )}
          </div>
          <Button variant="outline" size="sm" className="mt-3 gap-2">
            <Plus className="h-4 w-4" /> Add Vaccination
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  // 8️⃣ Lifestyle Tab
  const LifestyleTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Smoking / Alcohol Habits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <p><strong>Smoking:</strong> Never smoked</p>
              <p><strong>Alcohol:</strong> Occasional social drinker</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Diet & Exercise</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <p><strong>Diet:</strong> Balanced diet, vegetarian</p>
              <p><strong>Exercise:</strong> 30 mins daily walk</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 9️⃣ Consent & Legal Documents Tab
  const ConsentTab = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Patient Consent Forms</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Medical Treatment Consent</p>
                <p className="text-xs text-muted-foreground">Signed: Jan 10, 2024</p>
              </div>
              <Button variant="ghost" size="sm" className="gap-1">
                <Download className="h-4 w-4" /> Download
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Insurance Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-1 text-sm">
            <p><strong>Provider:</strong> MediCare Insurance Ltd</p>
            <p><strong>Policy ID:</strong> MED-2024-123456</p>
            <p><strong>Coverage:</strong> Comprehensive Plan</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // 🔐 Security & Audit Tab
  const AuditTab = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Access Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            {(patientProfile?.accessLogs && patientProfile.accessLogs.length > 0) ? (
              patientProfile.accessLogs.map((a, i) => (
                <div key={i} className="p-3 bg-card border rounded-lg">
                  <p className="font-medium">{a.time}</p>
                  <p className="text-xs text-muted-foreground">{a.activity}</p>
                </div>
              ))
            ) : (
              <div className="p-3 bg-card border rounded-lg"><p className="text-sm">No access logs</p></div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Record Update History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            {(patientProfile?.updateHistory && patientProfile.updateHistory.length > 0) ? (
              patientProfile.updateHistory.map((u, i) => (
                <div key={i} className="p-3 bg-card border rounded-lg">
                  <p className="font-medium">{u.time}</p>
                  <p className="text-xs text-muted-foreground">{u.activity} {u.by ? `— ${u.by}` : ''}</p>
                </div>
              ))
            ) : (
              <div className="p-3 bg-card border rounded-lg"><p className="text-sm">No update history</p></div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );



  return (
    <RealTimeProvider>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Patient Dashboard</h1>
          <p className="text-muted-foreground mt-1">Complete medical health information management</p>
        </div>

        {/* Main Tabs Card */}
        <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="pt-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              {/* Search & Filter Controls */}
              <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                {/* Search Bar */}
                <div className="relative w-full sm:flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <input
                    type="text"
                    placeholder="Search tabs by name..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-3 py-2 text-sm border border-border rounded-md bg-background text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  />
                </div>

                {/* Filter Dropdown - Quick Navigation */}
                <div className="flex gap-2 w-full sm:w-auto">
                  {/* Filter Dropdown - All 11 Tabs Always Available */}
                  <div className="relative">
                    <button
                      onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                      className="flex items-center gap-2 px-3 py-2 text-sm border border-border rounded-md bg-background hover:bg-accent transition-colors"
                    >
                      <Filter className="h-4 w-4" />
                      <span className="text-xs font-medium">Navigate</span>
                    </button>

                    {/* Filter Dropdown Menu - Quick Access to All Tabs */}
                    {showFilterDropdown && (
                      <div
                        onClick={handleFilterClick}
                        className="absolute top-full left-0 mt-1 w-56 bg-card border border-border rounded-md shadow-lg z-50 max-h-64 overflow-y-auto"
                      >
                        <div className="p-2 space-y-1">
                          {/* All 11 Tabs for Quick Navigation */}
                          {tabs.map(tab => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                              <button
                                key={tab.id}
                                onClick={() => handleTabNavigation(tab.id)}
                                className={`w-full flex items-center gap-2 p-2 rounded text-sm transition-colors ${isActive
                                    ? 'bg-primary/20 text-primary font-medium'
                                    : 'text-foreground hover:bg-accent'
                                  }`}
                              >
                                <Icon className="h-4 w-4 flex-shrink-0" />
                                <span className="flex-1 text-left">{tab.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Reset Search Button */}
                  {searchQuery && (
                    <button
                      onClick={handleResetSearch}
                      title="Clear search"
                      className="flex items-center gap-1 px-3 py-2 text-sm border border-border rounded-md bg-background hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Search Results Highlight - Clickable to Navigate */}
              {searchQuery && (
                <div className="mb-4 p-3 rounded-md bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                  {searchMatches.length > 0 ? (
                    <div className="space-y-2">
                      <div className="text-sm text-foreground">
                        Found <strong>{searchMatches.length}</strong> tab{searchMatches.length !== 1 ? 's' : ''}:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {searchMatches.map(tab => {
                          const Icon = tab.icon;
                          return (
                            <button
                              key={tab.id}
                              onClick={() => handleTabNavigation(tab.id)}
                              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/20 hover:bg-primary/30 text-primary hover:text-primary font-medium text-sm transition-colors cursor-pointer"
                            >
                              <Icon className="h-3 w-3" />
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <AlertCircle className="h-4 w-4" />
                      <span>No tabs match "{searchQuery}"</span>
                    </div>
                  )}
                </div>
              )}

              {/* Tab Navigation - All 11 Tabs Always Visible */}
              <TabsList className="w-full justify-start overflow-x-auto overflow-y-hidden flex flex-nowrap scrollbar-hide pb-2 mb-6 h-auto p-2">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="text-xs flex flex-col items-center justify-center min-w-[72px] gap-1 py-2"
                    >
                      <Icon className="h-4 w-4" />
                      <span className="hidden sm:inline text-xs">{tab.label.split(' ')[0]}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {/* Tab Contents */}
              <TabsContent value="overview" className="mt-6">
                <OverviewTab />
                {/* Booking widget: quick find slots */}
                <div className="mt-6">
                  <div className="bg-card rounded-xl border border-border p-6">
                    <h3 className="font-display font-semibold text-lg mb-4">Find Available Slots</h3>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="md:col-span-1">
                        <p className="text-sm text-muted-foreground mb-2">Select Doctor</p>
                        <DoctorSelector />
                      </div>
                      <div className="md:col-span-2">
                        <CalendarViewWrapper />
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>
              <TabsContent value="identification">
                <PatientIdentificationTab />
              </TabsContent>
              <TabsContent value="medical-history">
                <MedicalHistoryTab />
              </TabsContent>
              <TabsContent value="clinical">
                <ClinicalInformationTab />
              </TabsContent>
              <TabsContent value="lab">
                <LabDiagnosticsTab />
              </TabsContent>
              <TabsContent value="prescriptions">
                <PrescriptionsTab />
              </TabsContent>
              <TabsContent value="hospitalization">
                <HospitalizationTab />
              </TabsContent>
              <TabsContent value="immunization">
                <ImmunizationTab />
              </TabsContent>
              <TabsContent value="lifestyle">
                <LifestyleTab />
              </TabsContent>
              <TabsContent value="consent">
                <ConsentTab />
              </TabsContent>
              <TabsContent value="audit">
                <AuditTab />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </RealTimeProvider>
  );
};

export default PatientDashboard;