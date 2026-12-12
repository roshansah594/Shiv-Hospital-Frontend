import { apiClient } from './client';

export interface AppointmentRecord {
  id: string;
  rawId?: number;
  patient: string;
  patientId?: number;
  doctor: string;
  doctorId?: number;
  specialty?: string;
  time: string;
  type: string;
  status: 'Scheduled' | 'Checked In' | 'In Progress' | 'Completed' | 'Cancelled' | 'No Show';
  tokenNumber?: string;
}

export interface CreateAppointmentPayload {
  doctorId: number;
  dateTime: string;
  visitType: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  insurance?: string;
  reason?: string;
}

export const appointmentsApi = {
  async list(params?: { doctorId?: number; status?: string; today?: boolean; date?: string; page?: number; limit?: number }) {
    return apiClient<AppointmentRecord[]>('/appointments', { params });
  },

  async getSlots(doctorId: number, date: string): Promise<{ availableSlots: string[]; message?: string }> {
    return apiClient<{ availableSlots: string[]; message?: string }>('/appointments/slots', {
      params: { doctorId, date },
    });
  },

  async create(data: CreateAppointmentPayload) {
    return apiClient('/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateStatus(id: string | number, status: string) {
    return apiClient(`/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: status.toUpperCase().replace(/\s+/g, '_') }),
    });
  },

  async cancel(id: number, reason?: string) {
    return apiClient(`/appointments/${id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    });
  },
};
