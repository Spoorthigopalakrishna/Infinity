import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface TabConfig {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
}

const tabs: TabConfig[] = [
  { id: 'identification', label: 'Patient ID', icon: User, color: 'bg-blue-500/10' },
  { id: 'medical-history', label: 'Medical History', icon: Heart, color: 'bg-red-500/10' },
  { id: 'clinical', label: 'Clinical Info', icon: Stethoscope, color: 'bg-green-500/10' },
  { id: 'lab', label: 'Lab & Diagnostics', icon: Microscope, color: 'bg-purple-500/10' },
  { id: 'prescriptions', label: 'Prescriptions', icon: Pill, color: 'bg-orange-500/10' },
  { id: 'hospitalization', label: 'Hospitalization', icon: Hospital, color: 'bg-pink-500/10' },
  { id: 'immunization', label: 'Immunization', icon: Syringe, color: 'bg-cyan-500/10' },
  { id: 'lifestyle', label: 'Lifestyle', icon: Cigarette, color: 'bg-yellow-500/10' },
  { id: 'consent', label: 'Legal Docs', icon: FileCheck, color: 'bg-indigo-500/10' },
  { id: 'audit', label: 'Security & Audit', icon: Lock, color: 'bg-slate-500/10' },
];

const PatientMedicalRecordsPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('identification');

  if (!user) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">No user data available</p>
      </div>
    );
  }

  // 1️⃣ Patient Identification Details
  const PatientIdentificationTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Patient ID</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">{user.id}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Full Name</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">{user.firstName} {user.lastName}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Date of Birth</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">{user.dateOfBirth || 'Not provided'}</p>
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
            <p className="text-lg capitalize">{user.gender || 'Not provided'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm"><strong>Email:</strong> {user.email}</p>
              <p className="text-sm"><strong>Phone:</strong> {user.phone || 'Not provided'}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Address</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{user.address || 'Not provided'}</p>
            <p className="text-sm">{user.city && `${user.city}, ${user.state} ${user.postalCode}`}</p>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Emergency Contact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <p className="text-sm"><strong>Name:</strong> {user.emergencyContactName || 'Not provided'}</p>
              <p className="text-sm"><strong>Phone:</strong> {user.emergencyContactPhone || 'Not provided'}</p>
              <p className="text-sm"><strong>Relationship:</strong> {user.emergencyContactRelation || 'Not provided'}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 2️⃣ Medical History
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

  // 3️⃣ Clinical Information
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

  // 4️⃣ Lab & Diagnostic Reports
  const LabDiagnosticsTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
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
              <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Lipid Profile</p>
                  <p className="text-xs text-muted-foreground">Jan 10, 2024</p>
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
            <CardTitle className="text-base">Urine Test Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Urinalysis</p>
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
            <CardTitle className="text-base">Diabetes Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">FBS, PPBS, HbA1c</p>
            <div className="space-y-2">
              <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Fasting Blood Sugar (FBS)</p>
                  <p className="text-xs text-muted-foreground">110 mg/dL - Jan 15, 2024</p>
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

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Pathology Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">No reports available</p>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Upload
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 5️⃣ Prescriptions & Medications
  const PrescriptionsTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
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
                <p className="text-xs text-muted-foreground"><strong>Prescribed by:</strong> Dr. Sarah Johnson</p>
              </div>
              <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded">
                <p className="font-medium text-sm">Paracetamol 500mg</p>
                <p className="text-xs text-muted-foreground"><strong>Dosage:</strong> 1-2 tablets, as needed for fever</p>
                <p className="text-xs text-muted-foreground"><strong>Duration:</strong> As required</p>
                <p className="text-xs text-muted-foreground"><strong>Prescribed by:</strong> Dr. Sarah Johnson</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Add Prescription
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Refill History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="p-3 bg-card border rounded-lg">
                <p className="font-medium text-sm">Aspirin 100mg - Refilled</p>
                <p className="text-xs text-muted-foreground">Jan 10, 2024 - 30 tablets</p>
              </div>
              <div className="p-3 bg-card border rounded-lg">
                <p className="font-medium text-sm">Vitamin D3 1000IU - Refilled</p>
                <p className="text-xs text-muted-foreground">Dec 20, 2023 - 90 tablets</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Request Refill
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 6️⃣ Hospitalization Details
  const HospitalizationTab = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Hospitalization Records</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-4 bg-card border rounded-lg">
              <p className="font-medium text-sm mb-2">Admission & Discharge</p>
              <div className="space-y-1 text-sm">
                <p><strong>Admission Date:</strong> Aug 5, 2022</p>
                <p><strong>Discharge Date:</strong> Aug 10, 2022</p>
                <p><strong>Duration:</strong> 5 days</p>
              </div>
            </div>
            <div className="p-4 bg-card border rounded-lg">
              <p className="font-medium text-sm mb-2">Ward / Room Details</p>
              <div className="space-y-1 text-sm">
                <p><strong>Hospital:</strong> City General Hospital</p>
                <p><strong>Ward:</strong> General Medicine - Ward A</p>
                <p><strong>Room:</strong> 302 (3-bed ward)</p>
              </div>
            </div>
            <div className="p-4 bg-card border rounded-lg">
              <p className="font-medium text-sm mb-2">Procedures Performed</p>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Abdominal Ultrasound</li>
                <li>CT Scan (Abdomen)</li>
              </ul>
            </div>
            <div className="p-4 bg-card border rounded-lg">
              <p className="font-medium text-sm mb-2">Discharge Summary</p>
              <p className="text-xs text-muted-foreground italic">
                "Patient discharged in stable condition. Follow-up appointment in 2 weeks. Take prescribed medications as directed."
              </p>
              <Button variant="ghost" size="sm" className="mt-2 gap-1">
                <Download className="h-4 w-4" /> Download Summary
              </Button>
            </div>
          </div>
          <Button variant="outline" size="sm" className="mt-3 gap-2">
            <Plus className="h-4 w-4" /> Add Record
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  // 7️⃣ Immunization Records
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
              <p className="text-xs text-muted-foreground"><strong>Dose 1:</strong> Mar 10, 2021 | Batch: ABC123</p>
              <p className="text-xs text-muted-foreground"><strong>Dose 2:</strong> Mar 31, 2021 | Batch: ABC124</p>
              <p className="text-xs text-muted-foreground"><strong>Booster:</strong> Oct 15, 2023 | Batch: DEF789</p>
            </div>
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded">
              <p className="font-medium text-sm">Influenza Vaccine</p>
              <p className="text-xs text-muted-foreground"><strong>Date:</strong> Oct 2023 | Batch: FLU2023</p>
            </div>
            <div className="p-3 bg-green-500/10 border border-green-500/30 rounded">
              <p className="font-medium text-sm">Tetanus Vaccine</p>
              <p className="text-xs text-muted-foreground"><strong>Date:</strong> May 2021 | Batch: TET2021</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="mt-3 gap-2">
            <Plus className="h-4 w-4" /> Add Vaccination
          </Button>
        </CardContent>
      </Card>
    </div>
  );

  // 8️⃣ Lifestyle & Social History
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
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Update
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Diet & Exercise</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <p><strong>Diet:</strong> Balanced diet, vegetarian</p>
              <p><strong>Exercise:</strong> 30 mins daily walk, 3x/week gym</p>
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Update
            </Button>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Occupational Health Risks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 text-sm">
              <p><strong>Occupation:</strong> Software Engineer</p>
              <p><strong>Risks:</strong> Prolonged screen time, sedentary work</p>
              <p><strong>Precautions:</strong> Regular breaks, ergonomic setup</p>
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Update
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 9️⃣ Consent & Legal Documents
  const ConsentTab = () => (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4">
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
              <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Privacy & Data Consent</p>
                  <p className="text-xs text-muted-foreground">Signed: Jan 10, 2024</p>
                </div>
                <Button variant="ghost" size="sm" className="gap-1">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </div>
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Upload Form
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Medical Certificates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="p-3 bg-card border rounded-lg flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">Fitness Certificate</p>
                  <p className="text-xs text-muted-foreground">Issued: Jan 15, 2024</p>
                </div>
                <Button variant="ghost" size="sm" className="gap-1">
                  <Download className="h-4 w-4" /> Download
                </Button>
              </div>
            </div>
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Upload Certificate
            </Button>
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
            <Button variant="outline" size="sm" className="mt-3 gap-2">
              <Plus className="h-4 w-4" /> Update
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  // 🔐 10️⃣ Security & Audit Information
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
              <p className="text-xs text-muted-foreground">Accessed medical records from IP: 192.168.1.1</p>
            </div>
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Today - 10:15 AM</p>
              <p className="text-xs text-muted-foreground">Updated profile information</p>
            </div>
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Yesterday - 3:45 PM</p>
              <p className="text-xs text-muted-foreground">Downloaded discharge summary</p>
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
              <p className="text-xs text-muted-foreground">Vital signs updated | Updated by: System Auto</p>
            </div>
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Jan 15, 2024 - 1:15 PM</p>
              <p className="text-xs text-muted-foreground">Diagnosis added | Updated by: Dr. Sarah Johnson</p>
            </div>
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Jan 10, 2024 - 11:00 AM</p>
              <p className="text-xs text-muted-foreground">Profile information updated | Updated by: Patient Self</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Doctor / Staff Access</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Dr. Sarah Johnson (ID: DOC-001)</p>
              <p className="text-xs text-muted-foreground">Last accessed: Jan 15, 2024 - 1:15 PM</p>
            </div>
            <div className="p-3 bg-card border rounded-lg">
              <p className="font-medium">Nurse Emma Wilson (ID: NUR-045)</p>
              <p className="text-xs text-muted-foreground">Last accessed: Jan 14, 2024 - 9:30 AM</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Medical Records</h1>
        <p className="text-muted-foreground mt-1">Complete medical history and health information</p>
      </div>

      {/* Tabs */}
      <Card className="border-border/50 bg-card/50 backdrop-blur-sm">
          <CardContent className="pt-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 lg:grid-cols-10 gap-1 mb-6">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  return (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="text-xs md:text-sm flex flex-col items-center gap-1"
                    >
                      <Icon className="h-4 w-4" />
                      <span className="hidden sm:inline">{tab.label.split(' ')[0]}</span>
                    </TabsTrigger>
                  );
                })}
              </TabsList>

              {/* Tab Contents */}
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

  export default PatientMedicalRecordsPage;
