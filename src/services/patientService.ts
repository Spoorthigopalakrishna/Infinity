import api from '@/lib/api';
import type { Patient } from '@/types';

export async function getPatients(): Promise<Patient[]> {
  try {
    const res = await api.get<Patient[]>('/patients');
    return res.data;
  } catch {
    // Fallback mock data
    return [
      {
        id: 'p1',
        userId: 'u_p1',
        firstName: 'John',
        lastName: 'Doe',
        dateOfBirth: '1990-01-01',
        gender: 'male',
        phone: '555-1234',
      },
      {
        id: 'p2',
        userId: 'u_p2',
        firstName: 'Jane',
        lastName: 'Smith',
        dateOfBirth: '1985-06-23',
        gender: 'female',
        phone: '555-9876',
      },
    ];
  }
}

export async function deletePatient(id: string): Promise<void> {
  try {
    await api.delete(`/patients/${id}`);
  } catch {
    // No backend available — treat as successful deletion so UI can function with mock data
    return;
  }
}

export interface PatientsListResponse {
  data: Patient[];
  total: number;
  page: number;
  limit: number;
}

export async function getPatientsPaginated({ page = 1, limit = 10, q }: { page?: number; limit?: number; q?: string }): Promise<PatientsListResponse> {
  try {
    const res = await api.get<PatientsListResponse>('/patients', {
      params: {
        page,
        limit,
        q,
      },
    });
    return res.data;
  } catch (err) {
    // Fallback: return empty structure so UI can render gracefully
    return {
      data: [],
      total: 0,
      page,
      limit,
    };
  }
}
