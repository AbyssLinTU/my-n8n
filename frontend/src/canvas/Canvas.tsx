'use client';
import React, { useMemo, useEffect, useRef } from 'react';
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
import { CodeIcon } from '../components/icons';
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

  // Zustand Store selectors
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const selectedNode = useWorkflowStore((s) => s.selectedNode);
  const isLibraryOpen = useWorkflowStore((s) => s.isLibraryOpen);
  const isExecuting = useWorkflowStore((s) => s.isExecuting);
  const saveStatus = useWorkflowStore((s) => s.saveStatus);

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

  // Fetch Workflow by ID when workflowId is provided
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

  // Load workflow nodes and edges from API response into Zustand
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

  // Debounced Auto-Save effect when nodes or edges change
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
            setSaveStatus('Auto-saved ✓');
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

  return (
    <div className="relative w-screen h-screen bg-[#111613] overflow-hidden select-none font-sans text-slate-200">
      {/* MINIMALIST HEADER BAR */}
      <header className="absolute top-0 left-0 right-0 z-20 h-13 bg-[#151d18] border-b border-[#233128] px-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="px-2.5 py-1 rounded-md bg-[#1c2821] hover:bg-[#24332a] border border-[#27382e] text-xs font-semibold text-emerald-400 flex items-center gap-1 transition-colors"
            >
              ← Dashboard
            </button>
          )}
          <div className="w-7 h-7 rounded bg-[#10b981]/15 text-[#10b981] flex items-center justify-center font-bold text-xs">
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
          {workflowId && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1c2821] border border-[#27382e] text-xs font-medium text-slate-300">
              <span className={`w-2 h-2 rounded-full ${saveStatus ? 'bg-amber-400 animate-ping' : 'bg-emerald-400'}`} />
              <span className="font-mono text-[11px]">{saveStatus || 'Auto-Save On'}</span>
            </div>
          )}

          <button
            onClick={toggleLibrary}
            className="px-3 py-1.5 rounded-md bg-[#1c2821] hover:bg-[#24332a] border border-[#27382e] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <span className="text-[#10b981] font-bold">＋</span> Add node
          </button>

          <button
            onClick={handleTestWorkflow}
            disabled={isExecuting}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
              isExecuting
                ? 'bg-emerald-700 text-white cursor-wait'
                : 'bg-[#10b981] hover:bg-[#059669] text-black'
            }`}
          >
            <span>{isExecuting ? 'Running...' : 'Test workflow'}</span>
          </button>

          <div className="h-4 w-px bg-[#233128] mx-1" />

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#1c2821] border border-[#27382e]">
                <div className="w-5 h-5 rounded-full bg-[#10b981]/20 text-[#10b981] flex items-center justify-center text-[10px] font-bold">
                  {user.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                </div>
                <span className="text-xs font-medium text-slate-200 truncate max-w-[100px]">
                  {user.name || user.email.split('@')[0]}
                </span>
              </div>
              <button
                onClick={logout}
                className="px-2.5 py-1.5 rounded-md bg-[#1c2821] hover:bg-rose-500/10 border border-[#27382e] hover:border-rose-500/30 text-xs font-medium text-slate-300 hover:text-rose-400 transition-colors"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-md bg-[#1c2821] hover:bg-[#24332a] border border-[#27382e] hover:border-[#10b981]/50 text-xs font-medium text-slate-200 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-3 py-1.5 rounded-md bg-[#24332a] hover:bg-[#2e4035] border border-[#10b981]/40 text-xs font-semibold text-[#10b981] transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* NODE ADD DRAWER */}
      {isLibraryOpen && (
        <div className="absolute top-14 right-4 z-30 w-64 rounded-lg bg-[#151d18] border border-[#27382e] p-3 shadow-xl">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#233128]">
            <span className="text-xs font-semibold text-slate-200">Add Node</span>
            <button
              onClick={() => setIsLibraryOpen(false)}
              className="text-slate-400 hover:text-white text-xs"
            >
              ✕
            </button>
          </div>

          <div className="space-y-1.5">
            {nodePresets.map((item, idx) => (
              <div
                key={idx}
                onClick={() => addNode(item)}
                className="p-2 rounded-md bg-[#1a241f] border border-[#24332a] hover:border-[#10b981]/50 hover:bg-[#202d27] cursor-pointer transition-all flex items-center gap-2.5"
              >
                <div className="w-6 h-6 rounded bg-[#111613] flex items-center justify-center">
                  {iconMap[item.iconType] || <CodeIcon />}
                </div>
                <span className="text-xs font-medium text-slate-100">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REACT FLOW CANVAS */}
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

      {/* DOUBLE CLICK NODE CONFIGURATION MODAL */}
      <NodeConfigModal
        node={selectedNode}
        isOpen={Boolean(selectedNode)}
        onClose={() => setSelectedNode(null)}
      />
    </div>
  );
}