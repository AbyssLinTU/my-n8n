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

  return (
    <div
      className={`w-[90px] h-[90px] rounded-2xl bg-[#17201a] border transition-all duration-150 flex flex-col items-center justify-center gap-1.5 p-2 shadow-lg relative ${
        selected
          ? 'border-[#10b981] ring-2 ring-[#10b981]/40'
          : 'border-[#27382e] hover:border-[#384e40]'
      }`}
    >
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
