'use client';
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Link from 'next/link';
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  BackgroundVariant,
  MarkerType,
  Node,
  Edge,
  OnConnect,
  useNodesState,
  useEdgesState,
  addEdge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { SquareNode, AgentNode, ApiRequestNode, iconMap } from './nodes';
import { initialNodes, initialEdges, nodePresets } from './initialData';
import { NodeConfigModal } from './NodeConfigModal';
import { CodeIcon } from '../components/icons';
import { useWorkflowQuery, useUpdateWorkflowMutation } from '../hooks/useWorkflows';
import { useCreateExecutionMutation } from '../hooks/useExecutions';
import { useAuth } from '../hooks/useAuth';

interface CanvasProps {
  workflowId?: string;
  onBackToDashboard?: () => void;
}

function evaluateTemplate(template: string, inputData: any): string {
  if (!template) return '';
  return template.replace(/\{\{\s*\$input(?:\.([a-zA-Z0-9_\-.]+))?\s*\}\}/g, (match, path) => {
    if (!path) {
      return typeof inputData === 'object' ? JSON.stringify(inputData) : String(inputData);
    }
    const parts = path.split('.');
    let val = inputData;
    for (const part of parts) {
      if (val && typeof val === 'object' && part in val) {
        val = val[part];
      } else {
        val = undefined;
        break;
      }
    }
    return val !== undefined ? (typeof val === 'object' ? JSON.stringify(val) : String(val)) : match;
  });
}

export default function Canvas({ workflowId, onBackToDashboard }: CanvasProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initialEdges);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string>('');
  const [selectedNodeForConfig, setSelectedNodeForConfig] = useState<Node | null>(null);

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

  const isLoadedRef = React.useRef(false);

  // Load workflow nodes and edges from API response
  useEffect(() => {
    if (workflow?.content) {
      const content = workflow.content as any;
      if (Array.isArray(content.nodes) && content.nodes.length > 0) {
        setNodes(content.nodes);
      }
      if (Array.isArray(content.edges)) {
        setEdges(content.edges);
      }
      isLoadedRef.current = true;
    } else if (!workflowId) {
      isLoadedRef.current = true;
    }
  }, [workflow, workflowId, setNodes, setEdges]);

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

  const onConnect: OnConnect = useCallback(
    (params) =>
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
          },
          eds
        )
      ),
    [setEdges]
  );

  const handleAddNode = (preset: typeof nodePresets[0]) => {
    const uniqueId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const id = `node-${uniqueId}`;
    const newNode: Node = {
      id,
      type: preset.type,
      position: {
        x: 350 + (nodes.length % 3) * 50,
        y: 180 + (nodes.length % 3) * 50,
      },
      data: {
        label: preset.label,
        iconType: preset.iconType,
        nodeType: preset.nodeType,
        isTrigger: preset.isTrigger,
        url: preset.nodeType === 'http' || preset.label.toLowerCase().includes('http') ? 'https://jsonplaceholder.typicode.com/posts/1' : undefined,
        method: preset.nodeType === 'http' || preset.label.toLowerCase().includes('http') ? 'GET' : undefined,
      },
    };
    setNodes((nds) => [...nds, newNode]);
    setIsLibraryOpen(false);
  };

  const handleSaveNodeData = (nodeId: string, updatedData: any) => {
    setNodes((nds) =>
      nds.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, ...updatedData } } : n))
    );
  };

  const handleSaveWorkflow = () => {
    if (!workflowId) return;
    setSaveStatus('Saving...');
    updateWorkflowMutation.mutate({
      id: workflowId,
      payload: {
        title: workflow?.title,
        content: { nodes, edges },
      },
    });
  };

  const handleTestWorkflow = async () => {
    if (isExecuting) return;
    setIsExecuting(true);

    // Reset edge styles
    setEdges((eds) =>
      eds.map((e) => ({
        ...e,
        animated: false,
        style: { stroke: '#2e3e34', strokeWidth: 2 },
      }))
    );

    // Build adjacency list and in-degree map for topological sort
    const inDegree: Record<string, number> = {};
    const adjList: Record<string, string[]> = {};
    const predList: Record<string, string[]> = {};

    nodes.forEach((n) => {
      inDegree[n.id] = 0;
      adjList[n.id] = [];
      predList[n.id] = [];
    });

    edges.forEach((e) => {
      if (inDegree[e.target] !== undefined) {
        inDegree[e.target] += 1;
      }
      if (adjList[e.source]) {
        adjList[e.source].push(e.target);
      }
      if (predList[e.target]) {
        predList[e.target].push(e.source);
      }
    });

    // Queue of ready nodes (triggers / inDegree === 0)
    const queue = nodes.filter((n) => inDegree[n.id] === 0).map((n) => n.id);
    const nodeOutputs = new Map<string, any>();

    const startTime = Date.now();

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const currentNode = nodes.find((n) => n.id === currentId);
      if (!currentNode) continue;

      // Mark current node as visually active/executing
      setNodes((nds) =>
        nds.map((n) =>
          n.id === currentId
            ? { ...n, data: { ...n.data, isExecuting: true } }
            : n
        )
      );

      // Animate incoming edge(s)
      setEdges((eds) =>
        eds.map((e) =>
          e.target === currentId
            ? { ...e, animated: true, style: { stroke: '#10b981', strokeWidth: 3 } }
            : e
        )
      );

      // Brief delay for visual step animation
      await new Promise((resolve) => setTimeout(resolve, 400));

      // Gather outputs from predecessor nodes as $input
      const predIds = predList[currentId] || [];
      const rawPredOutputs = predIds.map((pid) => nodeOutputs.get(pid)).filter((val) => val !== undefined && val !== null);
      
      const unwrapPayload = (out: any) => {
        if (!out || typeof out !== 'object') return out;
        if ('output' in out && out.output !== undefined) return out.output;
        if ('outputData' in out && out.outputData !== undefined) return out.outputData;
        if ('passedData' in out && out.passedData !== undefined) return out.passedData;
        return out;
      };

      const predOutputs = rawPredOutputs.map(unwrapPayload);
      const inputContext = predOutputs.length === 1 ? predOutputs[0] : predOutputs.length > 1 ? predOutputs : undefined;

      // Execute current node logic
      let nodeResult: any;
      let nodeStatus: number | string = 200;

      try {
        const isCodeScript =
          currentNode.type === 'codeNode' ||
          currentNode.data?.iconType === 'code' ||
          currentNode.data?.nodeType === 'code' ||
          Boolean(currentNode.data?.code) ||
          (currentNode.data?.label as string)?.toLowerCase().includes('code');

        const isAgent =
          currentNode.type === 'agentNode' ||
          currentNode.data?.iconType === 'openai' ||
          currentNode.data?.nodeType === 'agent';

        const isApi =
          currentNode.type === 'apiRequestNode' ||
          currentNode.data?.nodeType === 'http' ||
          Boolean(currentNode.data?.url) ||
          (currentNode.data?.label as string)?.toLowerCase().includes('http') ||
          (currentNode.data?.label as string)?.toLowerCase().includes('api') ||
          (currentNode.data?.label as string)?.toLowerCase().includes('request');

        const isTrigger =
          Boolean(currentNode.data?.isTrigger) ||
          currentNode.data?.nodeType === 'trigger' ||
          currentNode.data?.iconType === 'clock';

        const isTelegram =
          currentNode.data?.iconType === 'telegram' ||
          currentNode.data?.nodeType === 'telegram' ||
          (currentNode.data?.label as string)?.toLowerCase().includes('telegram');

        const isPostgres =
          currentNode.data?.iconType === 'postgres' ||
          (currentNode.data?.label as string)?.toLowerCase().includes('postgres');

        const isRouter =
          currentNode.data?.nodeType === 'router' ||
          currentNode.data?.iconType === 'logic' ||
          (currentNode.data?.label as string)?.toLowerCase().includes('router') ||
          (currentNode.data?.label as string)?.toLowerCase().includes('if');

        if (isTrigger) {
          nodeResult = {
            event: 'trigger_fired',
            timestamp: new Date().toISOString(),
            data: {
              id: 1,
              user: 'Alex Dev',
              action: 'webhook_event',
              payload: { message: 'Workflow triggered with input data' },
            },
          };
        } else if (isRouter) {
          const propPath = (currentNode.data?.url as string) || 'id';
          const op = (currentNode.data?.method as string) || 'equals';
          const targetVal = (currentNode.data?.apiKey as string) || '1';

          let actualVal: any;
          if (inputContext && typeof inputContext === 'object' && propPath in inputContext) {
            actualVal = inputContext[propPath];
          } else {
            actualVal = inputContext;
          }

          let isMatch = false;
          if (op === 'equals' || !op) isMatch = String(actualVal) === String(targetVal);
          else if (op === 'greater_than') isMatch = Number(actualVal) > Number(targetVal);
          else if (op === 'contains') isMatch = String(actualVal).includes(String(targetVal));
          else isMatch = Boolean(actualVal);

          nodeResult = {
            nodeType: 'Router / IF Logic',
            branch: isMatch ? 'TRUE (Branch A)' : 'FALSE (Branch B)',
            evaluatedCondition: `${propPath} (${JSON.stringify(actualVal)}) ${op} ${targetVal}`,
            isMatch,
            outputData: inputContext,
          };
        } else if (isTelegram) {
          const rawChatId = (currentNode.data?.url as string) || '@my_channel';
          const rawMessage = (currentNode.data?.prompt as string) || (currentNode.data?.payload as string) || 'Notification from my-n8n';
          const token = (currentNode.data?.apiKey as string) || '';

          const chatId = inputContext ? evaluateTemplate(rawChatId, inputContext) : rawChatId;
          const text = inputContext ? evaluateTemplate(rawMessage, inputContext) : rawMessage;

          if (token && token.includes(':')) {
            try {
              const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: chatId, text }),
              });
              const json = await res.json();
              nodeStatus = res.status;
              nodeResult = json;
            } catch (err: any) {
              nodeStatus = 500;
              nodeResult = { error: err.message || 'Telegram send message failed' };
            }
          } else {
            nodeResult = {
              ok: true,
              status: 'sent_mock',
              details: {
                chatId,
                text,
                tokenUsed: token ? '●●●●' + token.slice(-4) : 'Mock Token',
                timestamp: new Date().toISOString(),
              },
            };
          }
        } else if (isPostgres) {
          const rawQuery = (currentNode.data?.code as string) || 'SELECT * FROM users;';
          const query = inputContext ? evaluateTemplate(rawQuery, inputContext) : rawQuery;

          nodeResult = {
            database: 'PostgreSQL',
            executedQuery: query,
            rowCount: 2,
            rows: [
              { id: 1, name: 'Alice', email: 'alice@example.com' },
              { id: 2, name: 'Bob', email: 'bob@example.com' },
            ],
            timestamp: new Date().toISOString(),
          };
        } else if (isCodeScript) {
          const defaultCode = `const items = Array.isArray($input) ? $input : [$input];\nreturn items.map(item => ({\n  ...item,\n  processedAt: new Date().toISOString(),\n  status: "success"\n}));`;
          let userCode = (currentNode.data?.code as string) || defaultCode;
          if (userCode.includes('Sample Item')) {
            userCode = userCode.replace('[{ id: 1, name: "Sample Item" }]', '[$input]');
          }
          const runner = new Function('$input', '$json', `
            'use strict';
            ${userCode}
          `);
          const output = runner(inputContext, inputContext);
          nodeResult = output !== undefined ? output : { status: 'executed', input: inputContext };
        } else if (isAgent) {
          const prompt = (currentNode.data?.prompt as string) || 'Process incoming data';
          nodeResult = {
            agent: currentNode.data?.label || 'AI Agent',
            prompt,
            receivedContext: inputContext,
            output: `[AI Agent Response] Successfully analyzed data context for "${currentNode.data?.label}".`,
            timestamp: new Date().toISOString(),
          };
        } else if (isApi) {
          const rawUrl = (currentNode.data?.url as string) || 'https://jsonplaceholder.typicode.com/posts/1';
          const method = (currentNode.data?.method as string) || 'GET';
          const apiKey = (currentNode.data?.apiKey as string) || '';

          // Evaluate template expressions in URL if inputContext is present
          const finalUrl = inputContext ? evaluateTemplate(rawUrl, inputContext) : rawUrl;

          // Prepare body for POST/PUT requests
          let reqBody: any = null;
          if (method !== 'GET') {
            if (currentNode.data?.payload) {
              reqBody = evaluateTemplate(currentNode.data.payload as string, inputContext);
            } else if (inputContext) {
              reqBody = JSON.stringify(inputContext);
            }
          }

          const fetchOptions: RequestInit = {
            method,
            headers: {
              'Content-Type': 'application/json',
              ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
            },
            ...(reqBody ? { body: typeof reqBody === 'string' ? reqBody : JSON.stringify(reqBody) } : {}),
          };

          const res = await fetch(finalUrl, fetchOptions);
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            nodeResult = await res.json();
          } else {
            const txt = await res.text();
            try {
              nodeResult = JSON.parse(txt);
            } catch {
              nodeResult = { responseText: txt, status: res.status };
            }
          }
          nodeStatus = res.status;
        } else {
          nodeResult = {
            processedBy: currentNode.data?.label || currentNode.id,
            inputReceived: inputContext,
            timestamp: new Date().toISOString(),
          };
        }
      } catch (err: any) {
        nodeStatus = 500;
        nodeResult = { error: err.message || 'Node execution failed' };
      }

      nodeOutputs.set(currentId, nodeResult);

      // Update node data with output & status
      setNodes((nds) =>
        nds.map((n) =>
          n.id === currentId
            ? {
                ...n,
                data: {
                  ...n.data,
                  isExecuting: false,
                  inputContext: inputContext,
                  lastResult: nodeResult,
                  lastStatus: nodeStatus,
                },
              }
            : n
        )
      );

      // Pause for visual feedback
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Decrement inDegree for dependent nodes
      const neighbors = adjList[currentId] || [];
      neighbors.forEach((nextId) => {
        inDegree[nextId] -= 1;
        if (inDegree[nextId] === 0) {
          queue.push(nextId);
        }
      });
    }

    const durationMs = Date.now() - startTime;

    // Save execution record
    createExecutionMutation.mutate({
      userId: user?.id || 'demo-user-1',
      workflowId: workflowId || 'demo-workflow',
      status: 'success',
      usedByTime: `${durationMs}ms`,
    });

    setIsExecuting(false);

    // Reset animated edge styles after short delay
    setTimeout(() => {
      setEdges((eds) =>
        eds.map((e) => ({
          ...e,
          animated: false,
          style: { stroke: '#2e3e34', strokeWidth: 2 },
        }))
      );
    }, 1000);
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
            onClick={() => setIsLibraryOpen(!isLibraryOpen)}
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
                onClick={() => handleAddNode(item)}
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
          onNodeDoubleClick={(_, node) => setSelectedNodeForConfig(node)}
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
        node={selectedNodeForConfig}
        nodes={nodes}
        edges={edges}
        isOpen={Boolean(selectedNodeForConfig)}
        onClose={() => setSelectedNodeForConfig(null)}
        onSaveNode={handleSaveNodeData}
      />
    </div>
  );
}