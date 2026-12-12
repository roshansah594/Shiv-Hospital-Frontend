import { apiClient } from './client';

export interface UserAccount {
  id: number;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  lastLoginAt?: string;
  createdAt: string;
  roles: string[];
}

export interface Role {
  id: number;
  name: string;
  description?: string;
  rolePermissions?: Array<{
    permission: {
      id: number;
      resource: string;
      action: string;
    };
  }>;
}

export const usersApi = {
  async listUsers(params?: { status?: string; search?: string }): Promise<UserAccount[]> {
    const res = await apiClient<UserAccount[] | { users: UserAccount[] }>('/users', { params: params as any });
    if (Array.isArray(res)) return res;
    if (res && 'users' in res) return res.users;
    return [];
  },

  async createUser(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password?: string;
    roleNames?: string[];
  }): Promise<UserAccount> {
    return apiClient<UserAccount>('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateStatus(id: number, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'): Promise<UserAccount> {
    return apiClient<UserAccount>(`/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async listRoles(): Promise<Role[]> {
    const res = await apiClient<Role[]>('/users/roles');
    return Array.isArray(res) ? res : [];
  },
};
