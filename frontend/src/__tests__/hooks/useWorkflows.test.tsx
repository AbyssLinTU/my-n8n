import { renderHook, waitFor } from '@testing-library/react';
import {
  useCreateWorkflowMutation,
  useDeleteWorkflowMutation,
  useUpdateWorkflowMutation,
  useUserWorkflowsQuery,
  useWorkflowQuery,
  useWorkflowsQuery,
} from '../../hooks/useWorkflows';
import * as workflowsApi from '../../api/workflows.api';
import { createQueryWrapper } from '../test-utils';

jest.mock('../../api/workflows.api');

const mockWorkflowsApi = workflowsApi as jest.Mocked<typeof workflowsApi>;

describe('useWorkflows hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useWorkflowsQuery', () => {
    it('fetches workflows', async () => {
      const mockData = {
        data: [
          {
            id: 'wf-1',
            userId: 'u-1',
            title: 'My Workflow',
            content: { nodes: [] },
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
      };
      mockWorkflowsApi.getAllWorkflowsApi.mockResolvedValue(mockData);

      const { result } = renderHook(() => useWorkflowsQuery('u-1'), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockData);
      expect(mockWorkflowsApi.getAllWorkflowsApi).toHaveBeenCalledWith('u-1');
    });
  });

  describe('useUserWorkflowsQuery', () => {
    it('fetches workflows by user ID', async () => {
      const mockData = {
        data: [
          {
            id: 'wf-1',
            userId: 'u-1',
            title: 'My Workflow',
            content: { nodes: [] },
            createdAt: '2026-01-01',
            updatedAt: '2026-01-01',
          },
        ],
      };
      mockWorkflowsApi.getWorkflowsByUserIdApi.mockResolvedValue(mockData);

      const { result } = renderHook(() => useUserWorkflowsQuery('u-1'), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockData);
      expect(mockWorkflowsApi.getWorkflowsByUserIdApi).toHaveBeenCalledWith('u-1');
    });
  });

  describe('useWorkflowQuery', () => {
    it('fetches single workflow by ID', async () => {
      const mockWorkflow = {
        data: {
          id: 'wf-1',
          userId: 'u-1',
          title: 'My Workflow',
          content: { nodes: [] },
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockWorkflowsApi.getWorkflowByIdApi.mockResolvedValue(mockWorkflow);

      const { result } = renderHook(() => useWorkflowQuery('wf-1'), {
        wrapper: createQueryWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockWorkflow);
      expect(mockWorkflowsApi.getWorkflowByIdApi).toHaveBeenCalledWith('wf-1');
    });
  });

  describe('useCreateWorkflowMutation', () => {
    it('creates a new workflow', async () => {
      const mockCreated = {
        data: {
          id: 'wf-2',
          userId: 'u-1',
          title: 'New Workflow',
          content: {},
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockWorkflowsApi.createWorkflowApi.mockResolvedValue(mockCreated);

      const { result } = renderHook(() => useCreateWorkflowMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({ userId: 'u-1', title: 'New Workflow', content: {} });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockCreated);
      expect(mockWorkflowsApi.createWorkflowApi).toHaveBeenCalledWith({
        userId: 'u-1',
        title: 'New Workflow',
        content: {},
      });
    });
  });

  describe('useUpdateWorkflowMutation', () => {
    it('updates a workflow', async () => {
      const mockUpdated = {
        data: {
          id: 'wf-1',
          userId: 'u-1',
          title: 'Updated Title',
          content: {},
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockWorkflowsApi.updateWorkflowApi.mockResolvedValue(mockUpdated);

      const { result } = renderHook(() => useUpdateWorkflowMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate({ id: 'wf-1', payload: { title: 'Updated Title' } });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockUpdated);
      expect(mockWorkflowsApi.updateWorkflowApi).toHaveBeenCalledWith('wf-1', {
        title: 'Updated Title',
      });
    });
  });

  describe('useDeleteWorkflowMutation', () => {
    it('deletes a workflow', async () => {
      const mockDeleted = {
        data: {
          id: 'wf-1',
          userId: 'u-1',
          title: 'Deleted Workflow',
          content: {},
          createdAt: '2026-01-01',
          updatedAt: '2026-01-01',
        },
      };
      mockWorkflowsApi.deleteWorkflowApi.mockResolvedValue(mockDeleted);

      const { result } = renderHook(() => useDeleteWorkflowMutation(), {
        wrapper: createQueryWrapper(),
      });

      result.current.mutate('wf-1');

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual(mockDeleted);
      expect(mockWorkflowsApi.deleteWorkflowApi).toHaveBeenCalledWith('wf-1');
    });
  });
});
