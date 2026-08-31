import { create } from 'zustand';
import {
  Node,
  Edge,
  NodeChange,
  EdgeChange,
  Connection,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  MarkerType,
} from '@xyflow/react';
import { initialNodes, initialEdges, nodePresets } from '../canvas/initialData';
import {
  executeSingleNode,
  prepareInputContext,
} from '../canvas/utils/workflowExecutor';
import { WorkflowState } from '../types';

const DEFAULT_EDGE_STYLE = { stroke: '#2e3e34', strokeWidth: 2 };
const ACTIVE_EDGE_STYLE = { stroke: '#10b981', strokeWidth: 3 };
const STEP_ANIMATION_DELAY_MS = 400;
const STEP_PAUSE_DELAY_MS = 500;
const CLEANUP_ANIMATION_DELAY_MS = 1000;
const DEFAULT_WORKFLOW_ID = 'demo-workflow';
const DEFAULT_USER_ID = 'demo-user-1';

export type { WorkflowState };

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  selectedNode: null,
  isLibraryOpen: false,
  isExecuting: false,
  saveStatus: '',
  workflowId: null,
  workflowTitle: 'Untitled Workflow',

  setNodes: (nodesInput) => {
    if (typeof nodesInput === 'function') {
      set({ nodes: nodesInput(get().nodes) });
    } else {
      set({ nodes: nodesInput });
    }
  },

  setEdges: (edgesInput) => {
    if (typeof edgesInput === 'function') {
      set({ edges: edgesInput(get().edges) });
    } else {
      set({ edges: edgesInput });
    }
  },

  onNodesChange: (changes: NodeChange[]) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },

  onEdgesChange: (changes: EdgeChange[]) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },

  onConnect: (connection: Connection) => {
    set({
      edges: addEdge(
        {
          ...connection,
          markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
        },
        get().edges
      ),
    });
  },

  addNode: (preset) => {
    const { nodes } = get();
    const uniqueId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const id = `node-${uniqueId}`;
    const isHttpPreset = preset.nodeType === 'http' || preset.label.toLowerCase().includes('http');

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
        url: isHttpPreset ? 'https://jsonplaceholder.typicode.com/posts/1' : undefined,
        method: isHttpPreset ? 'GET' : undefined,
      },
    };
    set({
      nodes: [...nodes, newNode],
      isLibraryOpen: false,
    });
  },

  updateNodeData: (nodeId: string, updatedData: Record<string, unknown>) => {
    set({
      nodes: get().nodes.map((n) => (n.id === nodeId ? { ...n, data: { ...n.data, ...updatedData } } : n)),
    });
    // If updated node is currently selected, refresh selectedNode reference
    const sel = get().selectedNode;
    if (sel && sel.id === nodeId) {
      set({
        selectedNode: { ...sel, data: { ...sel.data, ...updatedData } },
      });
    }
  },

  setSelectedNode: (node) => set({ selectedNode: node }),
  setIsLibraryOpen: (isOpen) => set({ isLibraryOpen: isOpen }),
  toggleLibrary: () => set((state) => ({ isLibraryOpen: !state.isLibraryOpen })),
  setSaveStatus: (status) => set({ saveStatus: status }),
  setWorkflowId: (id) => set({ workflowId: id }),

  setWorkflowData: (nodes, edges, title) => {
    set({
      nodes,
      edges,
      ...(title ? { workflowTitle: title } : {}),
    });
  },

  executeWorkflow: async (onExecutionComplete, userId = DEFAULT_USER_ID) => {
    const { isExecuting, nodes, edges, workflowId } = get();
    if (isExecuting) return;

    set({ isExecuting: true });

    // Reset edge styles to default
    set({
      edges: edges.map((e) => ({
        ...e,
        animated: false,
        style: DEFAULT_EDGE_STYLE,
      })),
    });

    // Build graph topological structure
    const inDegree: Record<string, number> = {};
    const adjList: Record<string, string[]> = {};
    const predList: Record<string, string[]> = {};

    nodes.forEach((n) => {
      inDegree[n.id] = 0;
      adjList[n.id] = [];
      predList[n.id] = [];
    });

    edges.forEach((e) => {
      if (inDegree[e.target] !== undefined) inDegree[e.target] += 1;
      if (adjList[e.source]) adjList[e.source].push(e.target);
      if (predList[e.target]) predList[e.target].push(e.source);
    });

    const queue = nodes.filter((n) => inDegree[n.id] === 0).map((n) => n.id);
    const nodeOutputs = new Map<string, any>();
    const startTime = Date.now();

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const currentNode = get().nodes.find((n) => n.id === currentId);
      if (!currentNode) continue;

      // Mark current node as visually executing
      set({
        nodes: get().nodes.map((n) =>
          n.id === currentId ? { ...n, data: { ...n.data, isExecuting: true } } : n
        ),
      });

      // Animate incoming edges
      set({
        edges: get().edges.map((e) =>
          e.target === currentId ? { ...e, animated: true, style: ACTIVE_EDGE_STYLE } : e
        ),
      });

      await new Promise((resolve) => setTimeout(resolve, STEP_ANIMATION_DELAY_MS));

      // Gather outputs from predecessor nodes
      const predIds = predList[currentId] || [];
      const rawPredOutputs = predIds
        .map((pid) => nodeOutputs.get(pid))
        .filter((val) => val !== undefined && val !== null);

      const inputContext = prepareInputContext(rawPredOutputs);

      // Delegate single node execution
      const { result: nodeResult, status: nodeStatus } = await executeSingleNode(
        currentNode,
        inputContext
      );

      nodeOutputs.set(currentId, nodeResult);

      // Update node in store with status and result
      set({
        nodes: get().nodes.map((n) =>
          n.id === currentId
            ? {
              ...n,
              data: {
                ...n.data,
                isExecuting: false,
                inputContext,
                lastResult: nodeResult,
                lastStatus: nodeStatus,
              },
            }
            : n
        ),
      });

      await new Promise((resolve) => setTimeout(resolve, STEP_PAUSE_DELAY_MS));

      const neighbors = adjList[currentId] || [];
      neighbors.forEach((nextId) => {
        inDegree[nextId] -= 1;
        if (inDegree[nextId] === 0) {
          queue.push(nextId);
        }
      });
    }

    const durationMs = Date.now() - startTime;

    if (onExecutionComplete) {
      onExecutionComplete({
        userId,
        workflowId: workflowId || DEFAULT_WORKFLOW_ID,
        status: 'success',
        usedByTime: `${durationMs}ms`,
      });
    }

    set({ isExecuting: false });

    setTimeout(() => {
      set({
        edges: get().edges.map((e) => ({
          ...e,
          animated: false,
          style: DEFAULT_EDGE_STYLE,
        })),
      });
    }, CLEANUP_ANIMATION_DELAY_MS);
  },
}));

