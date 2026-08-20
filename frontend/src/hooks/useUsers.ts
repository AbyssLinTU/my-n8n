import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { createUserApi, deleteUserApi, getAllUsersApi, getUserByIdApi, updateUserApi } from '../api/users.api';
import { queryKeys } from './queryKeys';
import { ApiResponse, CreateUserPayload, UpdateUserPayload, User } from '../types/api';

export const useUsersQuery = (
  options?: Partial<UseQueryOptions<ApiResponse<User[]>, Error>>
) => {
  return useQuery<ApiResponse<User[]>, Error>({
    queryKey: queryKeys.users.list(),
    queryFn: () => getAllUsersApi(),
    ...options,
  });
};

export const useUserQuery = (
  id: string,
  options?: Partial<UseQueryOptions<ApiResponse<User>, Error>>
) => {
  return useQuery<ApiResponse<User>, Error>({
    queryKey: queryKeys.users.detail(id),
    queryFn: () => getUserByIdApi(id),
    enabled: Boolean(id),
    ...options,
  });
};

export const useCreateUserMutation = (
  options?: UseMutationOptions<ApiResponse<User>, Error, CreateUserPayload>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<User>, Error, CreateUserPayload>({
    mutationFn: (payload) => createUserApi(payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useUpdateUserMutation = (
  options?: UseMutationOptions<ApiResponse<User>, Error, { id: string; payload: UpdateUserPayload }>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<User>, Error, { id: string; payload: UpdateUserPayload }>({
    mutationFn: ({ id, payload }) => updateUserApi(id, payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(variables.id) });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useDeleteUserMutation = (
  options?: UseMutationOptions<ApiResponse<User>, Error, string>
) => {
  const queryClient = useQueryClient();
  return useMutation<ApiResponse<User>, Error, string>({
    mutationFn: (id) => deleteUserApi(id),
    onSuccess: (data, variables, onMutateResult, context) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(variables) });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};
