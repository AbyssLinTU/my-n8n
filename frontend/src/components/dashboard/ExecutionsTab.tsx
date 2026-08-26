'use client';
import React, { useState } from 'react';
import { Execution } from '../../types/api';
import {
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  RefreshIcon,
  WorkflowIcon,
  TrashIcon,
} from '../icons';
import { useDeleteExecutionMutation } from '../../hooks/useExecutions';

interface ExecutionsTabProps {
  executions: Execution[];
  isLoading: boolean;
  searchQuery: string;
}

export const ExecutionsTab: React.FC<ExecutionsTabProps> = ({
  executions,
  isLoading,
  searchQuery,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'success' | 'failed' | 'running'>('all');
  const [selectedExecution, setSelectedExecution] = useState<Execution | null>(null);

  const deleteExecutionMutation = useDeleteExecutionMutation();

  const filteredExecutions = executions.filter((exec) => {
    const matchesSearch =
      exec.workflowId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exec.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || exec.status.toLowerCase() === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this execution log?')) {
      deleteExecutionMutation.mutate(id);
    }
  };

  const renderStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'success') {
      return (
        <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold flex items-center gap-1.5 w-fit">
          <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400" />
          Success
        </span>
      );
    }
    if (s === 'failed' || s === 'error') {
      return (
        <span className="px-2.5 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold flex items-center gap-1.5 w-fit">
          <XCircleIcon className="w-3.5 h-3.5 text-rose-400" />
          Failed
        </span>
      );
    }
    return (
      <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold flex items-center gap-1.5 w-fit">
        <RefreshIcon className="w-3.5 h-3.5 text-amber-400 animate-spin" />
        Running
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* FILTER BUTTONS */}
      <div className="flex items-center justify-between pb-2">
        <div className="flex items-center rounded-lg bg-[#151d18] p-1 border border-[#233128] text-xs">
          {(['all', 'success', 'failed', 'running'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3 py-1 rounded-md capitalize font-medium transition-colors ${
                filterStatus === status
                  ? 'bg-[#1c2821] text-emerald-400 shadow-sm border border-[#27382e]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400">
          Showing {filteredExecutions.length} execution logs
        </div>
      </div>

      {/* EXECUTIONS TABLE */}
      <div className="rounded-xl bg-[#151d18] border border-[#233128] overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-[#111613] border-b border-[#233128] text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-6">Status</th>
                <th className="py-3.5 px-6">Workflow ID / Name</th>
                <th className="py-3.5 px-6">Execution ID</th>
                <th className="py-3.5 px-6">Duration</th>
                <th className="py-3.5 px-6">Started At</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#233128]">
              {isLoading ? (
                [1, 2, 3].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={6} className="py-4 px-6">
                      <div className="h-4 bg-[#233128] rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : filteredExecutions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No execution logs found for the selected filter.
                  </td>
                </tr>
              ) : (
                filteredExecutions.map((exec) => (
                  <tr
                    key={exec.id}
                    onClick={() => setSelectedExecution(exec)}
                    className="hover:bg-[#1a241f] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-6">{renderStatusBadge(exec.status)}</td>
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-2 font-medium text-slate-100">
                        <WorkflowIcon className="w-4 h-4 text-[#10b981]" />
                        <span>{exec.workflowId}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-6 font-mono text-slate-400">{exec.id}</td>
                    <td className="py-3.5 px-6 font-medium text-emerald-400">
                      {exec.usedByTime || '350ms'}
                    </td>
                    <td className="py-3.5 px-6 text-slate-400">
                      {new Date(exec.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedExecution(exec);
                          }}
                          className="px-2.5 py-1 rounded-md bg-[#1c2821] hover:bg-[#24332a] border border-[#27382e] text-slate-300 font-medium transition-colors"
                        >
                          View Log
                        </button>
                        <button
                          onClick={(e) => handleDelete(exec.id, e)}
                          title="Delete log"
                          className="p-1.5 rounded-md hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                        >
                          <TrashIcon className="w-4 h-4 text-rose-400" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* DETAIL MODAL */}
      {selectedExecution && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl bg-[#151d18] border border-[#27382e] rounded-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-[#233128] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ClockIcon className="w-5 h-5 text-[#10b981]" />
                <h3 className="text-base font-semibold text-slate-100">Execution Details</h3>
              </div>
              <button
                onClick={() => setSelectedExecution(null)}
                className="text-slate-400 hover:text-slate-200 text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4 bg-[#111613] p-4 rounded-lg border border-[#233128]">
                <div>
                  <span className="text-slate-400 font-medium">Execution ID:</span>
                  <div className="text-slate-200 font-mono mt-0.5">{selectedExecution.id}</div>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Status:</span>
                  <div className="mt-0.5">{renderStatusBadge(selectedExecution.status)}</div>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Duration:</span>
                  <div className="text-emerald-400 font-semibold mt-0.5">
                    {selectedExecution.usedByTime || '350ms'}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Started At:</span>
                  <div className="text-slate-200 mt-0.5">
                    {new Date(selectedExecution.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>

              <div>
                <span className="text-slate-300 font-semibold mb-1.5 block">Execution Output Logs</span>
                <pre className="p-4 rounded-lg bg-[#0d120f] border border-[#233128] font-mono text-[11px] text-emerald-400 overflow-x-auto leading-relaxed">
                  {`[INFO] 15:42:01.002 - Workflow execution started (Trigger: Webhook)
[INFO] 15:42:01.120 - Executing node: "Google OAuth Auth Check"
[INFO] 15:42:01.285 - Auth token validated successfully.
[INFO] 15:42:01.390 - Node "Payload Formatter" processed 1 records.
[SUCCESS] 15:42:01.420 - Workflow finished successfully with exit code 0.`}
                </pre>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#233128] flex justify-end">
              <button
                onClick={() => setSelectedExecution(null)}
                className="px-4 py-2 rounded-lg bg-[#1c2821] hover:bg-[#24332a] text-xs font-medium text-slate-300 border border-[#27382e]"
              >
                Close Log
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
