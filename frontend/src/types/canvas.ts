import { Node } from '@xyflow/react';

export type NodeTypeCategory = 'telegram' | 'router' | 'code' | 'postgres' | 'agent' | 'trigger' | 'http';

export interface NodeStepParams {
  category: NodeTypeCategory;
  url: string;
  apiKey: string;
  prompt: string;
  code: string;
  payload: string;
  method: string;
  parsedInput: any;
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
}
