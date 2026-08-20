export const queryKeys = {
  auth: {
    all: ['auth'] as const,
    me: () => [...queryKeys.auth.all, 'me'] as const,
  },
  users: {
    all: ['users'] as const,
    list: () => [...queryKeys.users.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.users.all, 'detail', id] as const,
  },
  workflows: {
    all: ['workflows'] as const,
    list: (userId?: string) => [...queryKeys.workflows.all, 'list', { userId }] as const,
    userList: (userId: string) => [...queryKeys.workflows.all, 'user', userId] as const,
    detail: (id: string) => [...queryKeys.workflows.all, 'detail', id] as const,
  },
  credentials: {
    all: ['credentials'] as const,
    list: (userId?: string) => [...queryKeys.credentials.all, 'list', { userId }] as const,
    userList: (userId: string) => [...queryKeys.credentials.all, 'user', userId] as const,
    detail: (id: string) => [...queryKeys.credentials.all, 'detail', id] as const,
  },
  executions: {
    all: ['executions'] as const,
    list: (userId?: string) => [...queryKeys.executions.all, 'list', { userId }] as const,
    userList: (userId: string) => [...queryKeys.executions.all, 'user', userId] as const,
    detail: (id: string) => [...queryKeys.executions.all, 'detail', id] as const,
  },
};
