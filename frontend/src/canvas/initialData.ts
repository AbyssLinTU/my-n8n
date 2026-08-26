import { Node, Edge, MarkerType } from '@xyflow/react';

export const initialNodes: Node[] = [
  {
    id: 'n-webhook',
    type: 'squareNode',
    position: { x: 80, y: 180 },
    data: {
      label: 'Webhook',
      iconType: 'webhook',
      isTrigger: true,
    },
  },
  {
    id: 'n-agent',
    type: 'agentNode',
    position: { x: 260, y: 172 },
    data: {
      label: 'GPT-4o Agent',
    },
  },
  {
    id: 'n-if',
    type: 'squareNode',
    position: { x: 570, y: 180 },
    data: {
      label: 'Router',
      iconType: 'logic',
    },
  },
  {
    id: 'n-telegram',
    type: 'squareNode',
    position: { x: 750, y: 110 },
    data: {
      label: 'Telegram',
      iconType: 'telegram',
    },
  },
  {
    id: 'n-postgres',
    type: 'squareNode',
    position: { x: 750, y: 250 },
    data: {
      label: 'PostgreSQL',
      iconType: 'postgres',
    },
  },
];

export const initialEdges: Edge[] = [
  {
    id: 'e1',
    source: 'n-webhook',
    target: 'n-agent',
    style: { stroke: '#2e3e34', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
  },
  {
    id: 'e2',
    source: 'n-agent',
    target: 'n-if',
    style: { stroke: '#2e3e34', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
  },
  {
    id: 'e3',
    source: 'n-if',
    target: 'n-telegram',
    style: { stroke: '#10b981', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
  },
  {
    id: 'e4',
    source: 'n-if',
    target: 'n-postgres',
    style: { stroke: '#2e3e34', strokeWidth: 2 },
    markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
  },
];

export const nodePresets = [
  {
    label: 'Cron Schedule',
    type: 'squareNode',
    iconType: 'clock',
    nodeType: 'trigger',
    isTrigger: true,
  },
  {
    label: 'HTTP Request',
    type: 'apiRequestNode',
    iconType: 'globe',
    nodeType: 'http',
  },
  {
    label: 'Code Script',
    type: 'squareNode',
    iconType: 'code',
    nodeType: 'code',
  },
  {
    label: 'AI Agent',
    type: 'agentNode',
    iconType: 'openai',
    nodeType: 'agent',
  },
  {
    label: 'Telegram Bot',
    type: 'squareNode',
    iconType: 'telegram',
    nodeType: 'telegram',
  },
  {
    label: 'PostgreSQL',
    type: 'squareNode',
    iconType: 'postgres',
    nodeType: 'postgres',
  },
  {
    label: 'Router / IF Condition',
    type: 'squareNode',
    iconType: 'logic',
    nodeType: 'router',
  },
];
