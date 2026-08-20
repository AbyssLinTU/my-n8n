import { renderHook, waitFor } from '@testing-library/react';
import {
  useCreateExecutionMutation,
  useDeleteExecutionMutation,
  useExecutionQuery,
  useExecutionsQuery,
  useUpdateExecutionMutation,
  useUserExecutionsQuery,
} from '../../hooks/useExecutions';
import * as executionsApi from '../../api/executions.api';
import { createQueryWrapper } from '../test-utils';

jest.mock('../../api/executions.api');

const mockExecutionsApi = executionsApi as jest.Mocked<typeof executionsApi>;

describe('useExecutions hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useExecutionsQuery', () => {
    it('fetches all executions', async () => {
      const mockData = {
        data: [
          {
            id: 'ex-1',
            userId: 'u-1',
            workflowId: 'wf-1',
            status: 'SUCCESS',
            usedByTime: '2026-01-01T00:00:00.000Z',
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
      };
      mockExecutionsApi.getAllExecutionsApi.mockResolvedValue(mockData);

      const { result } = renderHook(() => useExecutionsQuery(), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockData);
      expect(mockExecutionsApi.getAllExecutionsApi).toHaveBeenCalledWith(undefined);
    });
  });

  describe('useUserExecutionsQuery', () => {
    it('fetches executions for a user', async () => {
      const mockData = {
        data: [
          {
            id: 'ex-1',
            userId: 'u-1',
            workflowId: 'wf-1',
            status: 'SUCCESS',
            usedByTime: '2026-01-01T00:00:00.000Z',
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
      };
      mockExecutionsApi.getExecutionsByUserIdApi.mockResolvedValue(mockData);

      const { result } = renderHook(() => useUserExecutionsQuery('u-1'), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockData);
      expect(mockExecutionsApi.getExecutionsByUserIdApi).toHaveBeenCalledWith('u-1');
    });
  });

  describe('useExecutionQuery', () => {
    it('fetches a single execution by ID', async () => {
      const mockExecution = {
        data: {
          id: 'ex-1',
          userId: 'u-1',
          workflowId: 'wf-1',
          status: 'SUCCESS',
          usedByTime: '2026-01-01T00:00:00.000Z',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockExecutionsApi.getExecutionByIdApi.mockResolvedValue(mockExecution);

      const { result } = renderHook(() => useExecutionQuery('ex-1'), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockExecution);
      expect(mockExecutionsApi.getExecutionByIdApi).toHaveBeenCalledWith('ex-1');
    });
  });

  describe('useCreateExecutionMutation', () => {
    it('creates an execution', async () => {
      const mockCreated = {
        data: {
          id: 'ex-2',
          userId: 'u-1',
          workflowId: 'wf-1',
          status: 'RUNNING',
          usedByTime: '2026-01-01T00:00:00.000Z',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockExecutionsApi.createExecutionApi.mockResolvedValue(mockCreated);

      const { result } = renderHook(() => useCreateExecutionMutation(), {
        wrapper: createQueryWrapper(),
      });

      const payload = {
        userId: 'u-1',
        workflowId: 'wf-1',
        status: 'RUNNING',
        usedByTime: '2026-01-01T00:00:00.000Z',
      };

      result.current.mutate(payload);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockCreated);
      expect(mockExecutionsApi.createExecutionApi).toHaveBeenCalledWith(payload);
    });
  });

  describe('useUpdateExecutionMutation', () => {
    it('updates an execution status', async () => {
      const mockUpdated = {
        data: {
          id: 'ex-1',
          userId: 'u-1',
          workflowId: 'wf-1',
          status: 'FAILED',
          usedByTime: '2026-01-01T00:00:00.000Z',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockExecutionsApi.updateExecutionApi.mockResolvedValue(mockUpdated);

      const { result } = renderHook(() => useUpdateExecutionMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({ id: 'ex-1', payload: { status: 'FAILED' } });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockUpdated);
      expect(mockExecutionsApi.updateExecutionApi).toHaveBeenCalledWith('ex-1', {
        status: 'FAILED',
      });
    });
  });

  describe('useDeleteExecutionMutation', () => {
    it('deletes an execution', async () => {
      const mockDeleted = {
        data: {
          id: 'ex-1',
          userId: 'u-1',
          workflowId: 'wf-1',
          status: 'SUCCESS',
          usedByTime: '2026-01-01T00:00:00.000Z',
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockExecutionsApi.deleteExecutionApi.mockResolvedValue(mockDeleted);

      const { result } = renderHook(() => useDeleteExecutionMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate('ex-1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockDeleted);
      expect(mockExecutionsApi.deleteExecutionApi).toHaveBeenCalledWith('ex-1');
    });
  });
});
