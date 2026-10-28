import { useWorkflowStore } from '../store/useWorkflowStore';
import { nodePresets } from '../canvas/initialData';

describe('useWorkflowStore', () => {
  beforeEach(() => {
    const store = useWorkflowStore.getState();
    store.setWorkflowData([], [], 'Untitled Workflow');
    store.setSelectedNode(null);
    store.setIsLibraryOpen(false);
    store.setSaveStatus('');
    store.setWorkflowId(null);
  });

  it('initializes with default values', () => {
    const state = useWorkflowStore.getState();
    expect(state.selectedNode).toBeNull();
    expect(state.isLibraryOpen).toBe(false);
    expect(state.isExecuting).toBe(false);
  });

  it('updates nodes and edges using setNodes and setEdges', () => {
    const mockNode = { id: 'node-1', position: { x: 0, y: 0 }, data: { label: 'Test' } };
    const mockEdge = { id: 'edge-1', source: 'node-1', target: 'node-2' };

    useWorkflowStore.getState().setNodes([mockNode]);
    expect(useWorkflowStore.getState().nodes).toEqual([mockNode]);

    useWorkflowStore.getState().setEdges([mockEdge]);
    expect(useWorkflowStore.getState().edges).toEqual([mockEdge]);

    useWorkflowStore.getState().setNodes((prev) => [...prev, { id: 'node-2', position: { x: 10, y: 10 }, data: {} }]);
    expect(useWorkflowStore.getState().nodes).toHaveLength(2);
  });

  it('adds a node from preset', () => {
    const preset = nodePresets[0];
    useWorkflowStore.getState().addNode(preset);

    const nodes = useWorkflowStore.getState().nodes;
    expect(nodes).toHaveLength(1);
    expect(nodes[0].data.label).toBe(preset.label);
    expect(useWorkflowStore.getState().isLibraryOpen).toBe(false);
  });

  it('updates node data correctly and refreshes selectedNode if matches', () => {
    const mockNode = { id: 'node-1', position: { x: 0, y: 0 }, data: { label: 'Original' } };
    useWorkflowStore.getState().setNodes([mockNode]);
    useWorkflowStore.getState().setSelectedNode(mockNode);

    useWorkflowStore.getState().updateNodeData('node-1', { label: 'Updated' });

    expect(useWorkflowStore.getState().nodes[0].data.label).toBe('Updated');
    expect(useWorkflowStore.getState().selectedNode?.data.label).toBe('Updated');
  });

  it('toggles library open state', () => {
    expect(useWorkflowStore.getState().isLibraryOpen).toBe(false);
    useWorkflowStore.getState().toggleLibrary();
    expect(useWorkflowStore.getState().isLibraryOpen).toBe(true);
    useWorkflowStore.getState().toggleLibrary();
    expect(useWorkflowStore.getState().isLibraryOpen).toBe(false);
  });

  it('executes workflow successfully across nodes', async () => {
    const triggerNode = {
      id: 'node-trigger',
      type: 'default',
      position: { x: 0, y: 0 },
      data: { label: 'Webhook Trigger', isTrigger: true },
    };
    const codeNode = {
      id: 'node-code',
      type: 'codeNode',
      position: { x: 100, y: 0 },
      data: { label: 'Transform Code', code: 'return { result: $input.data.id + 10 };' },
    };
    const edge = { id: 'e1-2', source: 'node-trigger', target: 'node-code' };

    useWorkflowStore.getState().setWorkflowData([triggerNode, codeNode], [edge], 'Test Flow');

    const onComplete = jest.fn();
    await useWorkflowStore.getState().executeWorkflow(onComplete, 'user-123');

    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 'user-123',
        status: 'success',
      })
    );

    const updatedNodes = useWorkflowStore.getState().nodes;
    const executedCodeNode = updatedNodes.find((n) => n.id === 'node-code');
    expect(executedCodeNode?.data.lastStatus).toBe(200);
    expect(executedCodeNode?.data.lastResult).toEqual({ result: 11 });
  });

  it('marks execution status as FAILED when a node encounters error >= 400', async () => {
    const errorNode = {
      id: 'node-error',
      type: 'default',
      position: { x: 0, y: 0 },
      data: {
        label: 'HTTP Error Node',
        nodeType: 'http',
        url: 'https://invalid-nonexistent-domain.test/fail',
      },
    };
    useWorkflowStore.getState().setWorkflowData([errorNode], [], 'Failing Flow');

    const onComplete = jest.fn();
    await useWorkflowStore.getState().executeWorkflow(onComplete, 'user-123');

    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'FAILED',
      })
    );
  });

  it('traverses only matching router branch when sourceHandle is specified', async () => {
    const routerNode = {
      id: 'node-router',
      type: 'default',
      position: { x: 0, y: 0 },
      data: {
        label: 'Router Node',
        nodeType: 'router',
        url: 'val',
        method: 'equals',
        apiKey: '10',
      },
    };
    const trueNode = {
      id: 'node-true',
      type: 'codeNode',
      position: { x: 100, y: -50 },
      data: { label: 'True Branch', code: 'return { branch: "true" };' },
    };
    const falseNode = {
      id: 'node-false',
      type: 'codeNode',
      position: { x: 100, y: 50 },
      data: { label: 'False Branch', code: 'return { branch: "false" };' },
    };
    const trueEdge = {
      id: 'e-true',
      source: 'node-router',
      target: 'node-true',
      sourceHandle: 'true',
    };
    const falseEdge = {
      id: 'e-false',
      source: 'node-router',
      target: 'node-false',
      sourceHandle: 'false',
    };

    useWorkflowStore.getState().setWorkflowData(
      [routerNode, trueNode, falseNode],
      [trueEdge, falseEdge],
      'Router Flow'
    );

    const onComplete = jest.fn();
    await useWorkflowStore.getState().executeWorkflow(onComplete, 'user-123');

    const updatedNodes = useWorkflowStore.getState().nodes;
    const executedTrueNode = updatedNodes.find((n) => n.id === 'node-true');
    const executedFalseNode = updatedNodes.find((n) => n.id === 'node-false');

    expect(executedFalseNode?.data.lastStatus).toBe(200);
    expect(executedTrueNode?.data.lastStatus).toBeUndefined();
  });
});
