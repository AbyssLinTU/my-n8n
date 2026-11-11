import { renderHook, waitFor } from '@testing-library/react';
import {
  useCurrentUserQuery,
  useLoginMutation,
  useLogoutMutation,
  useRefreshMutation,
  useRegisterMutation,
} from '../../hooks/useAuth';
import * as authApi from '../../api/auth.api';
import { createQueryWrapper } from '../test-utils';

jest.mock('../../api/auth.api');

const mockAuthApi = authApi as jest.Mocked<typeof authApi>;

describe('useAuth hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  describe('useCurrentUserQuery', () => {
    it('fetches current user successfully', async () => {
      localStorage.setItem('accessToken', 'test-token');
      const mockUser = {
        data: {
          id: 'user-1',
          email: 'test@example.com',
          name: 'Test User',
          role: 'USER',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockAuthApi.getMeApi.mockResolvedValue(mockUser);

      const { result } = renderHook(() => useCurrentUserQuery(), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockUser);
      expect(mockAuthApi.getMeApi).toHaveBeenCalledTimes(1);
    });
  });

  describe('useRegisterMutation', () => {
    it('registers user and updates token', async () => {
      const mockResponse = {
        message: 'Success',
        data: {
          user: {
            id: 'user-1',
            email: 'new@example.com',
            role: 'USER',
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
          accessToken: 'test-token',
        },
      };
      mockAuthApi.registerApi.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useRegisterMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({ email: 'new@example.com', password: 'password123' });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockResponse);
      expect(localStorage.getItem('accessToken')).toBe('test-token');
      expect(mockAuthApi.registerApi).toHaveBeenCalledWith({
        email: 'new@example.com',
        password: 'password123',
      });
    });
  });

  describe('useLoginMutation', () => {
    it('logins user and saves token', async () => {
      const mockResponse = {
        message: 'Success',
        data: {
          user: {
            id: 'user-1',
            email: 'login@example.com',
            role: 'USER',
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
          accessToken: 'login-token',
        },
      };
      mockAuthApi.loginApi.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useLoginMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({ email: 'login@example.com', password: 'password123' });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockResponse);
      expect(localStorage.getItem('accessToken')).toBe('login-token');
      expect(mockAuthApi.loginApi).toHaveBeenCalledWith({
        email: 'login@example.com',
        password: 'password123',
      });
    });
  });

  describe('useRefreshMutation', () => {
    it('refreshes token and stores new access token', async () => {
      const mockResponse = {
        message: 'Refreshed',
        data: {
          accessToken: 'new-access-token',
        },
      };
      mockAuthApi.refreshApi.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useRefreshMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({});

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockResponse);
      expect(localStorage.getItem('accessToken')).toBe('new-access-token');
    });
  });

  describe('useLogoutMutation', () => {
    it('logs out and removes token', async () => {
      localStorage.setItem('accessToken', 'existing-token');
      const mockResponse = { message: 'Logged out successfully' };
      mockAuthApi.logoutApi.mockResolvedValue(mockResponse);

      const { result } = renderHook(() => useLogoutMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({});

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockResponse);
      expect(localStorage.getItem('accessToken')).toBeNull();
    });
  });
});
