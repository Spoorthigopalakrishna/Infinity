import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Save } from 'lucide-react';
import { toast } from 'sonner';
import { getPatientMock, updatePatientMock } from '@/services/patientMockService';
import type { Patient } from '@/types';

type FormData = {
  firstName: string;
  lastName: string;
  gender: 'male' | 'female' | 'other';
  dateOfBirth: string;
  phone: string;
};

const PatientEditPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    gender: 'other',
    dateOfBirth: '',
    phone: '',
  });

  useEffect(() => {
    const loadPatient = async () => {
      if (!id) {
        toast.error('Patient ID not found');
        navigate('/doctor/patients');
        return;
      }

      try {
        setLoading(true);
        const data = await getPatientMock(id);
        if (!data) {
          toast.error('Patient not found');
          navigate('/doctor/patients');
          return;
        }

        setPatient(data);
        setFormData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          gender: data.gender || 'other',
          dateOfBirth: data.dateOfBirth || '',
          phone: data.phone || '',
        });
      } catch (error) {
        toast.error('Failed to load patient');
        navigate('/doctor/patients');
      } finally {
        setLoading(false);
      }
    };

    loadPatient();
  }, [id, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target as HTMLInputElement & HTMLSelectElement;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!id || !patient) {
      toast.error('Patient not found');
      return;
    }

    if (!formData.firstName.trim()) {
      toast.error('First name is required');
      return;
    }

    if (!formData.lastName.trim()) {
      toast.error('Last name is required');
      return;
    }

    try {
      setSaving(true);
      await updatePatientMock(id, formData);
      // refresh patient list cache so edited data appears in lists
      try {
        qc.invalidateQueries({ queryKey: ['patients'] });
      } catch (e) {
        // ignore
      }
      toast.success('Patient updated successfully');
      navigate('/doctor/patients');
    } catch (error) {
      toast.error('Failed to update patient');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-4">
        <div className="h-8 w-40 bg-muted-foreground/20 rounded animate-pulse" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            // eslint-disable-next-line react/no-array-index-key
            <div key={i} className="h-10 bg-muted-foreground/10 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/doctor/patients')}
          className="p-2 rounded-lg hover:bg-muted-foreground/10 transition-colors"
          title="Go back"
        >
          <ArrowLeft className="h-6 w-6 text-foreground" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">Edit Patient</h1>
          <p className="text-muted-foreground">Update patient information</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6 bg-card rounded-lg border border-border p-6">
        {/* Patient ID (Read-only) */}
        <div>
          <label className="text-sm font-semibold text-muted-foreground">Patient ID</label>
          <div className="mt-1 px-4 py-2.5 rounded-lg bg-muted-foreground/5 border border-border text-foreground font-mono">
            {patient?.id}
          </div>
        </div>

        {/* First Name */}
        <div>
          <label htmlFor="firstName" className="text-sm font-semibold text-foreground">
            First Name *
          </label>
          <input
            type="text"
            id="firstName"
            name="firstName"
            value={formData.firstName}
            onChange={handleChange}
            className="mt-1 w-full px-4 py-2.5 rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            required
          />
        </div>

        {/* Last Name */}
        <div>
          <label htmlFor="lastName" className="text-sm font-semibold text-foreground">
            Last Name *
          </label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            className="mt-1 w-full px-4 py-2.5 rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            required
          />
        </div>

        {/* Gender */}
        <div>
          <label htmlFor="gender" className="text-sm font-semibold text-foreground">
            Gender
          </label>
          <select
            id="gender"
            name="gender"
            value={formData.gender}
            onChange={handleChange}
            className="mt-1 w-full px-4 py-2.5 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          >
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Date of Birth */}
        <div>
          <label htmlFor="dateOfBirth" className="text-sm font-semibold text-foreground">
            Date of Birth
          </label>
          <input
            type="date"
            id="dateOfBirth"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            className="mt-1 w-full px-4 py-2.5 rounded-lg bg-card border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="phone" className="text-sm font-semibold text-foreground">
            Phone Number
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="mt-1 w-full px-4 py-2.5 rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 pt-6">
          <button
            type="button"
            onClick={() => navigate('/doctor/patients')}
            className="flex-1 px-4 py-2.5 rounded-lg border border-border text-foreground hover:bg-muted-foreground/5 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <>
                <div className="h-4 w-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientEditPage;
