import apiClient from './client';
import { ApiResponse, CreateWorkflowPayload, UpdateWorkflowPayload, Workflow } from '../types/api';

export const getAllWorkflowsApi = async (userId?: string): Promise<ApiResponse<Workflow[]>> => {
  const response = await apiClient.get<ApiResponse<Workflow[]>>('/workflows', {
    params: userId ? { userId } : undefined,
  });
  return response.data;
};

export const getWorkflowsByUserIdApi = async (userId: string): Promise<ApiResponse<Workflow[]>> => {
  const response = await apiClient.get<ApiResponse<Workflow[]>>(`/workflows/user/${userId}`);
  return response.data;
};

export const getWorkflowByIdApi = async (id: string): Promise<ApiResponse<Workflow>> => {
  const response = await apiClient.get<ApiResponse<Workflow>>(`/workflows/${id}`);
  return response.data;
};

export const createWorkflowApi = async (payload: CreateWorkflowPayload): Promise<ApiResponse<Workflow>> => {
  const response = await apiClient.post<ApiResponse<Workflow>>('/workflows', payload);
  return response.data;
};

export const updateWorkflowApi = async (id: string, payload: UpdateWorkflowPayload): Promise<ApiResponse<Workflow>> => {
  const response = await apiClient.put<ApiResponse<Workflow>>(`/workflows/${id}`, payload);
  return response.data;
};

export const deleteWorkflowApi = async (id: string): Promise<ApiResponse<Workflow>> => {
  const response = await apiClient.delete<ApiResponse<Workflow>>(`/workflows/${id}`);
  return response.data;
};
