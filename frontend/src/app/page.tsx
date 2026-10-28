'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sidebar,
  OverviewMetrics,
  WorkflowsTab,
  CredentialsTab,
  ExecutionsTab,
  VariablesTab,
  DataTablesTab,
  CreateWorkflowModal,
  CreateCredentialModal,
  TabType,
} from '../components/dashboard';
import { SearchIcon, FilterIcon, PlusIcon } from '../components/icons';
import Canvas from '../canvas/Canvas';
import { useWorkflowsQuery } from '../hooks/useWorkflows';
import { useCredentialsQuery } from '../hooks/useCredentials';
import { useExecutionsQuery } from '../hooks/useExecutions';
import { useAuth } from '../hooks/useAuth';

export default function HomePage() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id;
  const router = useRouter();

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthLoading, isAuthenticated, router]);

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | undefined>(undefined);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('last_updated');

  const [isCreateWorkflowOpen, setIsCreateWorkflowOpen] = useState<boolean>(false);
  const [isCreateCredentialOpen, setIsCreateCredentialOpen] = useState<boolean>(false);

  const { data: workflowsRes, isLoading: isWorkflowsLoading } = useWorkflowsQuery(userId);
  const { data: credentialsRes, isLoading: isCredentialsLoading } = useCredentialsQuery(userId);
  const { data: executionsRes, isLoading: isExecutionsLoading } = useExecutionsQuery(userId);

  const workflows = workflowsRes?.data || [];
  const credentials = credentialsRes?.data || [];
  const executions = executionsRes?.data || [];

  const failedExecutionsCount = executions.filter((exec) => {
    const s = exec.status?.toLowerCase();
    return s === 'failed' || s === 'error';
  }).length;

  const failureRate =
    executions.length > 0
      ? `${Math.round((failedExecutionsCount / executions.length) * 100)}%`
      : '0%';

  const handleOpenCanvas = (workflowId?: string) => {
    if (workflowId) {
      router.push(`/workflows/${workflowId}`);
    } else {
      setIsCreateWorkflowOpen(true);
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'overview':
        return 'Overview';
      case 'workflows':
        return 'Workflows';
      case 'credentials':
        return 'Credentials';
      case 'executions':
        return 'Executions';
      case 'variables':
        return 'Variables';
      case 'datatables':
        return 'Data Tables';
      default:
        return 'Workspace';
    }
  };

  const getTabSubtitle = () => {
    switch (activeTab) {
      case 'overview':
        return 'All the workflows, credentials, and data tables you have access to';
      case 'workflows':
        return 'Build, trigger, and inspect automated workflows';
      case 'credentials':
        return 'Manage OAuth accounts, API keys, and secret tokens';
      case 'executions':
        return 'View execution logs and historical workflow runs';
      case 'variables':
        return 'Global environment variables and secrets';
      case 'datatables':
        return 'Internal structured datasets and key-value tables';
      default:
        return 'Workspace overview';
    }
  };

  return (
    <div className="flex h-screen w-screen bg-bg text-slate-100 font-sans overflow-hidden">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCreateWorkflow={() => handleOpenCanvas()}
      />

      <div className="flex-1 flex flex-col h-full overflow-y-auto bg-bg">
        <div className="max-w-6xl w-full mx-auto p-6 md:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-2 border-b border-border">
            <div>
              <h1 className="text-2xl font-bold text-slate-100 tracking-tight flex items-center gap-3">
                <span>{getTabTitle()}</span>
                {activeTab === 'credentials' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 text-xs font-medium border border-amber-500/30">
                    {credentials.length} stored keys
                  </span>
                )}
                {activeTab === 'workflows' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-accent/15 text-accent text-xs font-medium border border-accent/30">
                    {workflows.length} active
                  </span>
                )}
              </h1>
              <p className="text-xs text-slate-400 mt-1">
                {getTabSubtitle()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {activeTab === 'credentials' ? (
                <button
                  onClick={() => setIsCreateCredentialOpen(true)}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs transition-all shadow-md shadow-amber-500/20 flex items-center gap-2"
                >
                  <PlusIcon className="w-4 h-4 text-black" />
                  <span>Add Credential</span>
                </button>
              ) : (
                <div className="relative inline-flex rounded-lg shadow-md shadow-accent/20">
                  <button
                    onClick={() => handleOpenCanvas()}
                    className="px-4 py-2 rounded-l-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-2 transition-colors"
                  >
                    <PlusIcon className="w-4 h-4 text-white" />
                    <span>Create workflow</span>
                  </button>
                  <button
                    onClick={() => handleOpenCanvas()}
                    className="px-2 py-2 rounded-r-lg bg-accent-hover hover:bg-accent-hover text-white transition-colors border-l border-white/20"
                  >
                    <span className="text-[10px]">▼</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {activeTab === 'overview' && (
            <OverviewMetrics
              prodExecutions={executions.length || 0}
              failedExecutions={failedExecutionsCount}
              failureRate={failureRate}
              timeSaved="--"
              avgRunTime="0s"
            />
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-3 text-xs font-medium">
            <div className="flex items-center gap-6">
              <button
                onClick={() => setActiveTab('overview')}
                className={`pb-2 transition-colors relative ${
                  activeTab === 'overview'
                    ? 'text-accent font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Overview
                {activeTab === 'overview' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
                )}
              </button>

              <button
                onClick={() => setActiveTab('workflows')}
                className={`pb-2 transition-colors relative ${
                  activeTab === 'workflows'
                    ? 'text-accent font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Workflows
                {activeTab === 'workflows' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
                )}
              </button>

              <button
                onClick={() => setActiveTab('credentials')}
                className={`pb-2 transition-colors relative ${
                  activeTab === 'credentials'
                    ? 'text-accent font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Credentials
                {activeTab === 'credentials' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
                )}
              </button>

              <button
                onClick={() => setActiveTab('executions')}
                className={`pb-2 transition-colors relative ${
                  activeTab === 'executions'
                    ? 'text-accent font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Executions
                {activeTab === 'executions' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
                )}
              </button>

              <button
                onClick={() => setActiveTab('variables')}
                className={`pb-2 transition-colors relative ${
                  activeTab === 'variables'
                    ? 'text-accent font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Variables
                {activeTab === 'variables' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
                )}
              </button>

              <button
                onClick={() => setActiveTab('datatables')}
                className={`pb-2 transition-colors relative ${
                  activeTab === 'datatables'
                    ? 'text-accent font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Data tables
                {activeTab === 'datatables' && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent rounded-full" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <SearchIcon className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search title or ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 w-48 rounded-lg border border-border bg-surface-1 text-xs text-slate-200 focus:outline-none focus:border-accent transition-colors"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-border bg-surface-1 text-xs text-slate-300 focus:outline-none"
              >
                <option value="last_updated">Last updated</option>
                <option value="name">Name</option>
                <option value="created">Date created</option>
              </select>

              <button
                title="Filter options"
                className="p-1.5 rounded-lg border border-border bg-surface-1 text-slate-400 hover:text-slate-200 transition-colors"
              >
                <FilterIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <main className="pt-2">
            {(activeTab === 'overview' || activeTab === 'workflows') && (
              <WorkflowsTab
                workflows={workflows}
                isLoading={isWorkflowsLoading}
                searchQuery={searchQuery}
                onOpenCreateWorkflow={() => handleOpenCanvas()}
                onOpenCanvas={handleOpenCanvas}
              />
            )}

            {activeTab === 'credentials' && (
              <CredentialsTab
                credentials={credentials}
                isLoading={isCredentialsLoading}
                searchQuery={searchQuery}
                onOpenCreateCredential={() => setIsCreateCredentialOpen(true)}
              />
            )}

            {activeTab === 'executions' && (
              <ExecutionsTab
                executions={executions}
                isLoading={isExecutionsLoading}
                searchQuery={searchQuery}
              />
            )}

            {activeTab === 'variables' && <VariablesTab searchQuery={searchQuery} />}

            {activeTab === 'datatables' && <DataTablesTab searchQuery={searchQuery} />}
          </main>
        </div>
      </div>

      <CreateWorkflowModal
        isOpen={isCreateWorkflowOpen}
        onClose={() => setIsCreateWorkflowOpen(false)}
        onSuccessCreated={(id) => router.push(`/workflows/${id}`)}
      />

      <CreateCredentialModal
        isOpen={isCreateCredentialOpen}
        onClose={() => setIsCreateCredentialOpen(false)}
      />
    </div>
  );
}
