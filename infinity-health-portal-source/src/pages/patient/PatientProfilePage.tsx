import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import PatientDetailsForm from '@/components/forms/PatientDetailsForm';
import FileUpload from '@/components/forms/FileUpload';
import userService from '@/services/userService';
import type { Patient } from '@/types';
import { toast } from 'sonner';
import { Edit2, Eye, X, Check } from 'lucide-react';

const PatientProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [profileExists, setProfileExists] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.id) return;
      try {
        const data = await userService.getPatientProfile(user.id);
        setPatient(data);
        // Check if profile has been updated (has meaningful data)
        if (data && (data.firstName || data.lastName || data.dateOfBirth)) {
          setProfileExists(true);
          setIsEditMode(false);
        } else {
          setProfileExists(false);
          setIsEditMode(true);
        }
      } catch (error) {
        console.error('Failed to fetch profile:', error);
        setProfileExists(false);
        setIsEditMode(true);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [user?.id]);

  const handleSubmit = async (data: Record<string, unknown>) => {
    if (!user?.id) return;
    setIsSaving(true);
    try {
      // Transform form data to Patient format
      const patientData: Partial<Patient> = {
        firstName: data.firstName as string,
        lastName: data.lastName as string,
        dateOfBirth: data.dateOfBirth as string,
        gender: data.gender as 'male' | 'female' | 'other',
        bloodType: data.bloodType as string,
        allergies: (data.allergies as string)?.split(',').map(a => a.trim()).filter(Boolean) || [],
        emergencyContact: {
          name: data.emergencyContactName as string,
          phone: data.emergencyContactPhone as string,
          relationship: data.emergencyContactRelationship as string,
        },
      };
      const updated = await userService.updatePatientProfile(user.id, patientData);
      setPatient(updated);
      setProfileExists(true);
      setIsEditMode(false);
      toast.success('Profile updated successfully');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // Empty profile state - show empty form
  if (!profileExists && isEditMode) {
    return (
      <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">My Profile</h1>
          <p className="text-muted-foreground">Complete your personal and medical information</p>
        </div>

        <div className="bg-card rounded-xl border border-dashed border-primary/50 p-8 text-center">
          <div className="mb-4">
            <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Edit2 className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">No Profile Information Yet</h3>
            <p className="text-muted-foreground">
              Fill in your profile details below to get started. This information will help us provide better healthcare services.
            </p>
          </div>
        </div>

        <PatientDetailsForm
          defaultValues={{
            firstName: '',
            lastName: '',
            dateOfBirth: '',
            gender: '',
            phone: '',
            bloodType: '',
            allergies: '',
            emergencyContactName: '',
            emergencyContactPhone: '',
            emergencyContactRelationship: '',
          }}
          onSubmit={handleSubmit}
          isLoading={isSaving}
        />

        <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
          <h2 className="font-display font-semibold text-lg text-foreground mb-4">
            Upload Medical Documents
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Upload any relevant medical documents, test results, or prescriptions
          </p>
          <FileUpload onFilesChange={() => {}} />
        </div>
      </div>
    );
  }

  // Profile exists - show view and edit modes
  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">My Profile</h1>
          <p className="text-muted-foreground">Manage your personal and medical information</p>
        </div>
        {!isEditMode && (
          <button
            onClick={() => setIsEditMode(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors font-medium"
          >
            <Edit2 className="h-4 w-4" />
            Edit Profile
          </button>
        )}
      </div>

      {/* Profile View Mode */}
      {!isEditMode && patient && (
        <>
          {/* Current Profile Details */}
          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-primary/10">
                <Eye className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-display font-semibold text-lg text-foreground">
                Current Information
              </h3>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium text-muted-foreground">First Name</label>
                <p className="text-foreground font-medium mt-1">{patient.firstName || '—'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Last Name</label>
                <p className="text-foreground font-medium mt-1">{patient.lastName || '—'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Date of Birth</label>
                <p className="text-foreground font-medium mt-1">
                  {patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : '—'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Gender</label>
                <p className="text-foreground font-medium mt-1 capitalize">{patient.gender || '—'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Blood Type</label>
                <p className="text-foreground font-medium mt-1">{patient.bloodType || '—'}</p>
              </div>
            </div>
          </div>

          {/* Medical Information */}
          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <h3 className="font-display font-semibold text-lg text-foreground mb-4">
              Medical Information
            </h3>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Known Allergies</label>
              <p className="text-foreground font-medium mt-2">
                {patient.allergies && patient.allergies.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {patient.allergies.map((allergy, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-full bg-warning/10 text-warning border border-warning/20 text-sm"
                      >
                        {allergy}
                      </span>
                    ))}
                  </div>
                ) : (
                  '—'
                )}
              </p>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <h3 className="font-display font-semibold text-lg text-foreground mb-4">
              Emergency Contact
            </h3>
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Contact Name</label>
                <p className="text-foreground font-medium mt-1">
                  {patient.emergencyContact?.name || '—'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Contact Phone</label>
                <p className="text-foreground font-medium mt-1">
                  {patient.emergencyContact?.phone || '—'}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Relationship</label>
                <p className="text-foreground font-medium mt-1">
                  {patient.emergencyContact?.relationship || '—'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <h2 className="font-display font-semibold text-lg text-foreground mb-4">
              Upload Medical Documents
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Upload any relevant medical documents, test results, or prescriptions
            </p>
            <FileUpload onFilesChange={() => {}} />
          </div>
        </>
      )}

      {/* Profile Edit Mode */}
      {isEditMode && (
        <>
          <div className="flex items-center justify-end gap-2 mb-4">
            <button
              onClick={() => setIsEditMode(false)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-foreground hover:bg-muted transition-colors font-medium"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          </div>

          <PatientDetailsForm
            defaultValues={patient ? {
              firstName: patient.firstName,
              lastName: patient.lastName,
              dateOfBirth: patient.dateOfBirth,
              gender: patient.gender,
              phone: '',
              bloodType: patient.bloodType,
              allergies: patient.allergies?.join(', '),
              emergencyContactName: patient.emergencyContact?.name || '',
              emergencyContactPhone: patient.emergencyContact?.phone || '',
              emergencyContactRelationship: patient.emergencyContact?.relationship || '',
            } : undefined}
            onSubmit={handleSubmit}
            isLoading={isSaving}
          />

          <div className="bg-card rounded-xl border border-border p-6 shadow-sm">
            <h2 className="font-display font-semibold text-lg text-foreground mb-4">
              Upload Medical Documents
            </h2>
            <p className="text-sm text-muted-foreground mb-6">
              Upload any relevant medical documents, test results, or prescriptions
            </p>
            <FileUpload onFilesChange={() => {}} />
          </div>
        </>
      )}
    </div>
  );
};

export default PatientProfilePage;
