'use client';
import React, { useState } from 'react';
import { useCreateCredentialMutation } from '../../hooks/useCredentials';
import { useAuth } from '../../hooks/useAuth';
import { KeyIcon } from '../icons';

interface CreateCredentialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CREDENTIAL_TYPES = [
  { id: 'google_oauth2', name: 'Google OAuth2 Account', icon: '🔑' },
  { id: 'postgres', name: 'PostgreSQL Database', icon: '🐘' },
  { id: 'openai', name: 'OpenAI API Key', icon: '🤖' },
  { id: 'telegram', name: 'Telegram Bot Token', icon: '✈️' },
  { id: 'webhook_auth', name: 'Webhook Secret / API Token', icon: '⚡' },
];

export const CreateCredentialModal: React.FC<CreateCredentialModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [type, setType] = useState('google_oauth2');
  const [secretVal, setSecretVal] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const createCredentialMutation = useCreateCredentialMutation({
    onSuccess: () => {
      setName('');
      setSecretVal('');
      setErrorMsg('');
      onClose();
    },
    onError: (err) => {
      setErrorMsg(err.message || 'Failed to create credential');
    },
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Credential name is required');
      return;
    }
    const userId = user?.id || 'demo-user-1';

    createCredentialMutation.mutate({
      userId,
      name: name.trim(),
      content: {
        type,
        provider: CREDENTIAL_TYPES.find((t) => t.id === type)?.name || 'Generic API Key',
        secret: secretVal,
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#151d18] border border-[#27382e] rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-[#233128] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-sm">
              <KeyIcon className="w-4 h-4 text-amber-400" />
            </div>
            <h3 className="text-base font-semibold text-slate-100">Add New Credential</h3>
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
              Credential Name
            </label>
            <input
              type="text"
              placeholder="e.g. My Google Account"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#111613] border border-[#27382e] focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Type / Provider
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#111613] border border-[#27382e] focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm text-slate-100 outline-none transition-all"
            >
              {CREDENTIAL_TYPES.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#151d18] text-slate-200">
                  {t.icon} {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              API Key / Secret Token
            </label>
            <input
              type="password"
              placeholder="••••••••••••••••••••"
              value={secretVal}
              onChange={(e) => setSecretVal(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#111613] border border-[#27382e] focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-sm text-slate-100 placeholder-slate-500 outline-none transition-all"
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
              disabled={createCredentialMutation.isPending}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-xs font-semibold text-black transition-all shadow-md shadow-amber-500/20 disabled:opacity-50"
            >
              {createCredentialMutation.isPending ? 'Saving...' : 'Save Credential'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
