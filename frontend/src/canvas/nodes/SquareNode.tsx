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
} from '../../components/icons';

export const iconMap: Record<string, React.ReactNode> = {
  webhook: <WebhookIcon />,
  openai: <OpenAIIcon />,
  telegram: <TelegramIcon />,
  postgres: <PostgresIcon />,
  code: <CodeIcon />,
  clock: <ClockIcon />,
  logic: <LogicIcon />,
};

export const SquareNode = ({ data, selected }: any) => {
  const isTrigger = data.isTrigger;
  const isExecuting = data.isExecuting;
  const lastStatus = data.lastStatus;

  return (
    <div
      className={`w-[95px] h-[95px] rounded-2xl bg-[#17201a] border transition-all duration-200 flex flex-col items-center justify-center gap-1.5 p-2 shadow-lg relative ${
        isExecuting
          ? 'border-[#10b981] ring-4 ring-[#10b981]/50 bg-[#1c2e23] scale-105 shadow-[0_0_20px_rgba(16,185,129,0.4)]'
          : selected
          ? 'border-[#10b981] ring-2 ring-[#10b981]/40'
          : 'border-[#27382e] hover:border-[#384e40]'
      }`}
    >
      {isExecuting && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-[#10b981] text-black font-extrabold text-[8px] font-mono px-2 py-0.5 rounded-full animate-bounce shadow z-10">
          RUNNING
        </div>
      )}

      {!isExecuting && lastStatus && (
        <span
          className={`absolute -top-1.5 -right-1.5 text-[9px] font-mono font-bold w-4.5 h-4.5 rounded-full border flex items-center justify-center shadow z-10 ${
            lastStatus === 200 || lastStatus === '200'
              ? 'bg-emerald-500 text-black border-emerald-400'
              : 'bg-amber-500 text-black border-amber-400'
          }`}
        >
          ✓
        </span>
      )}
      {!isTrigger && (
        <Handle
          type="target"
          position={Position.Left}
          className="!w-2.5 !h-2.5 !bg-[#10b981] !border-2 !border-[#111613]"
        />
      )}

      <div className="w-9 h-9 rounded-xl bg-[#111814] border border-[#233229] flex items-center justify-center shrink-0">
        {iconMap[data.iconType] || <CodeIcon />}
      </div>

      <span className="text-[11px] font-medium text-slate-200 text-center truncate max-w-full px-1">
        {data.label}
      </span>

      <Handle
        type="source"
        position={Position.Right}
        className="!w-2.5 !h-2.5 !bg-[#10b981] !border-2 !border-[#111613]"
      />
    </div>
  );
};
