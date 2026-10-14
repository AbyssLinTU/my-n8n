'use client';
import React from 'react';
import Link from 'next/link';
import { useAuth } from '../../hooks/useAuth';
import { SearchIcon, PlusIcon, KeyIcon, UserIcon } from '../icons';

interface DashboardHeaderProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  onOpenCreateWorkflow: () => void;
  onOpenCreateCredential: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  searchQuery,
  setSearchQuery,
  onOpenCreateWorkflow,
  onOpenCreateCredential,
}) => {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <header className="h-14 bg-surface-1 border-b border-border px-6 flex items-center justify-between z-10 shrink-0">
      {/* SEARCH INPUT */}
      <div className="flex items-center gap-3 w-80">
        <div className="relative w-full">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search workflows, credentials, executions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-bg border border-border-strong focus:border-accent text-xs text-slate-200 placeholder-slate-500 outline-none transition-colors"
          />
        </div>
      </div>

      {/* RIGHT CONTROLS */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenCreateCredential}
          className="px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 border border-border-strong text-xs font-medium text-amber-300 flex items-center gap-1.5 transition-colors"
        >
          <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
          <span>+ Add Credential</span>
        </button>

        <button
          onClick={onOpenCreateWorkflow}
          className="px-3.5 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-xs font-semibold text-black flex items-center gap-1.5 transition-all shadow-md shadow-accent/20"
        >
          <PlusIcon className="w-4 h-4 text-black" />
          <span>New Workflow</span>
        </button>

        <div className="h-4 w-px bg-border mx-1" />

        {/* AUTHENTICATION USER STATUS */}
        {isAuthenticated && user ? (
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-bg border border-border">
              <div className="w-6 h-6 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center">
                <UserIcon />
              </div>
              <div className="text-left">
                <div className="text-xs font-semibold text-slate-200 leading-tight">
                  {user.name || user.email.split('@')[0]}
                </div>
                <div className="text-[10px] text-slate-400 leading-tight truncate max-w-[120px]">
                  {user.email}
                </div>
              </div>
            </div>
            <button
              onClick={logout}
              className="px-2.5 py-1.5 rounded-lg bg-surface-2 hover:bg-rose-500/10 border border-border-strong hover:border-rose-500/30 text-xs font-medium text-slate-300 hover:text-rose-400 transition-colors"
            >
              Logout
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 border border-border-strong text-xs font-medium text-slate-200 transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-3 py-1.5 rounded-lg bg-surface-3 hover:bg-border-strong border border-accent/40 text-xs font-semibold text-accent transition-colors"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
