'use client';

import React from 'react';
import { PlusIcon } from '../icons';

interface DataTablesTabProps {
  searchQuery: string;
}

export const DataTablesTab: React.FC<DataTablesTabProps> = ({ searchQuery }) => {
  return (
    <div className="space-y-4">
      {/* ACTIONS */}
      <div className="flex items-center justify-between">
        <div className="text-xs text-slate-400">
          Internal storage tables to persist structured relational data between workflow runs.
        </div>

        <button className="px-3.5 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-black text-xs font-semibold shadow-md shadow-accent/20 flex items-center gap-1.5 transition-all">
          <PlusIcon className="w-4 h-4 text-black" />
          <span>New Data Table</span>
        </button>
      </div>

      {/* EMPTY / LIST VIEW */}
      <div className="bg-surface-1 border border-border rounded-xl p-8 text-center space-y-3 shadow-lg">
        <div className="w-10 h-10 rounded-full bg-surface-2 text-accent flex items-center justify-center mx-auto text-base font-bold border border-accent/20">
          📊
        </div>
        <h4 className="text-sm font-semibold text-slate-100">
          No Data Tables Created
        </h4>
        <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
          Create structured tables to store customer leads, log events, or cache data directly inside n8n.
        </p>
      </div>
    </div>
  );
};
