import React from 'react';
import { NodeTypeCategory } from '../../utils/nodeRunner';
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
} from '../../../components/icons';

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
        return 'Router / IF Condition Settings';
      case 'telegram':
        return 'Telegram Bot Settings';
      case 'postgres':
        return 'PostgreSQL Database Settings';
      case 'code':
        return 'Code Script Settings';
      case 'agent':
        return 'AI Agent Node Settings';
      case 'trigger':
        return 'Trigger Source Settings';
      case 'transform':
        return 'Transform Data Settings';
      case 'crypto':
        return 'Cryptography Node Settings';
      case 'slack':
        return 'Slack Integration Settings';
      case 'email':
        return 'Email Dispatch Settings';
      case 'delay':
        return 'Wait / Delay Timer Settings';
      case 'merge':
        return 'Branch Merge Settings';
      case 'http':
      default:
        return 'HTTP API Node Settings';
    }
  };

  const getBadgeIcon = () => {
    switch (category) {
      case 'router':
        return <LogicIcon className="w-4 h-4 text-blue-400" />;
      case 'telegram':
        return <TelegramIcon className="w-4 h-4 text-cyan-400" />;
      case 'postgres':
        return <PostgresIcon className="w-4 h-4 text-amber-400" />;
      case 'code':
        return <CodeIcon className="w-4 h-4 text-purple-400" />;
      case 'agent':
        return <OpenAIIcon className="w-4 h-4 text-emerald-400" />;
      case 'trigger':
        return <ClockIcon className="w-4 h-4 text-emerald-400" />;
      case 'transform':
        return <VariableIcon className="w-4 h-4 text-indigo-400" />;
      case 'crypto':
        return <LockIcon className="w-4 h-4 text-rose-400" />;
      case 'slack':
        return <WebhookIcon className="w-4 h-4 text-teal-400" />;
      case 'email':
        return <MailIcon />;
      case 'delay':
        return <ClockIcon className="w-4 h-4 text-yellow-400" />;
      case 'merge':
        return <DataTablesIcon className="w-4 h-4 text-orange-400" />;
      case 'http':
      default:
        return <GlobeIcon className="w-4 h-4 text-emerald-400" />;
    }
  };

  const getBadgeColor = () => {
    switch (category) {
      case 'code':
        return 'bg-purple-500/15 border-purple-500/30 text-purple-400';
      case 'agent':
        return 'bg-emerald-500/15 border-emerald-500/30 text-accent';
      case 'postgres':
        return 'bg-amber-500/15 border-amber-500/30 text-amber-400';
      case 'telegram':
        return 'bg-cyan-500/15 border-cyan-500/30 text-cyan-400';
      case 'crypto':
        return 'bg-rose-500/15 border-rose-500/30 text-rose-400';
      case 'router':
        return 'bg-blue-500/15 border-blue-500/30 text-blue-400';
      case 'transform':
        return 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400';
      default:
        return 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400';
    }
  };

  return (
    <div className="px-6 py-3.5 bg-bg border-b border-border flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <div
          className={`w-8 h-8 rounded-xl border flex items-center justify-center font-bold text-sm ${getBadgeColor()}`}
        >
          {getBadgeIcon()}
        </div>
        <div>
          <span className="text-[10px] font-mono tracking-wider text-accent uppercase font-semibold block">
            {getBadgeTitle()}
          </span>
          <h2 className="text-sm font-semibold text-slate-100">{label || nodeId}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onSave}
          className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-xs font-semibold text-black transition-all shadow-md shadow-accent/20"
        >
          Save Configuration
        </button>
        <button
          onClick={onSave}
          className="p-1.5 rounded-lg hover:bg-surface-2 text-slate-400 hover:text-white transition-colors"
          title="Save and Close"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
    </div>
  );
};