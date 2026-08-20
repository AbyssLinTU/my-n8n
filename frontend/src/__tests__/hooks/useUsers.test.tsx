import { renderHook, waitFor } from '@testing-library/react';
import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useUpdateUserMutation,
  useUserQuery,
  useUsersQuery,
} from '../../hooks/useUsers';
import * as usersApi from '../../api/users.api';
import { createQueryWrapper } from '../test-utils';

jest.mock('../../api/users.api');

const mockUsersApi = usersApi as jest.Mocked<typeof usersApi>;

describe('useUsers hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useUsersQuery', () => {
    it('fetches all users successfully', async () => {
      const mockData = {
        data: [
          {
            id: '1',
            email: 'user1@example.com',
            role: 'USER',
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
      };
      mockUsersApi.getAllUsersApi.mockResolvedValue(mockData);

      const { result } = renderHook(() => useUsersQuery(), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockData);
      expect(mockUsersApi.getAllUsersApi).toHaveBeenCalledTimes(1);
    });
  });

  describe('useUserQuery', () => {
    it('fetches user by ID', async () => {
      const mockUser = {
        data: {
          id: '1',
          email: 'user1@example.com',
          role: 'USER',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockUsersApi.getUserByIdApi.mockResolvedValue(mockUser);

      const { result } = renderHook(() => useUserQuery('1'), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockUser);
      expect(mockUsersApi.getUserByIdApi).toHaveBeenCalledWith('1');
    });

    it('does not fetch when id is empty', () => {
      const { result } = renderHook(() => useUserQuery(''), {
        wrapper: createQueryWrapper(),
      });

      expect(result.current.isFetching).toBe(false);
      expect(mockUsersApi.getUserByIdApi).not.toHaveBeenCalled();
    });
  });

  describe('useCreateUserMutation', () => {
    it('creates a user', async () => {
      const mockCreated = {
        data: {
          id: '2',
          email: 'newuser@example.com',
          role: 'USER',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockUsersApi.createUserApi.mockResolvedValue(mockCreated);

      const { result } = renderHook(() => useCreateUserMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({ email: 'newuser@example.com', password: 'password' });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockCreated);
      expect(mockUsersApi.createUserApi).toHaveBeenCalledWith({
        email: 'newuser@example.com',
        password: 'password',
      });
    });
  });

  describe('useUpdateUserMutation', () => {
    it('updates a user', async () => {
      const mockUpdated = {
        data: {
          id: '1',
          email: 'updated@example.com',
          role: 'ADMIN',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockUsersApi.updateUserApi.mockResolvedValue(mockUpdated);

      const { result } = renderHook(() => useUpdateUserMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({ id: '1', payload: { role: 'ADMIN' } });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockUpdated);
      expect(mockUsersApi.updateUserApi).toHaveBeenCalledWith('1', { role: 'ADMIN' });
    });
  });

  describe('useDeleteUserMutation', () => {
    it('deletes a user', async () => {
      const mockDeleted = {
        data: {
          id: '1',
          email: 'user1@example.com',
          role: 'USER',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockUsersApi.deleteUserApi.mockResolvedValue(mockDeleted);

      const { result } = renderHook(() => useDeleteUserMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate('1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockDeleted);
      expect(mockUsersApi.deleteUserApi).toHaveBeenCalledWith('1');
    });
  });
});
