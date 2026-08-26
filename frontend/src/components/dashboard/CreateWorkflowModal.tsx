'use client';
import React, { useState } from 'react';
import { useCreateWorkflowMutation } from '../../hooks/useWorkflows';
import { useAuth } from '../../hooks/useAuth';
import { initialNodes, initialEdges } from '../../canvas/initialData';
import { PlusIcon } from '../icons';

interface CreateWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessCreated?: (workflowId: string) => void;
}

export const CreateWorkflowModal: React.FC<CreateWorkflowModalProps> = ({
  isOpen,
  onClose,
  onSuccessCreated,
}) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const createWorkflowMutation = useCreateWorkflowMutation({
    onSuccess: (res) => {
      setTitle('');
      setErrorMsg('');
      onClose();
      if (res?.data?.id && onSuccessCreated) {
        onSuccessCreated(res.data.id);
      }
    },
    onError: (err) => {
      setErrorMsg(err.message || 'Failed to create workflow');
    },
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('Workflow title is required');
      return;
    }
    const userId = user?.id || 'demo-user-1';

    createWorkflowMutation.mutate({
      userId,
      title: title.trim(),
      content: {
        nodes: initialNodes,
        edges: initialEdges,
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#151d18] border border-[#27382e] rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-[#233128] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-[#ff5c35]/20 text-[#ff5c35] flex items-center justify-center font-bold text-sm">
              <PlusIcon className="w-4 h-4" />
            </div>
            <h3 className="text-base font-semibold text-slate-100">Create New Workflow</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-sm font-medium transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Workflow Name
            </label>
            <input
              type="text"
              placeholder="e.g. Google OAuth Sync Workflow"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#111613] border border-[#27382e] focus:border-[#ff5c35] focus:ring-1 focus:ring-[#ff5c35] text-sm text-slate-100 placeholder-slate-500 outline-none transition-all"
              autoFocus
            />
          </div>

          <div className="pt-3 border-t border-[#233128] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#1c2821] hover:bg-[#24332a] text-xs font-medium text-slate-300 border border-[#27382e] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createWorkflowMutation.isPending}
              className="px-4 py-2 rounded-lg bg-[#ff5c35] hover:bg-[#e04b27] text-xs font-semibold text-white transition-all shadow-md shadow-[#ff5c35]/20 disabled:opacity-50"
            >
              {createWorkflowMutation.isPending ? 'Creating...' : 'Create Workflow'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
