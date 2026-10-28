import apiClient from './client';
import {
  ApiResponse,
  CreateExecutionPayload,
  Execution,
  UpdateExecutionPayload,
  RunNodeStepPayload,
  RunNodeStepResponse,
} from '../types/api';

export const getAllExecutionsApi = async (userId?: string): Promise<ApiResponse<Execution[]>> => {
  const response = await apiClient.get<ApiResponse<Execution[]>>('/executions', {
    params: userId ? { userId } : undefined,
  });
  return response.data;
};

export const getExecutionsByUserIdApi = async (userId: string): Promise<ApiResponse<Execution[]>> => {
  const response = await apiClient.get<ApiResponse<Execution[]>>(`/executions/user/${userId}`);
  return response.data;
};

export const getExecutionByIdApi = async (id: string): Promise<ApiResponse<Execution>> => {
  const response = await apiClient.get<ApiResponse<Execution>>(`/executions/${id}`);
  return response.data;
};

export const createExecutionApi = async (payload: CreateExecutionPayload): Promise<ApiResponse<Execution>> => {
  const response = await apiClient.post<ApiResponse<Execution>>('/executions', payload);
  return response.data;
};

export const updateExecutionApi = async (id: string, payload: UpdateExecutionPayload): Promise<ApiResponse<Execution>> => {
  const response = await apiClient.put<ApiResponse<Execution>>(`/executions/${id}`, payload);
  return response.data;
};

export const deleteExecutionApi = async (id: string): Promise<ApiResponse<Execution>> => {
  const response = await apiClient.delete<ApiResponse<Execution>>(`/executions/${id}`);
  return response.data;
};

export const runNodeStepApi = async (payload: RunNodeStepPayload): Promise<ApiResponse<RunNodeStepResponse>> => {
  const response = await apiClient.post<ApiResponse<RunNodeStepResponse>>('/executions/run-node', payload);
  return response.data;
};
