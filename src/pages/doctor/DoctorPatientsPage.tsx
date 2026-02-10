import React, { useMemo, useState } from 'react';
import { Users, Search, Eye, Trash2, Plus, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { usePatients, useDeletePatient } from '@/hooks/usePatients';
import type { Patient } from '@/types';
import type { PatientsListResponse } from '@/services/patientMockService';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';

const DoctorPatientsPage: React.FC = () => {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [target, setTarget] = useState<Patient | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // use the mock hook (React Query)
  const { data: listResponse, isLoading, isError, refetch } = usePatients({ page: 1, limit: 100, q });
  const patients = (listResponse as PatientsListResponse | undefined)?.data ?? [];

  const deleteMutation = useDeletePatient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = (q || '').trim().toLowerCase();
    if (!term) return patients;
    return patients.filter((p) => `${p.firstName} ${p.lastName}`.toLowerCase().includes(term) || (p.id && p.id.toLowerCase().includes(term)));
  }, [patients, q]);

  const confirmDelete = (p: Patient) => {
    setTarget(p);
    setConfirmOpen(true);
  };

  const onConfirmDelete = () => {
    if (!target) return;
    setDeletingId(target.id);
    deleteMutation.mutate(target.id, {
      onSuccess: () => {
        toast.success('Patient deleted successfully');
      },
      onError: () => {
        toast.error('Failed to delete patient');
      },
      onSettled: () => {
        setDeletingId(null);
      },
    });

    setConfirmOpen(false);
    setTarget(null);
  };

  const handleViewDetails = (patient: Patient) => {
    setSelectedPatient(patient);
    setDetailsOpen(true);
  };

  if (isLoading) {
    return (
      <div className="space-y-6 p-6">
        <div className="animate-pulse">
          <div className="h-8 w-40 bg-muted-foreground/20 rounded mb-2"></div>
          <div className="h-4 w-60 bg-muted-foreground/10 rounded"></div>
        </div>
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-muted-foreground/10 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
          <div className="mb-4 font-semibold text-destructive">Failed to load patients</div>
          <button 
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in p-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Users className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold text-foreground">My Patients</h1>
        </div>
        <p className="text-muted-foreground">Manage and view your patient list. Total: {patients.length} patients</p>
      </div>

      {/* Search and Add Button */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
          />
        </div>
        <button 
          onClick={() => navigate('/patient/form')}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium whitespace-nowrap"
        >
          <Plus className="h-5 w-5" />
          Add Patient
        </button>
      </div>

      {/* Patients Table */}
      <div className="rounded-lg border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted-foreground/5 border-b border-border">
                <th className="text-left px-4 py-3 font-semibold text-foreground">ID</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground">Name</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground">Gender</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground">Date of Birth</th>
                <th className="text-left px-4 py-3 font-semibold text-foreground">Phone</th>
                <th className="text-center px-4 py-3 font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.length > 0 ? (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-muted-foreground/2 transition-colors">
                    <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{p.id}</td>
                    <td className="px-4 py-3 font-medium text-foreground">{p.firstName} {p.lastName}</td>
                    <td className="px-4 py-3 text-sm capitalize text-muted-foreground">{p.gender || '—'}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{p.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleViewDetails(p)}
                          title="View details"
                          className="p-2 rounded-md bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-colors"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => navigate(`/doctor/patients/${p.id}/edit`)}
                          title="Edit patient"
                          className="p-2 rounded-md bg-green-500/10 text-green-600 hover:bg-green-500/20 transition-colors"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => confirmDelete(p)}
                          disabled={deletingId === p.id}
                          title="Delete patient"
                          className="p-2 rounded-md bg-red-500/10 text-red-600 hover:bg-red-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deletingId === p.id ? (
                            <div className="h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-12 w-12 text-muted-foreground/30" />
                      <p className="text-muted-foreground">
                        {q ? 'No patients match your search' : 'No patients found'}
                      </p>
                      {q && (
                        <button 
                          onClick={() => setQ('')}
                          className="text-sm text-primary hover:underline"
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Patient Details Modal */}
      <AlertDialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <AlertDialogContent className="max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Patient Details</AlertDialogTitle>
          </AlertDialogHeader>
          {selectedPatient && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">First Name</p>
                  <p className="text-foreground">{selectedPatient.firstName}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Last Name</p>
                  <p className="text-foreground">{selectedPatient.lastName}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">ID</p>
                  <p className="text-foreground font-mono">{selectedPatient.id}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground">Gender</p>
                  <p className="text-foreground capitalize">{selectedPatient.gender}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-semibold text-muted-foreground">Date of Birth</p>
                  <p className="text-foreground">
                    {selectedPatient.dateOfBirth ? new Date(selectedPatient.dateOfBirth).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A'}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm font-semibold text-muted-foreground">Phone</p>
                  <p className="text-foreground">{selectedPatient.phone || 'N/A'}</p>
                </div>
              </div>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Close</AlertDialogCancel>
            {selectedPatient && (
                  <button 
                onClick={() => {
                  setDetailsOpen(false);
                  navigate(`/doctor/patients/${selectedPatient.id}/edit`);
                }}
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                Edit Patient
              </button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Patient</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <span className="font-semibold">{target ? `${target.firstName} ${target.lastName}` : 'this patient'}</span>? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={onConfirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DoctorPatientsPage;
