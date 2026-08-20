import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import {
  createWorkflowApi,
  deleteWorkflowApi,
  getAllWorkflowsApi,
  getWorkflowByIdApi,
  getWorkflowsByUserIdApi,
  updateWorkflowApi,
} from '../api/workflows.api';
import { queryKeys } from './queryKeys';
import { ApiResponse, CreateWorkflowPayload, UpdateWorkflowPayload, Workflow } from '../types/api';

export const useWorkflowsQuery = (
  userId?: string,
  options?: Partial<UseQueryOptions<ApiResponse<Workflow[]>, Error>>
) => {
  return useQuery<ApiResponse<Workflow[]>, Error>({
    queryKey: queryKeys.workflows.list(userId),
    queryFn: () => getAllWorkflowsApi(userId),
    ...options,
  });
};

export const useUserWorkflowsQuery = (
  userId: string,
  options?: Partial<UseQueryOptions<ApiResponse<Workflow[]>, Error>>
) => {
  return useQuery<ApiResponse<Workflow[]>, Error>({
    queryKey: queryKeys.workflows.userList(userId),
    queryFn: () => getWorkflowsByUserIdApi(userId),
    enabled: Boolean(userId),
    ...options,
  });
};

export const useWorkflowQuery = (
  id: string,
  options?: Partial<UseQueryOptions<ApiResponse<Workflow>, Error>>
) => {
  return useQuery<ApiResponse<Workflow>, Error>({
    queryKey: queryKeys.workflows.detail(id),
    queryFn: () => getWorkflowByIdApi(id),
    enabled: Boolean(id),
    ...options,
  });
};

export const useCreateWorkflowMutation = (
  options?: UseMutationOptions<ApiResponse<Workflow>, Error, CreateWorkflowPayload>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<Workflow>, Error, CreateWorkflowPayload>({
    mutationFn: (payload) => createWorkflowApi(payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows.all });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useUpdateWorkflowMutation = (
  options?: UseMutationOptions<ApiResponse<Workflow>, Error, { id: string; payload: UpdateWorkflowPayload }>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<Workflow>, Error, { id: string; payload: UpdateWorkflowPayload }>({
    mutationFn: ({ id, payload }) => updateWorkflowApi(id, payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows.detail(variables.id) });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useDeleteWorkflowMutation = (
  options?: UseMutationOptions<ApiResponse<Workflow>, Error, string>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<Workflow>, Error, string>({
    mutationFn: (id) => deleteWorkflowApi(id),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows.detail(variables) });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};
