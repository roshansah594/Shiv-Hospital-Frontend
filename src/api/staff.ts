import { apiClient } from './client';

export interface StaffMember {
  id: number;
  employeeId: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  position: string;
  designation?: string;
  department?: string;
  departmentId?: number;
  roleName?: string;
  status?: string;
  createdAt?: string;
}

export const staffApi = {
  async list(params?: { departmentId?: number; search?: string; page?: number; limit?: number }): Promise<StaffMember[]> {
    const res = await apiClient<StaffMember[] | { staff: StaffMember[] }>('/staff', { params: params as any });
    if (Array.isArray(res)) return res;
    if (res && 'staff' in res) return res.staff;
    return [];
  },

  async getById(id: number): Promise<StaffMember> {
    return apiClient<StaffMember>(`/staff/${id}`);
  },

  async create(data: Partial<StaffMember>): Promise<StaffMember> {
    return apiClient<StaffMember>('/staff', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async update(id: number, data: Partial<StaffMember>): Promise<StaffMember> {
    return apiClient<StaffMember>(`/staff/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async delete(id: number): Promise<void> {
    return apiClient<void>(`/staff/${id}`, {
      method: 'DELETE',
    });
  },
};
