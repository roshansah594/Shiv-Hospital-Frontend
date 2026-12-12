import { apiClient } from './client';

export interface ContactMessagePayload {
  name: string;
  email: string;
  phone?: string;
  department?: string;
  message: string;
}

export const contactApi = {
  async submit(data: ContactMessagePayload) {
    return apiClient('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};
