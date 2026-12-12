import { apiClient } from './client';

export type HospitalSettings = Record<string, string>;

export const settingsApi = {
  async get(): Promise<HospitalSettings> {
    return apiClient<HospitalSettings>('/settings');
  },

  async update(settings: HospitalSettings): Promise<HospitalSettings> {
    return apiClient<HospitalSettings>('/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  },
};
