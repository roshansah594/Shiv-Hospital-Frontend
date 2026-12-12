import { apiClient } from './client';

export interface PrescriptionItem {
  id?: number;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface Prescription {
  id: number;
  prescriptionNumber: string;
  patientId: number;
  patientName: string;
  patientUid: string;
  doctorId: number;
  doctorName: string;
  diagnosis?: string;
  status: 'PENDING' | 'DISPENSED' | 'CANCELLED';
  prescribedAt: string;
  items: PrescriptionItem[];
}

export const prescriptionsApi = {
  async list(params?: { patientId?: number; status?: string }): Promise<Prescription[]> {
    const res = await apiClient<Prescription[] | { prescriptions: Prescription[] }>('/prescriptions', { params: params as any });
    if (Array.isArray(res)) return res;
    if (res && 'prescriptions' in res) return res.prescriptions;
    return [];
  },

  async getById(id: number): Promise<Prescription> {
    return apiClient<Prescription>(`/prescriptions/${id}`);
  },

  async create(data: Partial<Prescription>): Promise<Prescription> {
    return apiClient<Prescription>('/prescriptions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async dispense(id: number): Promise<Prescription> {
    return apiClient<Prescription>(`/prescriptions/${id}/dispense`, {
      method: 'POST',
    });
  },
};
