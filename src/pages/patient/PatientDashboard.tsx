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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import StatCard from '@/components/dashboard/StatCard';
import AppointmentCard from '@/components/dashboard/AppointmentCard';
import userService from '@/services/userService';
import appointmentService from '@/services/appointmentService';
import type { DashboardStats, Appointment } from '@/types';

interface TabConfig {
  id: string;
  label: string;
  icon: React.ElementType;
}

const tabs: TabConfig[] = [
  { id: 'overview', label: 'Overview', icon: Calendar },
  { id: 'identification', label: 'Patient ID', icon: User },
  { id: 'medical-history', label: 'Medical History', icon: Heart },
  { id: 'clinical', label: 'Clinical Info', icon: Stethoscope },
  { id: 'lab', label: 'Lab & Diagnostics', icon: Microscope },
  { id: 'prescriptions', label: 'Prescriptions', icon: Pill },
  { id: 'hospitalization', label: 'Hospitalization', icon: Hospital },
  { id: 'immunization', label: 'Immunization', icon: Syringe },
  { id: 'lifestyle', label: 'Lifestyle', icon: Cigarette },
  { id: 'consent', label: 'Legal Docs', icon: FileCheck },
  { id: 'audit', label: 'Security', icon: Lock },
];

const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, appointmentsData] = await Promise.all([
          userService.getPatientStats(),
          appointmentService.getAppointments({ status: 'scheduled' }),
        ]);
        setStats(statsData);
        setAppointments(Array.isArray(appointmentsData) ? appointmentsData : []);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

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
            <p className="text-2xl font-bold text-primary">{user?.id}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Full Name</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">{user?.firstName} {user?.lastName}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Date of Birth</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">{user?.dateOfBirth || 'Not provided'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Age</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">25 years</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Gender</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg capitalize">{user?.gender || 'Not provided'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm"><strong>Email:</strong> {user?.email}</p>
              <p className="text-sm"><strong>Phone:</strong> {user?.phone || 'Not provided'}</p>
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
              <p className="text-sm"><strong>Name:</strong> {user?.emergencyContactName || 'Not provided'}</p>
              <p className="text-sm"><strong>Phone:</strong> {user?.emergencyContactPhone || 'Not provided'}</p>
              <p className="text-sm"><strong>Relationship:</strong> {user?.emergencyContactRelation || 'Not provided'}</p>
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
              <li>Influenza (2021)</li>
              <li>Common Cold (2022)</li>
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
              <li>None reported</li>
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
              <li>Appendectomy (2015)</li>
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
              <li>Father: Hypertension</li>
              <li>Mother: Diabetes</li>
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
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Penicillin - Rash</li>
              <li>Peanuts - Anaphylaxis</li>
            </ul>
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
              <div className="p-3 bg-card border rounded-lg">
                <p className="font-medium text-sm">Aspirin 100mg</p>
                <p className="text-xs text-muted-foreground">Once daily - ongoing</p>
              </div>
              <div className="p-3 bg-card border rounded-lg">
                <p className="font-medium text-sm">Amoxicillin 500mg</p>
                <p className="text-xs text-muted-foreground">3 times daily for 7 days - Completed 2023</p>
              </div>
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
            <p className="text-sm text-muted-foreground italic">
              "Patient presents with mild fever and cough. Vital signs stable. Prescribed antibiotics for upper respiratory infection."
            </p>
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
              <div className="p-2 bg-amber-500/10 rounded">
                <p className="font-medium text-sm">Upper Respiratory Infection</p>
                <p className="text-xs text-muted-foreground">Confirmed Jan 2024</p>
              </div>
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
              <li>Fever (100.5°F)</li>
              <li>Dry cough</li>
              <li>Sore throat</li>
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
              <p><strong>BP:</strong> 120/80 mmHg</p>
              <p><strong>Pulse:</strong> 72 bpm</p>
              <p><strong>Temperature:</strong> 100.5°F</p>
              <p><strong>Weight:</strong> 70 kg</p>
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
              <div className="p-3 bg-green-500/10 border border-green-500/30 rounded">
                <p className="font-medium text-sm">Rest & Hydration</p>
                <p className="text-xs text-muted-foreground">Duration: 1 week</p>
              </div>
              <div className="p-3 bg-green-500/10 border border-green-500/30 rounded">
                <p className="font-medium text-sm">Antibiotic Course</p>
                <p className="text-xs text-muted-foreground">Amoxicillin 500mg, 3x daily for 7 days</p>
              </div>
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
            <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Complete Blood Count (CBC)</p>
                <p className="text-xs text-muted-foreground">Jan 15, 2024</p>
              </div>
              <Button variant="ghost" size="sm" className="gap-1">
                <Download className="h-4 w-4" /> Download
              </Button>
            </div>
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
            <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">Chest X-ray</p>
                <p className="text-xs text-muted-foreground">Jan 12, 2024</p>
              </div>
              <Button variant="ghost" size="sm" className="gap-1">
                <Download className="h-4 w-4" /> Download
              </Button>
            </div>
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
            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded">
              <p className="font-medium text-sm">Amoxicillin 500mg</p>
              <p className="text-xs text-muted-foreground"><strong>Dosage:</strong> 1 tablet, 3 times daily</p>
              <p className="text-xs text-muted-foreground"><strong>Duration:</strong> 7 days (Jan 15 - Jan 21, 2024)</p>
            </div>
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
            <div className="p-4 bg-card border rounded-lg">
              <p className="font-medium text-sm mb-2">Recent Hospitalization</p>
              <div className="space-y-1 text-sm">
                <p><strong>Admission Date:</strong> Aug 5, 2022</p>
                <p><strong>Discharge Date:</strong> Aug 10, 2022</p>
                <p><strong>Hospital:</strong> City General Hospital</p>
              </div>
            </div>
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
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded">
              <p className="font-medium text-sm">COVID-19 Vaccine (Pfizer)</p>
              <p className="text-xs text-muted-foreground"><strong>Dose 1:</strong> Mar 10, 2021</p>
              <p className="text-xs text-muted-foreground"><strong>Booster:</strong> Oct 15, 2023</p>
            </div>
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
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Today - 2:30 PM</p>
              <p className="text-xs text-muted-foreground">Accessed medical records</p>
            </div>
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Today - 10:15 AM</p>
              <p className="text-xs text-muted-foreground">Updated profile information</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Record Update History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Jan 15, 2024 - 2:30 PM</p>
              <p className="text-xs text-muted-foreground">Vital signs updated</p>
            </div>
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Jan 10, 2024 - 11:00 AM</p>
              <p className="text-xs text-muted-foreground">Profile updated by patient</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Patient Dashboard</h1>
        <p className="text-muted-foreground mt-1">Complete medical health information management</p>
      </div>

      {/* Main Tabs Card */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
        <CardContent className="pt-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {/* Tab Navigation */}
            <TabsList className="grid w-full grid-cols-3 md:grid-cols-6 lg:grid-cols-11 gap-1 mb-6 h-auto p-2">
              {tabs.map(tab => {
                const Icon = tab.icon;
                return (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className="text-xs flex flex-col items-center gap-1 py-2"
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
  );
};

export default PatientDashboard;