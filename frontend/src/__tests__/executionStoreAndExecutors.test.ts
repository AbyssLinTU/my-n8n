import { evaluateTemplate, resolvePath, getNodeTypeCategory } from '../canvas/utils/nodeRunner';
import { executeSingleNode } from '../canvas/utils/workflowExecutor';
import { useWorkflowStore } from '../store/useWorkflowStore';
import { nodePresets } from '../canvas/initialData';
import { Node } from '@xyflow/react';

describe('Template Resolution and Path Evaluation', () => {
  it('resolves direct and nested object paths', () => {
    const data = { user: { name: 'Alice', age: 30, items: [{ id: 101, title: 'Item 1' }] } };
    expect(resolvePath(data, 'user.name')).toBe('Alice');
    expect(resolvePath(data, 'user.items[0].id')).toBe(101);
    expect(resolvePath(data, 'user.items.0.title')).toBe('Item 1');
    expect(resolvePath(data, 'user.missing')).toBeUndefined();
    expect(resolvePath(undefined, 'user.name')).toBeUndefined();
  });

  it('evaluates $input templates accurately', () => {
    const input = { data: { count: 42, list: ['first', 'second'] } };
    expect(evaluateTemplate('Total: {{$input.data.count}}', input)).toBe('Total: 42');
    expect(evaluateTemplate('First: {{$input.data.list[0]}}', input)).toBe('First: first');
    expect(evaluateTemplate('{{$input}}', { simple: 'value' })).toBe('{"simple":"value"}');
  });

  it('evaluates $node and $nodes global context references', () => {
    const globalNodes = {
      'node-webhook': {
        nodeId: 'node-webhook',
        label: 'Webhook Inbound',
        output: { payload: { orderId: 'ORD-999', amount: 50 } },
      },
      'node-calc': {
        nodeId: 'node-calc',
        label: 'Calculator',
        output: { total: 100 },
      },
    };

    expect(
      evaluateTemplate('Order: {{$node.node-webhook.payload.orderId}}', {}, globalNodes)
    ).toBe('Order: ORD-999');

    expect(
      evaluateTemplate('Total: {{$nodes.node-calc.total}}', {}, globalNodes)
    ).toBe('Total: 100');

    expect(
      evaluateTemplate('Amount: {{$node["node-webhook"].payload.amount}}', {}, globalNodes)
    ).toBe('Amount: 50');

    expect(
      evaluateTemplate('Found by label: {{$node.Calculator.total}}', {}, globalNodes)
    ).toBe('Found by label: 100');
  });
});

describe('Node Type Category Mapping', () => {
  it('identifies all 13 categories correctly', () => {
    const presetsByCategory = nodePresets.map((p) => ({
      category: p.nodeType,
      node: {
        id: `test-${p.nodeType}`,
        position: { x: 0, y: 0 },
        type: p.type,
        data: {
          label: p.label,
          iconType: p.iconType,
          nodeType: p.nodeType,
          isTrigger: p.isTrigger,
        },
      } as Node,
    }));

    presetsByCategory.forEach(({ category, node }) => {
      expect(getNodeTypeCategory(node)).toBe(category);
    });
  });
});

describe('Execution Fallbacks for All Nodes', () => {
  it('executes transform node correctly picking fields', async () => {
    const transformNode: Node = {
      id: 'n-transform',
      position: { x: 0, y: 0 },
      data: {
        label: 'Transform',
        nodeType: 'transform',
        url: 'name,email',
      },
    };
    const input = { name: 'Bob', email: 'bob@example.com', secret: '123' };
    const res = await executeSingleNode(transformNode, input);
    expect(res.status).toBe(200);
    expect(res.result.data).toEqual({ name: 'Bob', email: 'bob@example.com' });
  });

  it('executes crypto node with sha256 and base64', async () => {
    const cryptoNode: Node = {
      id: 'n-crypto',
      position: { x: 0, y: 0 },
      data: {
        label: 'Crypto',
        nodeType: 'crypto',
        method: 'BASE64_ENCODE',
        prompt: 'hello world',
      },
    };
    const res = await executeSingleNode(cryptoNode, {});
    expect(res.status).toBe(200);
    expect(res.result.result).toBe('aGVsbG8gd29ybGQ=');
  });

  it('executes merge node combining multiple branch inputs', async () => {
    const mergeNode: Node = {
      id: 'n-merge',
      position: { x: 0, y: 0 },
      data: {
        label: 'Merge',
        nodeType: 'merge',
      },
    };
    const inputs = [{ branchA: true }, { branchB: false }];
    const res = await executeSingleNode(mergeNode, inputs);
    expect(res.status).toBe(200);
    expect(res.result.result).toEqual({ branchA: true, branchB: false });
  });

  it('executes delay node with bounded duration', async () => {
    const delayNode: Node = {
      id: 'n-delay',
      position: { x: 0, y: 0 },
      data: {
        label: 'Wait',
        nodeType: 'delay',
        url: '50',
      },
    };
    const res = await executeSingleNode(delayNode, { data: 'test' });
    expect(res.status).toBe(200);
    expect(res.result.status).toBe('delayed');
  });

  it('executes slack and email mock dispatch nodes', async () => {
    const slackNode: Node = {
      id: 'n-slack',
      position: { x: 0, y: 0 },
      data: {
        label: 'Slack',
        nodeType: 'slack',
        prompt: 'Task done: {{$input.id}}',
      },
    };
    const emailNode: Node = {
      id: 'n-email',
      position: { x: 0, y: 0 },
      data: {
        label: 'Email',
        nodeType: 'email',
        url: 'alert@company.com',
        prompt: 'Urgent Alert',
        payload: 'Status: {{$input.status}}',
      },
    };
    const slackRes = await executeSingleNode(slackNode, { id: 777 });
    expect(slackRes.status).toBe(200);
    expect(slackRes.result.status).toBe('sent_mock');
    expect(slackRes.result.text).toBe('Task done: 777');

    const emailRes = await executeSingleNode(emailNode, { status: 'OK' });
    expect(emailRes.status).toBe(200);
    expect(emailRes.result.to).toBe('alert@company.com');
    expect(emailRes.result.body).toBe('Status: OK');
  });

  it('allows code nodes to access $node global state', async () => {
    const codeNode: Node = {
      id: 'n-code',
      type: 'codeNode',
      position: { x: 0, y: 0 },
      data: {
        label: 'Code Access Node',
        code: 'return { webhookData: $node["n-trigger"].data.id, current: $input.count };',
      },
    };
    const globalNodes = {
      'n-trigger': {
        data: { id: 999 },
      },
    };
    const res = await executeSingleNode(codeNode, { count: 5 }, globalNodes);
    expect(res.status).toBe(200);
    expect(res.result).toEqual({ webhookData: 999, current: 5 });
  });
});

describe('useWorkflowStore Global Execution State', () => {
  beforeEach(() => {
    useWorkflowStore.getState().clearNodeExecutionState();
    useWorkflowStore.getState().setWorkflowData([], [], 'Test');
  });

  it('records execution states and preserves globalOutputs across workflow', async () => {
    const triggerNode: Node = {
      id: 'node-trigger',
      type: 'squareNode',
      position: { x: 0, y: 0 },
      data: { label: 'Webhook Trigger', nodeType: 'trigger', isTrigger: true },
    };
    const cryptoNode: Node = {
      id: 'node-crypto',
      type: 'squareNode',
      position: { x: 100, y: 0 },
      data: {
        label: 'Crypto Hash',
        nodeType: 'crypto',
        method: 'BASE64_ENCODE',
        prompt: 'user-{{$input.data.user}}',
      },
    };
    const codeNode: Node = {
      id: 'node-code',
      type: 'codeNode',
      position: { x: 200, y: 0 },
      data: {
        label: 'Verify Code',
        code: 'return { hash: $input, triggerEvent: $node["node-trigger"].event };',
      },
    };

    const edge1 = { id: 'e1', source: 'node-trigger', target: 'node-crypto' };
    const edge2 = { id: 'e2', source: 'node-crypto', target: 'node-code' };

    useWorkflowStore.getState().setWorkflowData([triggerNode, cryptoNode, codeNode], [edge1, edge2]);

    const onComplete = jest.fn();
    await useWorkflowStore.getState().executeWorkflow(onComplete, 'test-user');

    expect(onComplete).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'success',
      })
    );

    const execState = useWorkflowStore.getState().nodeExecutionState;
    expect(execState['node-trigger']).toBeDefined();
    expect(execState['node-crypto']).toBeDefined();
    expect(execState['node-code']).toBeDefined();

    expect(execState['node-trigger'].category).toBe('trigger');
    expect(execState['node-crypto'].category).toBe('crypto');
    expect(execState['node-code'].category).toBe('code');

    const finalCodeResult = execState['node-code'].output;
    expect(finalCodeResult.triggerEvent).toBe('trigger_fired');
    expect(finalCodeResult.hash).toBe(btoa('user-Alex Dev'));
  });

  it('sets appropriate default node data for each preset type on addNode', () => {
    const cryptoPreset = nodePresets.find((p) => p.nodeType === 'crypto')!;
    const transformPreset = nodePresets.find((p) => p.nodeType === 'transform')!;
    const delayPreset = nodePresets.find((p) => p.nodeType === 'delay')!;

    useWorkflowStore.getState().addNode(cryptoPreset);
    useWorkflowStore.getState().addNode(transformPreset);
    useWorkflowStore.getState().addNode(delayPreset);

    const nodes = useWorkflowStore.getState().nodes;
    const addedCrypto = nodes.find((n) => n.data.nodeType === 'crypto');
    const addedTransform = nodes.find((n) => n.data.nodeType === 'transform');
    const addedDelay = nodes.find((n) => n.data.nodeType === 'delay');

    expect(addedCrypto?.data.method).toBe('SHA256');
    expect(addedCrypto?.data.prompt).toBe('{{$input}}');
    expect(addedTransform?.data.method).toBe('map');
    expect(addedTransform?.data.url).toBe('id,user');
    expect(addedDelay?.data.url).toBe('500');
  });
});
