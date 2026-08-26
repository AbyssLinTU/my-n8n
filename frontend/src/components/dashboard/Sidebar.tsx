'use client';

import React from 'react';
import {
  HomeIcon,
  TemplatesIcon,
  InsightsIcon,
  HelpIcon,
  SettingsIcon,
  PlusIcon,
} from '../icons';

export type TabType = 'overview' | 'workflows' | 'credentials' | 'executions' | 'variables' | 'datatables' | 'canvas';

interface SidebarProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  onOpenCreateWorkflow: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onOpenCreateWorkflow,
}) => {
  return (
    <aside className="w-56 h-screen bg-[#111613] border-r border-[#233128] flex flex-col justify-between select-none font-sans text-xs shrink-0">
      {/* TOP BRAND & PRIMARY OVERVIEW LINK */}
      <div>
        {/* BRAND HEADER */}
        <div className="h-14 px-4 border-b border-[#233128] flex items-center justify-between">
          <div
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#ff5c35] to-[#d8431f] text-white flex items-center justify-center font-bold text-xs shadow-md shadow-[#ff5c35]/20 group-hover:scale-105 transition-transform">
              n8n
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-100 text-sm tracking-tight leading-none group-hover:text-emerald-400 transition-colors">
                Workplace
              </span>
              <span className="text-[10px] text-slate-500 font-mono mt-0.5">v1.0.0 • Pro</span>
            </div>
          </div>

          <button
            onClick={onOpenCreateWorkflow}
            title="Create Workflow"
            className="p-1.5 rounded-lg bg-[#10b981]/10 hover:bg-[#10b981]/20 text-[#10b981] border border-[#10b981]/30 transition-colors"
          >
            <PlusIcon className="w-4 h-4" />
          </button>
        </div>

        {/* PRIMARY OVERVIEW LINK */}
        <div className="p-3 space-y-1">
          <div className="px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            Workspace
          </div>

          <button
            onClick={() => setActiveTab('overview')}
            className="w-full px-3 py-2.5 rounded-lg font-medium flex items-center justify-between transition-all duration-150 bg-[#151d18] text-white border border-[#27382e] shadow-sm shadow-emerald-950/20 font-semibold"
          >
            <div className="flex items-center gap-3">
              <HomeIcon className="w-4 h-4 text-[#10b981]" />
              <span className="text-xs">Overview</span>
            </div>
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] shadow-xs shadow-[#10b981]" />
          </button>
        </div>
      </div>

      {/* SECONDARY UTILITY NAVIGATION */}
      <div className="p-3 border-t border-[#233128] space-y-1">
        <button className="w-full px-3 py-2.5 rounded-lg font-medium text-slate-400 hover:bg-[#151d18] hover:text-slate-200 flex items-center gap-3 transition-colors">
          <TemplatesIcon className="w-4 h-4 text-slate-500" />
          <span>Templates</span>
        </button>

        <button className="w-full px-3 py-2.5 rounded-lg font-medium text-slate-400 hover:bg-[#151d18] hover:text-slate-200 flex items-center gap-3 transition-colors">
          <InsightsIcon className="w-4 h-4 text-slate-500" />
          <span>Insights</span>
        </button>

        <button className="w-full px-3 py-2.5 rounded-lg font-medium text-slate-400 hover:bg-[#151d18] hover:text-slate-200 flex items-center justify-between transition-colors">
          <div className="flex items-center gap-3">
            <HelpIcon className="w-4 h-4 text-slate-500" />
            <span>Help & Docs</span>
          </div>
          <span className="text-slate-600 text-[10px]">›</span>
        </button>

        <button className="w-full px-3 py-2.5 rounded-lg font-medium text-slate-400 hover:bg-[#151d18] hover:text-slate-200 flex items-center justify-between transition-colors">
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-4 h-4 text-slate-500" />
            <span>Settings</span>
          </div>
          <span className="text-slate-600 text-[10px]">›</span>
        </button>
      </div>
    </aside>
  );
};
