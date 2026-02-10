import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listPatients, deletePatientMock } from '@/services/patientMockService';
import type { PatientsListResponse } from '@/services/patientMockService';

export function usePatients({ page = 1, limit = 100, q = '' }: { page?: number; limit?: number; q?: string } = {}) {
  return useQuery<PatientsListResponse, Error>({
    queryKey: ['patients', page, limit, q],
    queryFn: () => listPatients({ page, limit, q }),
    staleTime: 1000 * 60 * 5,
  });
}

export function useDeletePatient() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id: string) => deletePatientMock(id),
    onMutate: async (id: string) => {
      await qc.cancelQueries({ queryKey: ['patients'] });
      const previous = qc.getQueryData<PatientsListResponse>(['patients', 1, 100, '']);
      return { previous };
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ['patients'] }),
  });
}
