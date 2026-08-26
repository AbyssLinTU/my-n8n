import React from 'react';
import { Handle, Position } from '@xyflow/react';
import { OpenAIIcon } from '../../components/icons';

export const AgentNode = ({ data, selected }: any) => {
  const isExecuting = data.isExecuting;
  const lastStatus = data.lastStatus;

  return (
    <div
      className={`w-[230px] rounded-xl p-3.5 bg-[#17201a] border transition-all duration-200 shadow-lg relative ${
        isExecuting
          ? 'border-[#10b981] ring-4 ring-[#10b981]/50 bg-[#1c2e23] scale-[1.02] shadow-[0_0_20px_rgba(16,185,129,0.4)]'
          : selected
          ? 'border-[#10b981] ring-2 ring-[#10b981]/40'
          : 'border-[#27382e] hover:border-[#384e40]'
      }`}
    >
      {isExecuting && (
        <div className="absolute -top-2 right-3 bg-[#10b981] text-black font-extrabold text-[8px] font-mono px-2 py-0.5 rounded-full animate-bounce shadow z-10">
          EXECUTING...
        </div>
      )}

      {!isExecuting && lastStatus && (
        <span
          className="absolute -top-1.5 -right-1.5 text-[9px] font-mono font-bold w-4.5 h-4.5 rounded-full border bg-emerald-500 text-black border-emerald-400 flex items-center justify-center shadow z-10"
        >
          ✓
        </span>
      )}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2.5 !h-2.5 !bg-[#10b981] !border-2 !border-[#111613]"
      />

      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#111814] border border-[#233229] flex items-center justify-center shrink-0">
          <OpenAIIcon />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-mono tracking-wider text-[#10b981] uppercase font-semibold">
            AI AGENT
          </div>
          <h3 className="text-xs font-semibold text-slate-100 truncate">{data.label}</h3>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-2.5 !h-2.5 !bg-[#10b981] !border-2 !border-[#111613]"
      />
    </div>
  );
};
