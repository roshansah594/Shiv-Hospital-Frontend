import { apiClient } from './client';

export interface MedicalRecord {
  id: number;
  recordNumber: string;
  patientId: number;
  patientName: string;
  patientUid: string;
  doctorId: number;
  doctorName: string;
  recordType: string;
  title: string;
  chiefComplaint?: string;
  historyOfPresentIllness?: string;
  examinationFindings?: string;
  treatmentPlan?: string;
  notes?: string;
  createdAt: string;
  diagnoses?: Array<{
    id: number;
    icdCode?: string;
    description: string;
    type: string;
  }>;
}

export const medicalRecordsApi = {
  async list(params?: { patientId?: number; doctorId?: number; search?: string }): Promise<MedicalRecord[]> {
    const res = await apiClient<MedicalRecord[] | { records: MedicalRecord[] }>('/medical-records', { params: params as any });
    if (Array.isArray(res)) return res;
    if (res && 'records' in res) return res.records;
    return [];
  },

  async getById(id: number): Promise<MedicalRecord> {
    return apiClient<MedicalRecord>(`/medical-records/${id}`);
  },

  async create(data: Partial<MedicalRecord>): Promise<MedicalRecord> {
    return apiClient<MedicalRecord>('/medical-records', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
