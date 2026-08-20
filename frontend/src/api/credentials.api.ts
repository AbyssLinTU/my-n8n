import apiClient from './client';
import { ApiResponse, CreateCredentialPayload, Credential, UpdateCredentialPayload } from '../types/api';

export const getAllCredentialsApi = async (userId?: string): Promise<ApiResponse<Credential[]>> => {
  const response = await apiClient.get<ApiResponse<Credential[]>>('/credentials', {
    params: userId ? { userId } : undefined,
  });
  return response.data;
};

export const getCredentialsByUserIdApi = async (userId: string): Promise<ApiResponse<Credential[]>> => {
  const response = await apiClient.get<ApiResponse<Credential[]>>(`/credentials/user/${userId}`);
  return response.data;
};

export const getCredentialByIdApi = async (id: string): Promise<ApiResponse<Credential>> => {
  const response = await apiClient.get<ApiResponse<Credential>>(`/credentials/${id}`);
  return response.data;
};

export const createCredentialApi = async (payload: CreateCredentialPayload): Promise<ApiResponse<Credential>> => {
  const response = await apiClient.post<ApiResponse<Credential>>('/credentials', payload);
  return response.data;
};

export const updateCredentialApi = async (id: string, payload: UpdateCredentialPayload): Promise<ApiResponse<Credential>> => {
  const response = await apiClient.put<ApiResponse<Credential>>(`/credentials/${id}`, payload);
  return response.data;
};

export const deleteCredentialApi = async (id: string): Promise<ApiResponse<Credential>> => {
  const response = await apiClient.delete<ApiResponse<Credential>>(`/credentials/${id}`);
  return response.data;
};
