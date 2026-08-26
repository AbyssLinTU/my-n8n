import { useQuery, useMutation, useQueryClient, UseQueryOptions, UseMutationOptions } from '@tanstack/react-query';
import { getMeApi, googleAuthCallbackApi, loginApi, logoutApi, refreshApi, registerApi } from '../api/auth.api';
import { queryKeys } from './queryKeys';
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
import Cookies from 'js-cookie';

export const useCurrentUserQuery = (
  options?: Partial<UseQueryOptions<ApiResponse<User>, Error>>
) => {
  const hasToken =
    Boolean(Cookies.get('accessToken')) ||
    (typeof window !== 'undefined' && Boolean(localStorage.getItem('accessToken')));

  return useQuery<ApiResponse<User>, Error>({
    queryKey: queryKeys.auth.me(),
    queryFn: () => getMeApi(),
    enabled: hasToken,
    retry: false,
    ...options,
  });
};

export const useRegisterMutation = (
  options?: UseMutationOptions<AuthResponse, Error, RegisterPayload>
) => {
  const queryClient = useQueryClient();
  return useMutation<AuthResponse, Error, RegisterPayload>({
    mutationFn: (payload) => registerApi(payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      if (data?.data?.accessToken) {
        Cookies.set('accessToken', data.data.accessToken, { expires: 7, path: '/' });
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', data.data.accessToken);
        }
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useLoginMutation = (
  options?: UseMutationOptions<AuthResponse, Error, LoginPayload>
) => {
  const queryClient = useQueryClient();
  return useMutation<AuthResponse, Error, LoginPayload>({
    mutationFn: (payload) => loginApi(payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      if (data?.data?.accessToken) {
        Cookies.set('accessToken', data.data.accessToken, { expires: 7, path: '/' });
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', data.data.accessToken);
        }
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useRefreshMutation = (
  options?: UseMutationOptions<RefreshTokenResponse, Error, RefreshPayload | undefined>
) => {
  return useMutation<RefreshTokenResponse, Error, RefreshPayload | undefined>({
    mutationFn: (payload) => refreshApi(payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      if (data?.data?.accessToken) {
        Cookies.set('accessToken', data.data.accessToken, { expires: 7, path: '/' });
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', data.data.accessToken);
        }
      }
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useLogoutMutation = (
  options?: UseMutationOptions<{ message: string }, Error, LogoutPayload | undefined>
) => {
  const queryClient = useQueryClient();
  return useMutation<{ message: string }, Error, LogoutPayload | undefined>({
    mutationFn: (payload) => logoutApi(payload),
    onSuccess: (data, variables, onMutateResult, context) => {
      Cookies.remove('accessToken', { path: '/' });
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
      }
      queryClient.setQueryData(queryKeys.auth.me(), null);
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useGoogleCallbackMutation = (
  options?: UseMutationOptions<AuthResponse, Error, string>
) => {
  const queryClient = useQueryClient();
  return useMutation<AuthResponse, Error, string>({
    mutationFn: (code: string) => googleAuthCallbackApi(code),
    onSuccess: (data, variables, onMutateResult, context) => {
      if (data?.data?.accessToken) {
        Cookies.set('accessToken', data.data.accessToken, { expires: 7, path: '/' });
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', data.data.accessToken);
        }
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.auth.me() });
      options?.onSuccess?.(data, variables, onMutateResult, context);
    },
    ...options,
  });
};

export const useAuth = () => {
  const currentUserQuery = useCurrentUserQuery();
  const logoutMutation = useLogoutMutation();

  const user = currentUserQuery.data?.data;
  const isAuthenticated = Boolean(user);

  const logout = () => {
    logoutMutation.mutate(undefined);
  };

  return {
    user,
    isAuthenticated,
    isLoading: currentUserQuery.isLoading,
    logout,
  };
};


