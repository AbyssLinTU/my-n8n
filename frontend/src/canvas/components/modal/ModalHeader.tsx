import React from 'react';
import { NodeTypeCategory } from '../../utils/nodeRunner';

interface ModalHeaderProps {
  category: NodeTypeCategory;
  label: string;
  nodeId: string;
  onSave: () => void;
}

export const ModalHeader: React.FC<ModalHeaderProps> = ({ category, label, nodeId, onSave }) => {
  const getBadgeTitle = () => {
    switch (category) {
      case 'router':
        return 'Router / IF Logic Settings';
      case 'telegram':
        return 'Telegram Bot Node Settings';
      case 'postgres':
        return 'PostgreSQL Database Settings';
      case 'code':
        return 'Code Script Settings';
      case 'agent':
        return 'AI Agent Node Settings';
      case 'trigger':
        return 'Trigger Node Settings';
      case 'http':
      default:
        return 'HTTP API Node Settings';
    }
  };

  const getBadgeIcon = () => {
    switch (category) {
      case 'router':
        return '🔀';
      case 'telegram':
        return '✈️';
      case 'postgres':
        return '🐘';
      case 'code':
        return '💻';
      case 'agent':
        return '🤖';
      case 'trigger':
        return '⚡';
      case 'http':
      default:
        return '🌐';
    }
  };

  return (
    <div className="px-6 py-3.5 bg-[#0d120f] border-b border-[#233229] flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-xl border flex items-center justify-center font-bold text-sm ${
            category === 'code'
              ? 'bg-purple-500/15 border-purple-500/30 text-purple-400'
              : category === 'agent'
              ? 'bg-emerald-500/15 border-emerald-500/30 text-[#10b981]'
              : 'bg-blue-500/15 border-blue-500/30 text-blue-400'
          }`}
        >
          {getBadgeIcon()}
        </div>
        <div>
          <span className="text-[10px] font-mono tracking-wider text-[#10b981] uppercase font-semibold block">
            {getBadgeTitle()}
          </span>
          <h2 className="text-sm font-semibold text-slate-100">{label || nodeId}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onSave}
          className="px-4 py-1.5 rounded-lg bg-[#ff5c35] hover:bg-[#e04b27] text-xs font-semibold text-white transition-all shadow-md shadow-[#ff5c35]/20"
        >
          Save Configuration
        </button>
        <button
          onClick={onSave}
          className="p-1.5 rounded-lg hover:bg-[#233229] text-slate-400 hover:text-white transition-colors text-sm"
          title="Save & Close"
        >
          ✕
        </button>
      </div>
    </div>
  );
};
