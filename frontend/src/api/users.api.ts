import apiClient from './client';
import { ApiResponse, CreateUserPayload, UpdateUserPayload, User } from '../types/api';

export const getAllUsersApi = async (): Promise<ApiResponse<User[]>> => {
  const response = await apiClient.get<ApiResponse<User[]>>('/users');
  return response.data;
};

export const getUserByIdApi = async (id: string): Promise<ApiResponse<User>> => {
  const response = await apiClient.get<ApiResponse<User>>(`/users/${id}`);
  return response.data;
};

export const createUserApi = async (payload: CreateUserPayload): Promise<ApiResponse<User>> => {
  const response = await apiClient.post<ApiResponse<User>>('/users', payload);
  return response.data;
};

export const updateUserApi = async (id: string, payload: UpdateUserPayload): Promise<ApiResponse<User>> => {
  const response = await apiClient.put<ApiResponse<User>>(`/users/${id}`, payload);
  return response.data;
};

export const deleteUserApi = async (id: string): Promise<ApiResponse<User>> => {
  const response = await apiClient.delete<ApiResponse<User>>(`/users/${id}`);
  return response.data;
};
