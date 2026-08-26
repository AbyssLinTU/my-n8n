'use client';

import React from 'react';

interface MetricsProps {
  prodExecutions?: number;
  failedExecutions?: number;
  failureRate?: string;
  timeSaved?: string;
  avgRunTime?: string;
}

export const OverviewMetrics: React.FC<MetricsProps> = ({
  prodExecutions = 0,
  failedExecutions = 0,
  failureRate = '0%',
  timeSaved = '--',
  avgRunTime = '0s',
}) => {
  return (
    <div className="w-full bg-[#151d18] border border-[#233128] rounded-xl grid grid-cols-2 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-[#233128] shadow-lg shadow-black/20">
      {/* 1. Prod executions */}
      <div className="p-4 flex flex-col justify-between">
        <span className="text-xs font-medium text-slate-400">
          Prod. executions
        </span>
        <span className="text-xl font-bold text-slate-100 mt-2">
          {prodExecutions}
        </span>
      </div>

      {/* 2. Failed prod executions */}
      <div className="p-4 flex flex-col justify-between">
        <span className="text-xs font-medium text-slate-400">
          Failed prod. executions
        </span>
        <span className="text-xl font-bold text-slate-100 mt-2">
          {failedExecutions}
        </span>
      </div>

      {/* 3. Failure rate */}
      <div className="p-4 flex flex-col justify-between">
        <span className="text-xs font-medium text-slate-400">
          Failure rate
        </span>
        <span className="text-xl font-bold text-slate-100 mt-2">
          {failureRate}
        </span>
      </div>

      {/* 4. Time saved */}
      <div className="p-4 flex flex-col justify-between">
        <div className="flex items-center gap-1 text-xs font-medium text-slate-400">
          <span>Time saved</span>
          <span className="text-slate-500 text-[10px]" title="Calculated based on node executions">
            ⓘ
          </span>
        </div>
        <span className="text-xl font-bold text-slate-500 mt-2">
          {timeSaved}
        </span>
      </div>

      {/* 5. Run time (avg.) */}
      <div className="p-4 flex flex-col justify-between col-span-2 md:col-span-1">
        <span className="text-xs font-medium text-slate-400">
          Run time (avg.)
        </span>
        <span className="text-xl font-bold text-slate-100 mt-2">
          {avgRunTime}
        </span>
      </div>
    </div>
  );
};
