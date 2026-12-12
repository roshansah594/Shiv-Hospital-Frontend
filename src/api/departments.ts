import { apiClient } from './client';

export interface Department {
  id: number;
  name: string;
  description?: string;
  headDoctorId?: number;
  headDoctor?: {
    id: number;
    firstName: string;
    lastName: string;
  };
  isActive: boolean;
  servicesCount?: number;
  doctorsCount?: number;
}

export const departmentsApi = {
  async list(): Promise<Department[]> {
    const res = await apiClient<Department[]>('/departments');
    return Array.isArray(res) ? res : [];
  },

  async getById(id: number): Promise<Department> {
    return apiClient<Department>(`/departments/${id}`);
  },

  async create(data: Partial<Department>): Promise<Department> {
    return apiClient<Department>('/departments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: number, data: Partial<Department>): Promise<Department> {
    return apiClient<Department>(`/departments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async delete(id: number): Promise<void> {
    await apiClient(`/departments/${id}`, {
      method: 'DELETE',
    });
  },
};
