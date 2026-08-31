import { Node, Edge, NodeChange, EdgeChange, Connection } from '@xyflow/react';

export interface ExecutionCompleteData {
  userId: string;
  workflowId: string;
  status: string;
  usedByTime: string;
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

  // Actions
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

  executeWorkflow: (
    onExecutionComplete?: (executionData: ExecutionCompleteData) => void,
    userId?: string
  ) => Promise<void>;
}
