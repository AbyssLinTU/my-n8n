'use client';
import React, { useMemo, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { SquareNode, AgentNode, ApiRequestNode, iconMap } from './nodes';
import { nodePresets } from './initialData';
import { NodeConfigModal } from './NodeConfigModal';
import { CodeIcon, ArrowLeftIcon, PlusIcon, SearchIcon } from '../components/icons';
import { useWorkflowQuery, useUpdateWorkflowMutation } from '../hooks/useWorkflows';
import { useCreateExecutionMutation } from '../hooks/useExecutions';
import { useAuth } from '../hooks/useAuth';
import { useWorkflowStore } from '../store/useWorkflowStore';

interface CanvasProps {
  workflowId?: string;
  onBackToDashboard?: () => void;
}

export default function Canvas({ workflowId, onBackToDashboard }: CanvasProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const selectedNode = useWorkflowStore((s) => s.selectedNode);
  const isLibraryOpen = useWorkflowStore((s) => s.isLibraryOpen);
  const isExecuting = useWorkflowStore((s) => s.isExecuting);
  const saveStatus = useWorkflowStore((s) => s.saveStatus);
  const nodeExecutionState = useWorkflowStore((s: any) => s.nodeExecutionState) || {};
  const clearNodeExecutionState = useWorkflowStore((s: any) => s.clearNodeExecutionState);

  const onNodesChange = useWorkflowStore((s) => s.onNodesChange);
  const onEdgesChange = useWorkflowStore((s) => s.onEdgesChange);
  const onConnect = useWorkflowStore((s) => s.onConnect);
  const addNode = useWorkflowStore((s) => s.addNode);
  const setSelectedNode = useWorkflowStore((s) => s.setSelectedNode);
  const toggleLibrary = useWorkflowStore((s) => s.toggleLibrary);
  const setIsLibraryOpen = useWorkflowStore((s) => s.setIsLibraryOpen);
  const setSaveStatus = useWorkflowStore((s) => s.setSaveStatus);
  const setWorkflowData = useWorkflowStore((s) => s.setWorkflowData);
  const setWorkflowId = useWorkflowStore((s) => s.setWorkflowId);
  const executeWorkflow = useWorkflowStore((s) => s.executeWorkflow);

  useEffect(() => {
    setWorkflowId(workflowId || null);
  }, [workflowId, setWorkflowId]);

  const { data: workflowRes, isLoading: isWorkflowLoading } = useWorkflowQuery(workflowId || '', {
    enabled: Boolean(workflowId),
  });

  const updateWorkflowMutation = useUpdateWorkflowMutation({
    onSuccess: () => {
      setSaveStatus('Saved!');
      setTimeout(() => setSaveStatus(''), 2000);
    },
  });

  const createExecutionMutation = useCreateExecutionMutation();
  const workflow = workflowRes?.data;
  const isLoadedRef = useRef(false);

  useEffect(() => {
    if (workflow?.content) {
      const content = workflow.content as any;
      const loadedNodes = Array.isArray(content.nodes) && content.nodes.length > 0 ? content.nodes : nodes;
      const loadedEdges = Array.isArray(content.edges) ? content.edges : edges;
      setWorkflowData(loadedNodes, loadedEdges, workflow.title);
      isLoadedRef.current = true;
    } else if (!workflowId) {
      isLoadedRef.current = true;
    }
  }, [workflow, workflowId, setWorkflowData]);

  useEffect(() => {
    if (!isLoadedRef.current || !workflowId) return;

    const timer = setTimeout(() => {
      setSaveStatus('Auto-saving...');
      updateWorkflowMutation.mutate(
        {
          id: workflowId,
          payload: {
            title: workflow?.title || 'Untitled Workflow',
            content: { nodes, edges },
          },
        },
        {
          onSuccess: () => {
            setSaveStatus('Auto-saved');
            setTimeout(() => setSaveStatus(''), 2500);
          },
          onError: () => {
            setSaveStatus('Auto-save error');
          },
        }
      );
    }, 1200);

    return () => clearTimeout(timer);
  }, [nodes, edges, workflowId]);

  const nodeTypes = useMemo(
    () => ({
      squareNode: SquareNode,
      agentNode: AgentNode,
      apiRequestNode: ApiRequestNode,
    }),
    []
  );

  const handleTestWorkflow = () => {
    executeWorkflow((executionData) => {
      createExecutionMutation.mutate(executionData);
    }, user?.id || 'demo-user-1');
  };

  const cachedNodeCount = Object.keys(nodeExecutionState).length;

  const defaultDescriptions: Record<string, string> = {
    trigger: 'Starts execution based on schedule, webhook, or manual event',
    http: 'Send GET, POST, PUT or DELETE requests to external APIs',
    code: 'Execute custom JavaScript with $input context and return structured data',
    agent: 'AI model completions, instructions, and prompt processing',
    router: 'Evaluate boolean conditions and split downstream execution paths',
    telegram: 'Send alerts, updates, or formatted notifications to Telegram chats',
    postgres: 'Run parameterized SQL queries against PostgreSQL databases',
    transform: 'Map arrays, pick properties, or restructure payloads',
    crypto: 'Hash tokens, generate HMAC signatures, or encode Base64 strings',
    slack: 'Post alert messages directly to Slack channels or incoming webhooks',
    email: 'Send transactional emails to recipients using templates',
    delay: 'Pause execution for a defined duration before proceeding',
    merge: 'Combine, append, or summarize outputs from multiple branches',
  };

  const filteredPresets = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return nodePresets;
    return nodePresets.filter((item: any) => {
      const label = (item.label || '').toLowerCase();
      const nodeType = (item.nodeType || '').toLowerCase();
      const desc = (item.description || defaultDescriptions[item.nodeType] || '').toLowerCase();
      const group = (item.categoryGroup || '').toLowerCase();
      return (
        label.includes(term) ||
        nodeType.includes(term) ||
        desc.includes(term) ||
        group.includes(term)
      );
    });
  }, [searchTerm]);

  const groupedPresets = useMemo(() => {
    const groups: Record<string, any[]> = {};
    for (const item of filteredPresets) {
      let groupName = item.categoryGroup;
      if (!groupName) {
        if (item.isTrigger || item.nodeType === 'trigger') {
          groupName = 'Triggers';
        } else if (['router', 'delay', 'merge'].includes(item.nodeType)) {
          groupName = 'Logic & Flow';
        } else if (['code', 'transform', 'crypto'].includes(item.nodeType)) {
          groupName = 'Data & Transform';
        } else {
          groupName = 'Integrations';
        }
      }
      if (!groups[groupName]) {
        groups[groupName] = [];
      }
      groups[groupName].push(item);
    }
    return groups;
  }, [filteredPresets]);

  return (
    <div className="relative w-screen h-screen bg-bg overflow-hidden select-none font-sans text-slate-200">
      <header className="absolute top-0 left-0 right-0 z-20 h-13 bg-surface-1 border-b border-border px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="px-2.5 py-1 rounded-md bg-surface-2 hover:bg-surface-3 border border-border-strong text-xs font-semibold text-emerald-400 flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeftIcon />
              <span>Dashboard</span>
            </button>
          )}
          <div className="w-7 h-7 rounded bg-accent/15 text-accent flex items-center justify-center font-bold text-xs">
            n8n
          </div>
          <div>
            <span className="text-sm font-semibold text-slate-100">
              {isWorkflowLoading
                ? 'Loading Workflow...'
                : workflow?.title || 'Workflow Canvas Editor'}
            </span>
            {workflowId && (
              <span className="ml-2 font-mono text-[10px] text-slate-400">
                (ID: {workflowId.substring(0, 8)}...)
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {cachedNodeCount > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-2 border border-border-strong text-xs font-medium text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="font-mono text-[11px]">
                Global State: {cachedNodeCount} cached
              </span>
              {typeof clearNodeExecutionState === 'function' && (
                <button
                  type="button"
                  onClick={() => clearNodeExecutionState()}
                  className="ml-1 text-[10px] font-mono text-slate-400 hover:text-rose-400 transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          )}

          {workflowId && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-surface-2 border border-border-strong text-xs font-medium text-slate-300">
              <span className={`w-2 h-2 rounded-full ${saveStatus ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`} />
              <span className="font-mono text-[11px]">{saveStatus || 'Auto-Save On'}</span>
            </div>
          )}

          <button
            onClick={toggleLibrary}
            className="px-3 py-1.5 rounded-md bg-surface-2 hover:bg-surface-3 border border-border-strong text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <PlusIcon className="w-3.5 h-3.5 text-accent" />
            <span>Add node</span>
          </button>

          <button
            onClick={handleTestWorkflow}
            disabled={isExecuting}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
              isExecuting
                ? 'bg-emerald-700 text-white cursor-wait'
                : 'bg-accent hover:bg-accent-hover text-black'
            }`}
          >
            <span>{isExecuting ? 'Running...' : 'Test workflow'}</span>
          </button>

          <div className="h-4 w-px bg-border mx-1" />

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-surface-2 border border-border-strong">
                <div className="w-5 h-5 rounded-full bg-accent/20 text-accent flex items-center justify-center text-[10px] font-bold">
                  {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="text-xs font-medium text-slate-200 truncate max-w-[100px]">
                  {user.name || user.email.split('@')[0]}
                </span>
              </div>
              <button
                onClick={logout}
                className="px-2.5 py-1.5 rounded-md bg-surface-2 hover:bg-rose-500/10 border border-border-strong hover:border-rose-500/30 text-xs font-medium text-slate-300 hover:text-rose-400 transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-md bg-surface-2 hover:bg-surface-3 border border-border-strong hover:border-accent/50 text-xs font-medium text-slate-200 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 rounded-md bg-surface-3 hover:bg-border-strong border border-accent/40 text-xs font-semibold text-accent transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </header>

      {isLibraryOpen && (
        <div className="absolute top-14 right-4 z-30 w-80 max-h-[82vh] rounded-xl bg-surface-1 border border-border-strong p-3 shadow-2xl flex flex-col">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-border shrink-0">
            <span className="text-xs font-semibold text-slate-200">Add Node</span>
            <button
              onClick={() => setIsLibraryOpen(false)}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-surface-2 transition-colors"
              aria-label="Close"
            >
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="relative mb-2.5 shrink-0">
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
              <SearchIcon className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search 14 standard nodes..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-bg border border-border text-xs text-slate-100 placeholder-slate-500 focus:border-accent focus:outline-none"
            />
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-0.5">
            {Object.keys(groupedPresets).length === 0 ? (
              <div className="text-center py-6 text-slate-500 text-xs">
                No matching nodes found
              </div>
            ) : (
              Object.entries(groupedPresets).map(([groupTitle, presets]) => (
                <div key={groupTitle} className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold px-1">
                    {groupTitle}
                  </span>
                  <div className="space-y-1">
                    {presets.map((item: any, idx: number) => {
                      const desc =
                        item.description ||
                        defaultDescriptions[item.nodeType] ||
                        'Standard workflow building block';
                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            addNode(item);
                            setIsLibraryOpen(false);
                          }}
                          className="p-2 rounded-lg bg-surface-1 border border-surface-3 hover:border-accent/50 hover:bg-surface-2 cursor-pointer transition-all flex items-start gap-2.5 group"
                        >
                          <div className="w-7 h-7 rounded-md bg-bg border border-border flex items-center justify-center shrink-0 mt-0.5 group-hover:border-accent/40">
                            {iconMap[item.iconType] || <CodeIcon />}
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-xs font-medium text-slate-100 block group-hover:text-emerald-400 transition-colors">
                              {item.label}
                            </span>
                            <span className="text-[10px] text-slate-400 leading-snug line-clamp-2">
                              {desc}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="w-full h-full pt-13">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeDoubleClick={(_, node) => setSelectedNode(node)}
          fitView
          colorMode="dark"
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={24}
            size={1.2}
            color="rgba(16, 185, 129, 0.12)"
          />
          <Controls position="bottom-left" showInteractive={false} />
          <MiniMap position="bottom-right" zoomable pannable />
        </ReactFlow>
      </div>

      <NodeConfigModal
        node={selectedNode}
        isOpen={Boolean(selectedNode)}
        onClose={() => setSelectedNode(null)}
      />
    </div>
  );
}
