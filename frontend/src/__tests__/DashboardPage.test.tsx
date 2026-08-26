import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import HomePage from '../app/page';
import { createQueryWrapper } from './test-utils';

jest.mock('../hooks/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'user-1', email: 'test@example.com', name: 'Test User' },
    isAuthenticated: true,
    logout: jest.fn(),
  }),
}));

jest.mock('../hooks/useWorkflows', () => ({
  useWorkflowsQuery: () => ({
    data: {
      data: [
        { id: 'wf-1', title: 'Google OAuth Sync', userId: 'user-1', content: { nodes: [1, 2] }, createdAt: '2026-08-21', updatedAt: '2026-08-21' },
      ],
    },
    isLoading: false,
  }),
  useDeleteWorkflowMutation: () => ({
    mutate: jest.fn(),
  }),
  useCreateWorkflowMutation: () => ({
    mutate: jest.fn(),
  }),
}));

jest.mock('../hooks/useCredentials', () => ({
  useCredentialsQuery: () => ({
    data: {
      data: [
        { id: 'cred-1', name: 'Google OAuth Client', userId: 'user-1', content: { type: 'google_oauth2' }, createdAt: '2026-08-21', updatedAt: '2026-08-21' },
      ],
    },
    isLoading: false,
  }),
  useDeleteCredentialMutation: () => ({
    mutate: jest.fn(),
  }),
  useCreateCredentialMutation: () => ({
    mutate: jest.fn(),
  }),
}));

jest.mock('../hooks/useExecutions', () => ({
  useExecutionsQuery: () => ({
    data: {
      data: [],
    },
    isLoading: false,
  }),
}));

describe('HomePage Workplace Overview Dashboard', () => {
  it('renders overview header, 5-card metrics, and tabs', () => {
    render(<HomePage />, { wrapper: createQueryWrapper() });

    expect(screen.getAllByText('Overview')[0]).toBeInTheDocument();
    expect(screen.getByText('All the workflows, credentials, and data tables you have access to')).toBeInTheDocument();

    // 5 Metrics Cards
    expect(screen.getByText('Prod. executions')).toBeInTheDocument();
    expect(screen.getByText('Failed prod. executions')).toBeInTheDocument();
    expect(screen.getByText('Failure rate')).toBeInTheDocument();
    expect(screen.getByText('Time saved')).toBeInTheDocument();
    expect(screen.getByText('Run time (avg.)')).toBeInTheDocument();

    // Navigation Items
    expect(screen.getAllByText('Workflows')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Credentials')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Executions')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Variables')[0]).toBeInTheDocument();
    expect(screen.getAllByText('Data tables')[0]).toBeInTheDocument();
  });

  it('renders workflow list item', () => {
    render(<HomePage />, { wrapper: createQueryWrapper() });

    expect(screen.getByText('Google OAuth Sync')).toBeInTheDocument();
  });

  it('switches to Credentials tab when Credentials nav button clicked', () => {
    render(<HomePage />, { wrapper: createQueryWrapper() });

    const credentialsTab = screen.getAllByText('Credentials')[0];
    fireEvent.click(credentialsTab);

    expect(screen.getByText('Google OAuth Client')).toBeInTheDocument();
  });

  it('opens Create workflow modal when primary button clicked', () => {
    render(<HomePage />, { wrapper: createQueryWrapper() });

    const createWfBtn = screen.getByText('Create workflow');
    fireEvent.click(createWfBtn);

    expect(screen.getByText('Create New Workflow')).toBeInTheDocument();
  });
});
