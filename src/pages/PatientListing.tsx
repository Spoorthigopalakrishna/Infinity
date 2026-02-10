import React, { useMemo, useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { getPatients, deletePatient } from '@/services/patientService';
import { updatePatientMock } from '@/services/patientMockService';
import type { Patient } from '@/types';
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

const PatientListing: React.FC = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [q, setQ] = useState('');

  // For confirmation modal
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [target, setTarget] = useState<Patient | null>(null);
  // track currently deleting patient id to show per-row loading state
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const {
    data: patients = [],
    isLoading,
    isError,
    refetch,
  } = useQuery<Patient[], Error>({
    queryKey: ['patients'],
    queryFn: getPatients,
    staleTime: 1000 * 60 * 2,
  });

  const deleteMutation = useMutation<void, Error, string>({
    mutationFn: (id: string) => deletePatient(id),
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: ['patients'] });
      setDeletingId(id);
      const previous = qc.getQueryData<Patient[]>(['patients']);
      qc.setQueryData<Patient[]>(['patients'], (old) => (old ? old.filter((p) => p.id !== id) : []));
      return { previous };
    },

    onError: (_err, _id, context: any) => {
      qc.setQueryData(['patients'], context?.previous ?? []);
      toast.error('Delete failed');
    },

    onSettled: () => {
      setDeletingId(null);
      qc.invalidateQueries({ queryKey: ['patients'] });
    },
    onSuccess: () => {
      toast.success('Patient deleted');
    },
  });

  // update mutation uses in-memory mock so edits work without a backend
  const updateMutation = useMutation<Patient, Error, { id: string; payload: Partial<Patient> }>({
    mutationFn: ({ id, payload }) => updatePatientMock(id, payload),
    onMutate: async ({ id, payload }) => {
      await qc.cancelQueries({ queryKey: ['patients'] });
      const previous = qc.getQueryData<Patient[]>(['patients']);
      qc.setQueryData<Patient[]>(['patients'], (old) => (old ? old.map((p) => (p.id === id ? { ...p, ...(payload as any) } : p)) : []));
      return { previous };
    },
    onError: (_err, _vars, context: any) => {
      qc.setQueryData(['patients'], context?.previous ?? []);
      toast.error('Update failed');
    },

    onSettled: () => qc.invalidateQueries({ queryKey: ['patients'] }),
    onSuccess: () => toast.success('Patient updated'),
  });

  const onEdit = (p: Patient) => {
    const firstName = window.prompt('First name', p.firstName);
    if (firstName === null) return;
    const lastName = window.prompt('Last name', p.lastName);
    if (lastName === null) return;
    updateMutation.mutate({ id: p.id, payload: { firstName, lastName } });
  };

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return patients;
    return patients.filter(
      (p) =>
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(term) ||
        (p.id && p.id.toLowerCase().includes(term))
    );
  }, [patients, q]);

  React.useEffect(() => {
    // TEMP LOG - remove after debugging
    console.log('PatientListing debug - patients length:', patients.length, 'filtered length:', filtered.length, 'isLoading:', isLoading, 'isError:', isError, 'q:', q);
  }, [patients, filtered, isLoading, isError, q]);

  const confirmDelete = (p: Patient) => {
    setTarget(p);
    setConfirmOpen(true);
  };

  const onConfirmDelete = () => {
    if (!target) return;
    deleteMutation.mutate(target.id);
    setConfirmOpen(false);
    setTarget(null);
  };

  if (isLoading) return <div className="p-6">Loading patients…</div>;
  if (isError)
    return (
      <div className="p-6">
        <div className="mb-4 text-destructive">Failed to load patients</div>
        <div>
          <button className="btn" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      </div>
    );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Patients</h1>
        <button className="btn" onClick={() => navigate('/patient/form')}>
          Add Patient
        </button>
      </div>

      <div className="mb-4">
        <input
          type="search"
          placeholder="Search by name or id..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="w-full max-w-md px-3 py-2 border rounded"
        />
      </div>

      <div className="overflow-auto rounded border">
        <table className="w-full table-auto">
          <thead className="bg-muted-foreground/5">
            <tr>
              <th className="text-left px-4 py-2">ID</th>
              <th className="text-left px-4 py-2">Name</th>
              <th className="text-left px-4 py-2">DOB</th>
              <th className="text-left px-4 py-2">Phone</th>
              <th className="text-left px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-muted-foreground/2">
                <td className="px-4 py-2">{p.id}</td>
                <td className="px-4 py-2">
                  {p.firstName} {p.lastName}
                </td>
                <td className="px-4 py-2">{p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : '—'}</td>
                <td className="px-4 py-2">{p.phone || '—'}</td>
                <td className="px-4 py-2 flex gap-2">
                  <button className="btn-small" onClick={() => onEdit(p)}>
                    Edit
                  </button>
                  <button
                    className="btn-small btn-danger"
                    onClick={() => confirmDelete(p)}
                    disabled={deletingId === p.id}
                  >
                    {deletingId === p.id ? 'Deleting…' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                  No patients found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete patient</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {target ? `${target.firstName} ${target.lastName}` : 'this patient'}? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={onConfirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default PatientListing;
