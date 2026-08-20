import { renderHook, waitFor } from '@testing-library/react';
import {
  useCreateCredentialMutation,
  useCredentialQuery,
  useCredentialsQuery,
  useDeleteCredentialMutation,
  useUpdateCredentialMutation,
  useUserCredentialsQuery,
} from '../../hooks/useCredentials';
import * as credentialsApi from '../../api/credentials.api';
import { createQueryWrapper } from '../test-utils';

jest.mock('../../api/credentials.api');

const mockCredentialsApi = credentialsApi as jest.Mocked<typeof credentialsApi>;

describe('useCredentials hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useCredentialsQuery', () => {
    it('fetches all credentials', async () => {
      const mockData = {
        data: [
          {
            id: 'c-1',
            userId: 'u-1',
            name: 'API Key',
            content: { apiKey: 'secret' },
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
      };
      mockCredentialsApi.getAllCredentialsApi.mockResolvedValue(mockData);

      const { result } = renderHook(() => useCredentialsQuery(), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockData);
      expect(mockCredentialsApi.getAllCredentialsApi).toHaveBeenCalledWith(undefined);
    });
  });

  describe('useUserCredentialsQuery', () => {
    it('fetches user credentials', async () => {
      const mockData = {
        data: [
          {
            id: 'c-1',
            userId: 'u-1',
            name: 'API Key',
            content: { apiKey: 'secret' },
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
      };
      mockCredentialsApi.getCredentialsByUserIdApi.mockResolvedValue(mockData);

      const { result } = renderHook(() => useUserCredentialsQuery('u-1'), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockData);
      expect(mockCredentialsApi.getCredentialsByUserIdApi).toHaveBeenCalledWith('u-1');
    });
  });

  describe('useCredentialQuery', () => {
    it('fetches single credential', async () => {
      const mockCredential = {
        data: {
          id: 'c-1',
          userId: 'u-1',
          name: 'API Key',
          content: { apiKey: 'secret' },
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockCredentialsApi.getCredentialByIdApi.mockResolvedValue(mockCredential);

      const { result } = renderHook(() => useCredentialQuery('c-1'), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockCredential);
      expect(mockCredentialsApi.getCredentialByIdApi).toHaveBeenCalledWith('c-1');
    });
  });

  describe('useCreateCredentialMutation', () => {
    it('creates a credential', async () => {
      const mockCreated = {
        data: {
          id: 'c-2',
          userId: 'u-1',
          name: 'New Key',
          content: {},
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockCredentialsApi.createCredentialApi.mockResolvedValue(mockCreated);

      const { result } = renderHook(() => useCreateCredentialMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({ userId: 'u-1', name: 'New Key', content: {} });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockCreated);
      expect(mockCredentialsApi.createCredentialApi).toHaveBeenCalledWith({
        userId: 'u-1',
        name: 'New Key',
        content: {},
      });
    });
  });

  describe('useUpdateCredentialMutation', () => {
    it('updates a credential', async () => {
      const mockUpdated = {
        data: {
          id: 'c-1',
          userId: 'u-1',
          name: 'Updated Key',
          content: {},
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockCredentialsApi.updateCredentialApi.mockResolvedValue(mockUpdated);

      const { result } = renderHook(() => useUpdateCredentialMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({ id: 'c-1', payload: { name: 'Updated Key' } });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockUpdated);
      expect(mockCredentialsApi.updateCredentialApi).toHaveBeenCalledWith('c-1', {
        name: 'Updated Key',
      });
    });
  });

  describe('useDeleteCredentialMutation', () => {
    it('deletes a credential', async () => {
      const mockDeleted = {
        data: {
          id: 'c-1',
          userId: 'u-1',
          name: 'Key',
          content: {},
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockCredentialsApi.deleteCredentialApi.mockResolvedValue(mockDeleted);

      const { result } = renderHook(() => useDeleteCredentialMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate('c-1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockDeleted);
      expect(mockCredentialsApi.deleteCredentialApi).toHaveBeenCalledWith('c-1');
    });
  });
});
