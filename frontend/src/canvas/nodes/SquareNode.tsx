import React from 'react';
import { Handle, Position } from '@xyflow/react';
import {
  WebhookIcon,
  OpenAIIcon,
  TelegramIcon,
  PostgresIcon,
  CodeIcon,
  ClockIcon,
  LogicIcon,
  GlobeIcon,
  MailIcon,
  LockIcon,
  VariableIcon,
  DataTablesIcon,
} from '../../components/icons';

export const iconMap: Record<string, React.ReactNode> = {
  webhook: <WebhookIcon />,
  openai: <OpenAIIcon />,
  telegram: <TelegramIcon />,
  postgres: <PostgresIcon />,
  code: <CodeIcon />,
  clock: <ClockIcon />,
  logic: <LogicIcon />,
  globe: <GlobeIcon />,
  http: <GlobeIcon />,
  mail: <MailIcon />,
  email: <MailIcon />,
  crypto: <LockIcon />,
  transform: <VariableIcon />,
  merge: <DataTablesIcon />,
  slack: <WebhookIcon />,
};

export const SquareNode = ({ data, selected }: any) => {
  const isTrigger = data.isTrigger;
  const isExecuting = data.isExecuting;
  const lastStatus = data.lastStatus;
  const hasCachedOutput = data.lastResult !== undefined;
  const isSuccess = Number(lastStatus) >= 200 && Number(lastStatus) < 300;
  const isRouter =
    data.nodeType === 'router' ||
    data.iconType === 'logic' ||
    String(data.label || '').toLowerCase().includes('router');

  return (
    <div
      className={`w-[110px] h-[110px] rounded-xl bg-surface-1 border transition-all duration-200 flex flex-col items-center justify-center gap-2 p-2 shadow-md relative ${
        isExecuting
          ? 'border-accent shadow-glow motion-safe:animate-pulse'
          : selected
          ? 'border-accent ring-2 ring-accent/40'
          : 'border-border hover:border-border-strong'
      }`}
    >
      {isExecuting && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-accent text-bg font-bold text-[10px] font-mono px-2 py-0.5 rounded-full shadow-sm z-10">
          RUNNING
        </div>
      )}

      {!isExecuting && lastStatus && (
        <span
          title={`Status ${lastStatus}`}
          className={`absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center shadow-sm z-10 text-bg ${
            isSuccess ? 'bg-success' : 'bg-danger'
          }`}
        >
          <svg
            className="w-3 h-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {isSuccess ? <polyline points="20 6 9 17 4 12" /> : <path d="M18 6 6 18M6 6l12 12" />}
          </svg>
        </span>
      )}

      {hasCachedOutput && !isExecuting && (
        <span
          title="Cached output available"
          className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-bg z-10"
        />
      )}

      {!isTrigger && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-2.5 !h-2.5 !bg-accent !border-2 !border-bg"
        />
      )}

      <div className="w-9 h-9 rounded-xl bg-bg border border-border flex items-center justify-center shrink-0">
        {iconMap[data.iconType] || <CodeIcon />}
      </div>

      <span className="text-[11px] font-medium text-slate-200 text-center truncate max-w-full px-1">
        {data.label}
      </span>

      {isRouter ? (
        <>
          <div className="absolute right-1 top-[32%] -translate-y-1/2 pointer-events-none">
            <span className="text-[8px] font-mono font-bold text-emerald-400">T</span>
          </div>
          <Handle
            id="true"
            type="source"
            position={Position.Right}
            style={{ top: '32%' }}
            className="!w-2.5 !h-2.5 !bg-emerald-400 !border-2 !border-bg"
          />
          <div className="absolute right-1 top-[72%] -translate-y-1/2 pointer-events-none">
            <span className="text-[8px] font-mono font-bold text-rose-400">F</span>
          </div>
          <Handle
            id="false"
            type="source"
            position={Position.Right}
            style={{ top: '72%' }}
            className="!w-2.5 !h-2.5 !bg-rose-400 !border-2 !border-bg"
          />
        </>
      ) : (
        <Handle
          type="source"
          position={Position.Right}
          className="!w-2.5 !h-2.5 !bg-accent !border-2 !border-bg"
        />
      )}
    </div>
  );
};