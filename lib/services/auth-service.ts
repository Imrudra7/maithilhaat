// src/lib/services/auth-service.ts
import apiClient from '../api-client';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse
} from '@/types/auth';

export const authService = {
  // 1. Register Method
  register: async (data: RegisterRequest): Promise<RegisterResponse> => {
    const response = await apiClient.post<RegisterResponse>('/auth/register', data);
    return response.data;
  },

  // 2. Login Method (Backend Cookies set karega)
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', data);
    return response.data;
  },

  // 3. Logout Method (Backend Cookies clear karega aur Redis blacklist)
  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout', {});
  },

  // 4. Refresh Method (Manually call karne ki zarurat nahi, Interceptor handle karega)
  refresh: async (): Promise<void> => {
    await apiClient.post('/auth/refresh', {});
  },

  getCurrentUser: async (): Promise<{ id?: string; email?: string; fullName?: string; name?: string; roles?: string[]; [key: string]: unknown }> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  forgotPassword: async (email: string): Promise<{ status: string; message: string }> => {
    const response = await apiClient.post('/auth/forgot-password', { email });
    return response.data;
  },

  validateResetToken: async (token: string): Promise<{ valid: boolean }> => {
    const response = await apiClient.get('/auth/reset-password/validate', {
      params: { token },
    });
    return response.data;
  },

  resetPassword: async (
    token: string,
    newPassword: string,
    logoutAllDevices: boolean = false
  ): Promise<{ status: string; message: string }> => {
    const response = await apiClient.post('/auth/reset-password', {
      token,
      newPassword,
      logoutAllDevices,
    });
    return response.data;
  },

  googleLogin: async (credential: string): Promise<LoginResponse & { linkedExistingAccount?: boolean; newUser?: boolean }> => {
    const response = await apiClient.post('/auth/oauth/google', { credential });
    return response.data;
  }
};