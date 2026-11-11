'use client';

import React from 'react';
import { Credential } from '../../types/api';
import {
  KeyIcon,
  TrashIcon,
  PlusIcon,
  CheckCircleIcon,
  GoogleIcon,
  PostgresIcon,
  OpenAIIcon,
  TelegramIcon,
  WebhookIcon,
} from '../icons';
import { useDeleteCredentialMutation } from '../../hooks/useCredentials';
import { ConfirmDialog } from '../ui';

interface CredentialsTabProps {
  credentials: Credential[];
  isLoading: boolean;
  searchQuery: string;
  onOpenCreateCredential: () => void;
}

const renderTypeIcon = (type?: string) => {
  switch (type) {
    case 'google_oauth2':
      return <GoogleIcon />;
    case 'postgres':
      return <PostgresIcon className="w-5 h-5 text-emerald-400" />;
    case 'openai':
      return <OpenAIIcon className="w-5 h-5 text-emerald-400" />;
    case 'telegram':
      return <TelegramIcon className="w-5 h-5 text-emerald-400" />;
    default:
      return <WebhookIcon className="w-5 h-5 text-amber-400" />;
  }
};

export const CredentialsTab: React.FC<CredentialsTabProps> = ({
  credentials,
  isLoading,
  searchQuery,
  onOpenCreateCredential,
}) => {
  const deleteCredentialMutation = useDeleteCredentialMutation();

  const filteredCredentials = credentials.filter((cred) => {
    return (
      cred.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cred.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const [pendingId, setPendingId] = React.useState<string | null>(null);

  const handleDelete = (id: string) => {
    setPendingId(id);
  };

  return (
    <div className="space-y-6">
      {/* LOADING */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 rounded-xl bg-surface-1 border border-border p-5 animate-pulse flex flex-col justify-between"
            >
              <div className="h-4 bg-border rounded w-3/4" />
              <div className="h-3 bg-border rounded w-1/2" />
            </div>
          ))}
        </div>
      )}

      {/* EMPTY STATE */}
      {!isLoading && filteredCredentials.length === 0 && (
        <div className="p-10 rounded-xl bg-surface-1 border border-dashed border-border-strong text-center max-w-lg mx-auto my-6 space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-full bg-amber-500/15 text-amber-400 flex items-center justify-center mx-auto border border-amber-500/30">
            <KeyIcon className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-100">No Credentials Stored</h3>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Add your Google OAuth2, OpenAI, or Database credentials to allow workflow nodes to authenticate securely.
            </p>
          </div>
          <button
            onClick={onOpenCreateCredential}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-xs font-semibold text-black transition-all shadow-md shadow-amber-500/20 inline-flex items-center gap-1.5"
          >
            <PlusIcon className="w-4 h-4 text-black" />
            <span>Add New Credential</span>
          </button>
        </div>
      )}

      {/* CREDENTIALS GRID */}
      {!isLoading && filteredCredentials.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCredentials.map((cred) => {
            const credType = (cred.content as any)?.type || 'google_oauth2';
            const providerName = (cred.content as any)?.provider || 'Google OAuth2 Account';

            return (
              <div
                key={cred.id}
                className="group relative rounded-xl bg-surface-1 border border-border hover:border-amber-500/40 p-5 transition-all duration-200 hover:shadow-xl hover:shadow-amber-500/5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-bg border border-border-strong flex items-center justify-center">
                        {renderTypeIcon(credType)}
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-100 group-hover:text-amber-300 transition-colors">
                          {cred.name}
                        </h3>
                        <div className="text-[11px] text-slate-400 font-medium">
                          {providerName}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDelete(cred.id)}
                      title="Delete credential"
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded bg-surface-2 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-all"
                    >
                      <TrashIcon className="w-4 h-4 text-rose-400" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] my-3">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-medium flex items-center gap-1 border border-emerald-500/20">
                      <CheckCircleIcon className="w-3 h-3 text-emerald-400" />
                      Authenticated
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-slate-400">
                  <span className="text-[10px]">
                    Added {new Date(cred.createdAt).toLocaleDateString()}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">
                    ID: {cred.id.substring(0, 8)}...
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={pendingId !== null}
        tone="danger"
        title="Delete credential?"
        description="The credential will be removed from your account. Workflows that use it will stop working."
        confirmLabel="Delete"
        isPending={deleteCredentialMutation.isPending}
        onConfirm={() => {
          if (pendingId) deleteCredentialMutation.mutate(pendingId, { onSettled: () => setPendingId(null) });
        }}
        onCancel={() => setPendingId(null)}
      />
    </div>
  );
};
