import { Node } from '@xyflow/react';

export type NodeTypeCategory =
  | 'trigger'
  | 'http'
  | 'agent'
  | 'code'
  | 'postgres'
  | 'telegram'
  | 'router'
  | 'transform'
  | 'crypto'
  | 'slack'
  | 'email'
  | 'delay'
  | 'merge';

export interface NodeStepParams {
  category: NodeTypeCategory;
  url: string;
  apiKey: string;
  prompt: string;
  code: string;
  payload: string;
  method: string;
  parsedInput: any;
  globalNodes?: Record<string, any>;
  nodeId?: string;
  table?: string;
  column?: string;
  value?: string;
  model?: string;
}

export interface StepResult {
  status: number | string;
  testResult: any;
}

export interface ApiNodeData {
  label?: string;
  url?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: string;
  body?: string;
  responseOutput?: any;
  status?: number | string;
  isExecuting?: boolean;
}

export interface NodeFormValues {
  label: string;
  apiKey: string;
  url: string;
  method: string;
  prompt: string;
  code: string;
  payload: string;
  table: string;
  column: string;
  value: string;
  model: string;
}
