import { Node, Edge, NodeChange, EdgeChange, Connection } from '@xyflow/react';

export interface ExecutionCompleteData {
  userId: string;
  workflowId: string;
  status: string;
  usedByTime: string;
}

export interface NodeExecutionRecord {
  nodeId: string;
  label: string;
  category: string;
  status: number | string;
  output: any;
  inputContext?: any;
  executedAt: string;
  durationMs?: number;
}

export interface WorkflowState {
  nodes: Node[];
  edges: Edge[];
  selectedNode: Node | null;
  isLibraryOpen: boolean;
  isExecuting: boolean;
  saveStatus: string;
  workflowId: string | null;
  workflowTitle: string;
  nodeExecutionState: Record<string, NodeExecutionRecord>;

  setNodes: (nodes: Node[] | ((nds: Node[]) => Node[])) => void;
  setEdges: (edges: Edge[] | ((eds: Edge[]) => Edge[])) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  
  addNode: (preset: any) => void;
  updateNodeData: (nodeId: string, updatedData: Record<string, unknown>) => void;
  setSelectedNode: (node: Node | null) => void;
  setIsLibraryOpen: (isOpen: boolean) => void;
  toggleLibrary: () => void;
  setSaveStatus: (status: string) => void;
  setWorkflowData: (nodes: Node[], edges: Edge[], title?: string) => void;
  setWorkflowId: (id: string | null) => void;
  setNodeExecutionResult: (record: NodeExecutionRecord) => void;
  clearNodeExecutionState: () => void;

  executeWorkflow: (
    onExecutionComplete?: (executionData: ExecutionCompleteData) => void,
    userId?: string
  ) => Promise<void>;
}
