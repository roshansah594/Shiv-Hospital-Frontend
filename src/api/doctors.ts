import { apiClient } from './client';

export interface Doctor {
  id: number;
  employeeId: string;
  name: string;
  firstName: string;
  lastName: string;
  specialty: string;
  department?: string;
  departmentId?: number;
  email?: string;
  phone?: string;
  rating: number;
  reviews: number;
  accepting: boolean;
  consultationFee?: number | null;
  location?: string;
  available?: string;
}

export const doctorsApi = {
  async list(params?: { specialty?: string; departmentId?: number; search?: string; accepting?: boolean }) {
    return apiClient<Doctor[]>('/doctors', { params });
  },

  async getById(id: number) {
    return apiClient<Doctor>(`/doctors/${id}`);
  },

  async getAvailability(doctorId: number) {
    return apiClient(`/doctors/${doctorId}/availability`);
  },

  async create(data: Partial<Doctor>) {
    return apiClient<Doctor>('/doctors', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: number, data: Partial<Doctor>) {
    return apiClient<Doctor>(`/doctors/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async delete(id: number) {
    return apiClient<null>(`/doctors/${id}`, {
      method: 'DELETE',
    });
  },
};

export interface Department {
  id: number;
  name: string;
  description?: string;
  isActive: boolean;
}

export const departmentsApi = {
  async list() {
    return apiClient<Department[]>('/departments');
  },
};
