import { apiClient } from './client';

export interface Admission {
  id: number;
  admissionNumber: string;
  patientId: number;
  patientName: string;
  patientUid: string;
  bedId: number;
  bedNumber: string;
  wardName: string;
  admittingDoctorId: number;
  admittingDoctorName: string;
  admissionDate: string;
  dischargeDate?: string;
  status: 'ADMITTED' | 'DISCHARGED' | 'TRANSFERRED' | 'DECEASED';
  reasonForAdmission?: string;
  dischargeSummary?: string;
}

export const ipdApi = {
  async list(params?: { status?: string; wardId?: number }): Promise<Admission[]> {
    const res = await apiClient<Admission[] | { admissions: Admission[] }>('/ipd', { params: params as any });
    if (Array.isArray(res)) return res;
    if (res && 'admissions' in res) return res.admissions;
    return [];
  },

  async admit(data: {
    patientId: number;
    bedId: number;
    admittingDoctorId: number;
    reasonForAdmission?: string;
  }): Promise<Admission> {
    return apiClient<Admission>('/ipd/admit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async transfer(id: number, targetBedId: number): Promise<Admission> {
    return apiClient<Admission>(`/ipd/${id}/transfer`, {
      method: 'POST',
      body: JSON.stringify({ targetBedId }),
    });
  },

  async discharge(id: number, dischargeSummary?: string): Promise<Admission> {
    return apiClient<Admission>(`/ipd/${id}/discharge`, {
      method: 'POST',
      body: JSON.stringify({ dischargeSummary }),
    });
  },
};
