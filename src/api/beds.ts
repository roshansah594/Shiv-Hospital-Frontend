import { apiClient } from './client';

export interface Ward {
  id: number;
  name: string;
  type: string;
  floor: number;
  capacity: number;
  beds?: Bed[];
}

export interface Bed {
  id: number;
  wardId: number;
  wardName?: string;
  bedNumber: string;
  status: 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE' | 'RESERVED';
  currentPatient?: {
    id: number;
    name: string;
    admissionNumber: string;
  };
}

export interface BedAvailability {
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  maintenanceBeds: number;
  occupancyRate: number;
  byWard: Array<{
    wardId: number;
    wardName: string;
    wardType: string;
    total: number;
    available: number;
    occupied: number;
  }>;
}

export const bedsApi = {
  async list(params?: { wardId?: number; status?: string }): Promise<Bed[]> {
    const res = await apiClient<Bed[] | { beds: Bed[] }>('/beds', { params: params as any });
    if (Array.isArray(res)) return res;
    if (res && 'beds' in res) return res.beds;
    return [];
  },

  async getAvailability(): Promise<BedAvailability> {
    return apiClient<BedAvailability>('/beds/availability');
  },

  async listWards(): Promise<Ward[]> {
    const res = await apiClient<Ward[]>('/beds/wards');
    return Array.isArray(res) ? res : [];
  },

  async createWard(data: { name: string; type: string; floor: number; capacity: number }): Promise<Ward> {
    return apiClient<Ward>('/beds/wards', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async createBed(data: { wardId: number; bedNumber: string }): Promise<Bed> {
    return apiClient<Bed>('/beds', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateStatus(id: number, status: string): Promise<Bed> {
    return apiClient<Bed>(`/beds/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};
