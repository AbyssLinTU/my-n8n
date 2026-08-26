'use client';

import React from 'react';
import { PlusIcon } from '../icons';

interface VariablesTabProps {
  searchQuery: string;
}

export const VariablesTab: React.FC<VariablesTabProps> = ({ searchQuery }) => {
  return (
    <div className="space-y-4">
      {/* ACTIONS */}
      <div className="flex items-center justify-between">
        <div className="text-xs text-slate-400">
          Store global key-value pairs accessible across all workflows in your workspace.
        </div>

        <button className="px-3.5 py-1.5 rounded-lg bg-purple-500 hover:bg-purple-600 text-white text-xs font-semibold shadow-md shadow-purple-500/20 flex items-center gap-1.5 transition-all">
          <PlusIcon className="w-4 h-4 text-white" />
          <span>Add Variable</span>
        </button>
      </div>

      {/* EMPTY / LIST VIEW */}
      <div className="bg-[#151d18] border border-[#233128] rounded-xl p-8 text-center space-y-3 shadow-lg">
        <div className="w-10 h-10 rounded-full bg-[#1c2821] text-purple-400 flex items-center justify-center mx-auto text-base font-bold border border-purple-500/20">
          x=
        </div>
        <h4 className="text-sm font-semibold text-slate-100">
          No Variables Created
        </h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
          Create environment variables like API base URLs or secret constants to reuse them across workflow nodes.
        </p>
      </div>
    </div>
  );
};
