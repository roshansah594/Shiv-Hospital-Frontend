import { apiClient } from './client';

export interface UserProfile {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  roles: string[];
}

export interface LoginResponse {
  accessToken: string;
  user: UserProfile;
}

export const authApi = {
  async login(identifier: string, password: string): Promise<LoginResponse> {
    return apiClient<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: identifier, password }),
    });
  },

  async logout(): Promise<void> {
    try {
      await apiClient('/auth/logout', { method: 'POST' });
    } finally {
      localStorage.removeItem('shiv_token');
      localStorage.removeItem('shiv_user');
      sessionStorage.removeItem('shiv_token');
      sessionStorage.removeItem('shiv_user');
    }
  },

  async getMe(): Promise<UserProfile> {
    return apiClient<UserProfile>('/auth/me');
  },

  // Patient Registration OTP
  async requestPatientRegisterOtp(data: { mrn: string; dob: string; phone: string; email: string }): Promise<{ success: boolean; message: string; patientName?: string }> {
    return apiClient('/auth/patient/request-register-otp', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async completePatientRegistration(data: {
    mrn: string;
    otp: string;
    password: string;
    email: string;
    phone: string;
  }): Promise<{ success: boolean; message: string; user: UserProfile }> {
    return apiClient('/auth/patient/complete-registration', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Forgot Password
  async requestForgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    return apiClient('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async verifyResetOtp(email: string, otp: string): Promise<{ success: boolean; resetToken: string }> {
    return apiClient('/auth/verify-reset-otp', {
      method: 'POST',
      body: JSON.stringify({ email, otp }),
    });
  },

  async resetPassword(resetToken: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return apiClient('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ resetToken, newPassword }),
    });
  },

  // Authenticated self password change
  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return apiClient('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  // Admin resets other user's password
  async adminResetUserPassword(userId: number, customPassword?: string): Promise<{ success: boolean; temporaryPassword?: string; message: string }> {
    return apiClient(`/users/${userId}/reset-password`, {
      method: 'POST',
      body: JSON.stringify({ customPassword }),
    });
  },
};
