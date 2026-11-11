'use client';

import React, { useState } from 'react';
import { Workflow } from '../../types/api';
import { TrashIcon, CopyIcon, PlayIcon } from '../icons';
import { ActionMenu, ConfirmDialog } from '../ui';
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
  const [pendingDelete, setPendingDelete] = useState<Workflow | null>(null);

  const filteredWorkflows = workflows.filter((wf) => {
    return (
      wf.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      wf.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const requestDelete = (wf: Workflow, e: React.MouseEvent) => {
    e.stopPropagation();
    setPendingDelete(wf);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    deleteWorkflowMutation.mutate(pendingDelete.id, {
      onSettled: () => setPendingDelete(null),
    });
  };

  const copyId = (id: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(id).catch(() => undefined);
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
              className="bg-surface-1 border border-border rounded-xl px-4 py-4 h-16 animate-pulse flex items-center justify-between"
            >
              <div className="h-4 bg-border rounded w-1/3" />
              <div className="h-4 bg-border rounded w-20" />
            </div>
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {!isLoading && filteredWorkflows.length === 0 && (
        <div className="p-10 rounded-xl bg-surface-1 border border-dashed border-border-strong text-center max-w-lg mx-auto my-6 space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-full bg-accent/15 text-accent flex items-center justify-center mx-auto border border-accent/30 text-xl">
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
            className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-xs font-semibold text-white transition-all shadow-md shadow-accent/20 inline-flex items-center gap-1.5"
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
              className="bg-surface-1 border border-border hover:border-border-strong rounded-xl px-4 py-3 flex items-center justify-between shadow-md hover:shadow-lg transition-all cursor-pointer group"
            >
              {/* LEFT: TITLE, ID & DATES */}
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold text-slate-100 group-hover:text-accent transition-colors">
                    {wf.title}
                  </h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-bg text-slate-400 border border-border">
                    ID: {wf.id.length > 12 ? `${wf.id.substring(0, 10)}...` : wf.id}
                  </span>
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  Last updated {new Date(wf.updatedAt || wf.createdAt).toLocaleDateString()} | Created {formattedDate}
                </div>
              </div>

              {/* RIGHT: BADGES & MENU */}
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-surface-2 text-slate-300 text-xs font-medium border border-border-strong flex items-center gap-1.5">
                  <span className="text-slate-400">🔗</span>
                  <span>{nodeCount} nodes</span>
                </span>

                <div className="flex items-center gap-1 pl-2">
                  <button
                    type="button"
                    onClick={(e) => requestDelete(wf, e)}
                    title="Delete workflow"
                    aria-label="Delete workflow"
                    className="p-1.5 rounded-md text-muted hover:bg-danger/10 hover:text-danger transition-colors"
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>

                  <ActionMenu
                    label="Workflow actions"
                    items={[
                      {
                        label: 'Open in editor',
                        icon: <PlayIcon className="w-3.5 h-3.5" />,
                        onSelect: () => onOpenCanvas(wf.id),
                      },
                      {
                        label: 'Copy ID',
                        icon: <CopyIcon className="w-3.5 h-3.5" />,
                        onSelect: () => copyId(wf.id),
                      },
                      {
                        label: 'Delete',
                        tone: 'danger',
                        icon: <TrashIcon className="w-3.5 h-3.5" />,
                        onSelect: () => setPendingDelete(wf),
                      },
                    ]}
                  />
                </div>
              </div>
            </div>
          );
        })}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        tone="danger"
        title="Delete workflow?"
        description={
          pendingDelete
            ? `"${pendingDelete.title}" and its execution history will be removed. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete workflow"
        isPending={deleteWorkflowMutation.isPending}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      {/* FOOTER PAGINATION */}
      {!isLoading && filteredWorkflows.length > 0 && (
        <div className="flex items-center justify-between text-xs text-slate-400 pt-4">
          <div>Total {filteredWorkflows.length}</div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <button className="w-6 h-6 rounded-md border border-border text-slate-400 flex items-center justify-center hover:bg-surface-2 transition-colors">
                ‹
              </button>
              <span className="w-6 h-6 rounded-md bg-accent/15 text-accent font-semibold flex items-center justify-center border border-accent/30">
                1
              </span>
              <button className="w-6 h-6 rounded-md border border-border text-slate-400 flex items-center justify-center hover:bg-surface-2 transition-colors">
                ›
              </button>
            </div>

            <div className="flex items-center gap-1 border border-border rounded-md px-2 py-1 bg-surface-1">
              <span>50/page</span>
              <span className="text-[10px]">∨</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
