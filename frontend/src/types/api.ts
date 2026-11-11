export interface User {
  id: string;
  email: string;
  name?: string | null;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface Workflow {
  id: string;
  userId: string;
  title: string;
  content: Record<string, any> | any[];
  createdAt: string;
  updatedAt: string;
}

export interface Credential {
  id: string;
  userId: string;
  name: string;
  content: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Execution {
  id: string;
  userId: string;
  workflowId: string;
  status: string;
  usedByTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  name?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RefreshPayload {
  refreshToken?: string;
}

export interface LogoutPayload {
  refreshToken?: string;
}

export interface CreateUserPayload {
  email: string;
  password: string;
  name?: string;
  role?: string;
}

export interface UpdateUserPayload {
  email?: string;
  password?: string;
  name?: string;
  role?: string;
}

export interface CreateWorkflowPayload {
  userId: string;
  title: string;
  content: Record<string, any> | any[];
}

export interface UpdateWorkflowPayload {
  title?: string;
  content?: Record<string, any> | any[];
  userId?: string;
}

export interface CreateCredentialPayload {
  userId: string;
  name: string;
  content: Record<string, any>;
}

export interface UpdateCredentialPayload {
  name?: string;
  content?: Record<string, any>;
  userId?: string;
}

export interface CreateExecutionPayload {
  userId: string;
  workflowId: string;
  status: string;
  usedByTime: string | Date;
}

export interface UpdateExecutionPayload {
  status?: string;
  usedByTime?: string | Date;
  workflowId?: string;
  userId?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface AuthResponseData {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

export interface AuthResponse {
  message: string;
  data: AuthResponseData;
}

export interface RefreshTokenResponseData {
  accessToken: string;
  refreshToken?: string;
}

export interface RefreshTokenResponse {
  message: string;
  data: RefreshTokenResponseData;
}

export interface RunNodeStepPayload {
  category: string;
  url?: string;
  apiKey?: string;
  prompt?: string;
  code?: string;
  payload?: string;
  method?: string;
  inputContext?: any;
  globalNodes?: Record<string, any>;
  table?: string;
  column?: string;
  value?: string;
  model?: string;
}

export interface RunNodeStepResponse {
  status: number;
  result: any;
}
