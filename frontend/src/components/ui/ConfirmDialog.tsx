'use client';

import React, { useEffect } from 'react';
import { TrashIcon } from '../icons';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'default';
  isPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  isPending = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isPending) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, isPending, onCancel]);

  if (!open) return null;

  const confirmClasses =
    tone === 'danger'
      ? 'bg-danger hover:bg-danger/90 text-white shadow-md'
      : 'bg-accent hover:bg-accent-hover text-white shadow-md';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isPending) onCancel();
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        className="w-full max-w-md rounded-lg border border-border-strong bg-surface-1 shadow-lg"
      >
        <div className="p-5 flex gap-4">
          <div
            className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
              tone === 'danger' ? 'bg-danger/10 text-danger' : 'bg-accent/10 text-accent'
            }`}
          >
            {tone === 'danger' ? <TrashIcon className="w-5 h-5" /> : <span className="font-bold">!</span>}
          </div>
          <div className="min-w-0">
            <h3 id="confirm-dialog-title" className="text-sm font-semibold text-fg">
              {title}
            </h3>
            <p className="mt-1 text-xs text-muted leading-relaxed">{description}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 px-5 py-3 border-t border-border bg-bg/40 rounded-b-lg">
          <button
            type="button"
            onClick={onCancel}
            disabled={isPending}
            className="px-3.5 py-2 rounded-md border border-border-strong text-xs font-medium text-fg hover:bg-surface-2 transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            autoFocus
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors disabled:opacity-60 ${confirmClasses}`}
          >
            {isPending ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
