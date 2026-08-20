import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import {
  createExecutionApi,
  deleteExecutionApi,
  getAllExecutionsApi,
  getExecutionByIdApi,
  getExecutionsByUserIdApi,
  updateExecutionApi,
} from '../api/executions.api';
import { queryKeys } from './queryKeys';
import { ApiResponse, CreateExecutionPayload, Execution, UpdateExecutionPayload } from '../types/api';

export const useExecutionsQuery = (
  userId?: string,
  options?: Partial<UseQueryOptions<ApiResponse<Execution[]>, Error>>
) => {
  return useQuery<ApiResponse<Execution[]>, Error>({
    queryKey: queryKeys.executions.list(userId),
    queryFn: () => getAllExecutionsApi(userId),
    ...options,
  });
};

export const useUserExecutionsQuery = (
  userId: string,
  options?: Partial<UseQueryOptions<ApiResponse<Execution[]>, Error>>
) => {
  return useQuery<ApiResponse<Execution[]>, Error>({
    queryKey: queryKeys.executions.userList(userId),
    queryFn: () => getExecutionsByUserIdApi(userId),
    enabled: Boolean(userId),
    ...options,
  });
};

export const useExecutionQuery = (
  id: string,
  options?: Partial<UseQueryOptions<ApiResponse<Execution>, Error>>
) => {
  return useQuery<ApiResponse<Execution>, Error>({
    queryKey: queryKeys.executions.detail(id),
    queryFn: () => getExecutionByIdApi(id),
    enabled: Boolean(id),
    ...options,
  });
};

export const useCreateExecutionMutation = (
  options?: UseMutationOptions<ApiResponse<Execution>, Error, CreateExecutionPayload>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<Execution>, Error, CreateExecutionPayload>({
    mutationFn: (payload) => createExecutionApi(payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.executions.all });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useUpdateExecutionMutation = (
  options?: UseMutationOptions<ApiResponse<Execution>, Error, { id: string; payload: UpdateExecutionPayload }>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<Execution>, Error, { id: string; payload: UpdateExecutionPayload }>({
    mutationFn: ({ id, payload }) => updateExecutionApi(id, payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.executions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.executions.detail(variables.id) });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useDeleteExecutionMutation = (
  options?: UseMutationOptions<ApiResponse<Execution>, Error, string>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<Execution>, Error, string>({
    mutationFn: (id) => deleteExecutionApi(id),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.executions.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.executions.detail(variables) });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};
