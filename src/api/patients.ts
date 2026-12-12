import { apiClient } from './client';

export interface Patient {
  id: number;
  patientUid: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  bloodGroup?: string;
  phone: string;
  email?: string;
  address?: string;
  emergencyContact?: string;
  insuranceInfo?: string;
  appointmentDate?: string | null;
  appointmentStatus?: string | null;
  createdAt?: string;
}

export interface PatientListResponse {
  patients: Patient[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PatientPortalAppointment {
  id: number;
  dateTime: string;
  status: string;
  visitType: string;
  doctorName: string;
  doctorSpecialty: string;
}

export interface PatientPortalData {
  patient: Pick<Patient, 'id' | 'patientUid' | 'firstName' | 'lastName' | 'email' | 'phone' | 'dateOfBirth' | 'insuranceInfo'>;
  nextAppointment: PatientPortalAppointment | null;
  appointments: PatientPortalAppointment[];
  visits: Array<{
    id: string;
    date: string;
    title: string;
    doctorName: string;
    doctorSpecialty: string;
    details: string;
  }>;
  prescriptions: Array<{
    id: number;
    date: string;
    doctorName: string;
    notes: string | null;
    items: Array<{
      id: number;
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions: string | null;
    }>;
  }>;
  labResults: Array<{
    id: number;
    testName: string;
    orderedAt: string;
    status: string;
    normalRange: string | null;
    result: {
      value: string;
      unit: string | null;
      isAbnormal: boolean;
      remarks: string | null;
      reportedAt: string;
    } | null;
  }>;
  invoices: Array<{
    id: number;
    invoiceNumber: string;
    date: string;
    status: string;
    netAmount: number;
    paidAmount: number;
    balanceAmount: number;
    items: Array<{
      id: number;
      description: string;
      amount: number;
    }>;
  }>;
}

export const patientsApi = {
  async getMyPortalData(): Promise<PatientPortalData> {
    return apiClient<PatientPortalData>('/patients/me/portal');
  },

  async list(params?: { search?: string; page?: number; limit?: number }): Promise<Patient[]> {
    const res = await apiClient<Patient[] | { patients: Patient[] }>('/patients', { params: params as any });
    if (Array.isArray(res)) return res;
    if (res && 'patients' in res) return res.patients;
    return [];
  },

  async getById(id: number): Promise<Patient> {
    return apiClient<Patient>(`/patients/${id}`);
  },

  async create(data: Partial<Patient>): Promise<Patient> {
    return apiClient<Patient>('/patients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: number, data: Partial<Patient>): Promise<Patient> {
    return apiClient<Patient>(`/patients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
};
