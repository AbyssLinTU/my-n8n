'use client';

import React from 'react';
import { Workflow } from '../../types/api';
import { TrashIcon, DotsVerticalIcon } from '../icons';
import { useDeleteWorkflowMutation } from '../../hooks/useWorkflows';

interface WorkflowsTabProps {
  workflows: Workflow[];
  isLoading: boolean;
  searchQuery: string;
  onOpenCreateWorkflow: () => void;
  onOpenCanvas: (workflowId?: string) => void;
}

export const WorkflowsTab: React.FC<WorkflowsTabProps> = ({
  workflows,
  isLoading,
  searchQuery,
  onOpenCreateWorkflow,
  onOpenCanvas,
}) => {
  const deleteWorkflowMutation = useDeleteWorkflowMutation();

  const filteredWorkflows = workflows.filter((wf) => {
    return (
      wf.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wf.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this workflow?')) {
      deleteWorkflowMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-4">
      {/* LOADING SKELETON */}
      {isLoading && (
        <div className="space-y-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-[#151d18] border border-[#233128] rounded-xl px-4 py-4 h-16 animate-pulse flex items-center justify-between"
            >
              <div className="h-4 bg-[#233128] rounded w-1/3" />
              <div className="h-4 bg-[#233128] rounded w-20" />
            </div>
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {!isLoading && filteredWorkflows.length === 0 && (
        <div className="p-10 rounded-xl bg-[#151d18] border border-dashed border-[#27382e] text-center max-w-lg mx-auto my-6 space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-full bg-[#ff5c35]/15 text-[#ff5c35] flex items-center justify-center mx-auto border border-[#ff5c35]/30 text-xl">
            ⚡
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-100">No Workflows Found</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Create your first automated workflow to trigger, execute, and connect your services seamlessly.
            </p>
          </div>
          <button
            onClick={onOpenCreateWorkflow}
            className="px-4 py-2 rounded-lg bg-[#ff5c35] hover:bg-[#e04b27] text-xs font-semibold text-white transition-all shadow-md shadow-[#ff5c35]/20 inline-flex items-center gap-1.5"
          >
            <span>+ Create First Workflow</span>
          </button>
        </div>
      )}

      {/* WORKFLOW ITEMS LIST */}
      {!isLoading && filteredWorkflows.length > 0 && (
        <div className="space-y-2">
          {filteredWorkflows.map((wf) => {

          const nodeCount = (wf.content as any)?.nodes?.length || 2;
          const formattedDate = new Date(wf.createdAt).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
          });

          return (
            <div
              key={wf.id}
              onClick={() => onOpenCanvas(wf.id)}
              className="bg-[#151d18] border border-[#233128] hover:border-[#27382e] rounded-xl px-4 py-3 flex items-center justify-between shadow-md hover:shadow-lg transition-all cursor-pointer group"
            >
              {/* LEFT: TITLE, ID & DATES */}
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-slate-100 group-hover:text-[#ff5c35] transition-colors">
                    {wf.title}
                  </h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#111613] text-slate-400 border border-[#233128]">
                    ID: {wf.id.length > 12 ? `${wf.id.substring(0, 10)}...` : wf.id}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Last updated {new Date(wf.updatedAt || wf.createdAt).toLocaleDateString()} | Created {formattedDate}
                </div>
              </div>

              {/* RIGHT: BADGES & MENU */}
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#1c2821] text-slate-300 text-xs font-medium border border-[#27382e] flex items-center gap-1.5">
                  <span className="text-slate-400">🔗</span>
                  <span>{nodeCount} nodes</span>
                </span>

                <div className="flex items-center gap-1 pl-2">
                  <button
                    onClick={(e) => handleDelete(wf.id, e)}
                    title="Delete workflow"
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                  >
                    <TrashIcon className="w-4 h-4 text-rose-400" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    className="p-1.5 rounded-lg hover:bg-[#1c2821] text-slate-400 transition-colors"
                  >
                    <DotsVerticalIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}

      {/* FOOTER PAGINATION */}
      {!isLoading && filteredWorkflows.length > 0 && (
        <div className="flex items-center justify-between text-xs text-slate-400 pt-4">
          <div>Total {filteredWorkflows.length}</div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <button className="w-6 h-6 rounded-md border border-[#233128] text-slate-400 flex items-center justify-center hover:bg-[#1c2821] transition-colors">
                ‹
              </button>
              <span className="w-6 h-6 rounded-md bg-[#ff5c35]/15 text-[#ff5c35] font-semibold flex items-center justify-center border border-[#ff5c35]/30">
                1
              </span>
              <button className="w-6 h-6 rounded-md border border-[#233128] text-slate-400 flex items-center justify-center hover:bg-[#1c2821] transition-colors">
                ›
              </button>
            </div>

            <div className="flex items-center gap-1 border border-[#233128] rounded-md px-2 py-1 bg-[#151d18]">
              <span>50/page</span>
              <span className="text-[10px]">∨</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
