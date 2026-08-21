import apiClient from './client';
import {
  AuthResponse,
  LoginPayload,
  LogoutPayload,
  RefreshPayload,
  RefreshTokenResponse,
  RegisterPayload,
  User,
  ApiResponse,
} from '../types/api';

export const registerApi = async (payload: RegisterPayload): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/register', payload);
  return response.data;
};

export const loginApi = async (payload: LoginPayload): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/login', payload);
  return response.data;
};

export const refreshApi = async (payload?: RefreshPayload): Promise<RefreshTokenResponse> => {
  const response = await apiClient.post<RefreshTokenResponse>('/auth/refresh', payload || {});
  return response.data;
};

export const logoutApi = async (payload?: LogoutPayload): Promise<{ message: string }> => {
  const response = await apiClient.post<{ message: string }>('/auth/logout', payload || {});
  return response.data;
};

export const getMeApi = async (): Promise<ApiResponse<User>> => {
  const response = await apiClient.get<ApiResponse<User>>('/auth/me');
  return response.data;
};

export const googleAuthCallbackApi = async (code: string): Promise<AuthResponse> => {
  const response = await apiClient.get<AuthResponse>(`/auth/google/callback?code=${encodeURIComponent(code)}`);
  return response.data;
};

