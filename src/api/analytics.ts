import { apiClient } from './client';

export interface SummaryStats {
  totalPatients: number;
  totalDoctors: number;
  totalDepartments: number;
  totalBeds: number;
  totalAppointments: number;
  patientSatisfaction: string;
  yearsOfService: string;
}

export interface OperationalMetrics {
  availableBeds: number;
  occupiedBeds: number;
  totalBeds: number;
  occupancyRate: number;
  erWaitTime: string;
  doctorsCount: number;
}

export interface ErWaitTimeItem {
  name: string;
  wait: number;
  capacity: number;
  level: 'Low' | 'Moderate' | 'Busy';
}

export interface FacilityStatusItem {
  label: string;
  detail: string;
  status: string;
}

export const analyticsApi = {
  async getSummary(): Promise<SummaryStats> {
    return apiClient<SummaryStats>('/analytics/summary');
  },

  async getOperational(): Promise<OperationalMetrics> {
    return apiClient<OperationalMetrics>('/analytics/operational');
  },

  async getErWaitTimes(): Promise<ErWaitTimeItem[]> {
    return apiClient<ErWaitTimeItem[]>('/analytics/er-wait-times');
  },

  async getFacilityStatus(): Promise<FacilityStatusItem[]> {
    return apiClient<FacilityStatusItem[]>('/analytics/facility-status');
  },
};
