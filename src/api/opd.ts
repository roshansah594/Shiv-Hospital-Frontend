import { apiClient } from './client';

export interface OpdVisit {
  id: number;
  visitNumber: string;
  patientId: number;
  patientName: string;
  patientUid: string;
  doctorId: number;
  doctorName: string;
  specialty?: string;
  visitDate: string;
  queueNumber: number;
  symptoms?: string;
  diagnosis?: string;
  status: 'WAITING' | 'IN_CONSULTATION' | 'COMPLETED' | 'CANCELLED';
  vitalSigns?: string;
}

export const opdApi = {
  async list(params?: { date?: string; status?: string; doctorId?: number }): Promise<OpdVisit[]> {
    const res = await apiClient<OpdVisit[] | { visits: OpdVisit[] }>('/opd', { params: params as any });
    if (Array.isArray(res)) return res;
    if (res && 'visits' in res) return res.visits;
    return [];
  },

  async getById(id: number): Promise<OpdVisit> {
    return apiClient<OpdVisit>(`/opd/${id}`);
  },

  async create(data: Partial<OpdVisit>): Promise<OpdVisit> {
    return apiClient<OpdVisit>('/opd', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: number, data: Partial<OpdVisit>): Promise<OpdVisit> {
    return apiClient<OpdVisit>(`/opd/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};
