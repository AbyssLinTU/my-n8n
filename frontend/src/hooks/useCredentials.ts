import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import {
  createCredentialApi,
  deleteCredentialApi,
  getAllCredentialsApi,
  getCredentialByIdApi,
  getCredentialsByUserIdApi,
  updateCredentialApi,
} from '../api/credentials.api';
import { queryKeys } from './queryKeys';
import { ApiResponse, CreateCredentialPayload, Credential, UpdateCredentialPayload } from '../types/api';

export const useCredentialsQuery = (
  userId?: string,
  options?: Partial<UseQueryOptions<ApiResponse<Credential[]>, Error>>
) => {
  return useQuery<ApiResponse<Credential[]>, Error>({
    queryKey: queryKeys.credentials.list(userId),
    queryFn: () => getAllCredentialsApi(userId),
    ...options,
  });
};

export const useUserCredentialsQuery = (
  userId: string,
  options?: Partial<UseQueryOptions<ApiResponse<Credential[]>, Error>>
) => {
  return useQuery<ApiResponse<Credential[]>, Error>({
    queryKey: queryKeys.credentials.userList(userId),
    queryFn: () => getCredentialsByUserIdApi(userId),
    enabled: Boolean(userId),
    ...options,
  });
};

export const useCredentialQuery = (
  id: string,
  options?: Partial<UseQueryOptions<ApiResponse<Credential>, Error>>
) => {
  return useQuery<ApiResponse<Credential>, Error>({
    queryKey: queryKeys.credentials.detail(id),
    queryFn: () => getCredentialByIdApi(id),
    enabled: Boolean(id),
    ...options,
  });
};

export const useCreateCredentialMutation = (
  options?: UseMutationOptions<ApiResponse<Credential>, Error, CreateCredentialPayload>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<Credential>, Error, CreateCredentialPayload>({
    mutationFn: (payload) => createCredentialApi(payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.credentials.all });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useUpdateCredentialMutation = (
  options?: UseMutationOptions<ApiResponse<Credential>, Error, { id: string; payload: UpdateCredentialPayload }>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<Credential>, Error, { id: string; payload: UpdateCredentialPayload }>({
    mutationFn: ({ id, payload }) => updateCredentialApi(id, payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.credentials.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.credentials.detail(variables.id) });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useDeleteCredentialMutation = (
  options?: UseMutationOptions<ApiResponse<Credential>, Error, string>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<Credential>, Error, string>({
    mutationFn: (id) => deleteCredentialApi(id),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.credentials.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.credentials.detail(variables) });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};
