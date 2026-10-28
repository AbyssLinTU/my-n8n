import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { OpenAIIcon } from '../../components/icons';

export const AgentNode = ({ data, selected }: any) => {
  const isExecuting = data.isExecuting;
  const lastStatus = data.lastStatus;
  const hasCachedOutput = data.lastResult !== undefined;

  return (
    <div
      className={`w-[230px] rounded-xl p-3.5 bg-surface-1 border transition-all duration-200 shadow-lg relative ${
        isExecuting
          ? 'border-accent ring-4 ring-accent/50 bg-surface-2 scale-[1.02] shadow-[0_0_20px_rgba(16,185,129,0.4)]'
          : selected
          ? 'border-accent ring-2 ring-accent/40'
          : 'border-border-strong hover:border-border-strong'
      }`}
    >
      {isExecuting && (
        <div className="absolute -top-2 right-3 bg-accent text-black font-extrabold text-[8px] font-mono px-2 py-0.5 rounded-full animate-bounce shadow z-10">
          EXECUTING...
        </div>
      )}

      {!isExecuting && lastStatus && (
        <span
          className="absolute -top-1.5 -right-1.5 text-[9px] font-mono font-bold w-4.5 h-4.5 rounded-full border bg-emerald-500 text-black border-emerald-400 flex items-center justify-center shadow z-10"
        >
          <svg
            className="w-2.5 h-2.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      )}

      {hasCachedOutput && !isExecuting && (
        <span
          title="Cached output available"
          className="absolute bottom-2 right-2 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-surface-1 z-10"
        />
      )}

      <Handle
        type="target"
        position={Position.Left}
        className="!w-2.5 !h-2.5 !bg-accent !border-2 !border-bg"
      />

      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-bg border border-border flex items-center justify-center shrink-0">
          <OpenAIIcon />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-mono tracking-wider text-accent uppercase font-semibold">
            AI AGENT
          </div>
          <h3 className="text-xs font-semibold text-slate-100 truncate">{data.label}</h3>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-2.5 !h-2.5 !bg-accent !border-2 !border-bg"
      />
    </div>
  );
};