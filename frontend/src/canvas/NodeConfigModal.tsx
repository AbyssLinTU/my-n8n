'use client';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Node, Edge } from '@xyflow/react';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { getNodeTypeCategory, executeNodeStep } from './utils/nodeRunner';
import { ModalHeader, ModalInputPanel, ModalNodeForm, ModalOutputPanel } from './components/modal';
import { NodeFormValues } from './components/modal/types';
import { useWorkflowStore } from '../store/useWorkflowStore';

interface NodeConfigModalProps {
  node?: Node | null;
  nodes?: Node[];
  edges?: Edge[];
  isOpen?: boolean;
  onClose?: () => void;
  onSaveNode?: (nodeId: string, updatedData: any) => void;
}

export const NodeConfigModal: React.FC<NodeConfigModalProps> = ({
  node: propNode,
  nodes: propNodes,
  edges: propEdges,
  isOpen: propIsOpen,
  onClose: propOnClose,
  onSaveNode: propOnSaveNode,
}) => {
  const storeNode = useWorkflowStore((s) => s.selectedNode);
  const storeNodes = useWorkflowStore((s) => s.nodes);
  const storeEdges = useWorkflowStore((s) => s.edges);
  const storeUpdateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const storeSetSelectedNode = useWorkflowStore((s) => s.setSelectedNode);
  const nodeExecutionState = useWorkflowStore((s: any) => s.nodeExecutionState) || {};
  const setNodeExecutionResult = useWorkflowStore((s: any) => s.setNodeExecutionResult);

  const node = propNode !== undefined ? propNode : storeNode;
  const nodes = propNodes !== undefined ? propNodes : storeNodes;
  const edges = propEdges !== undefined ? propEdges : storeEdges;
  const isOpen = propIsOpen !== undefined ? propIsOpen : Boolean(node);
  const onClose = propOnClose ?? (() => storeSetSelectedNode(null));
  const onSaveNode = propOnSaveNode ?? storeUpdateNodeData;

  const category = getNodeTypeCategory(node);
  const [resolvedInputContext, setResolvedInputContext] = useState<any>(node?.data?.inputContext);
  const [activeField, setActiveField] = useState<keyof NodeFormValues>('url');

  const { register, watch, reset, getValues, setValue } = useForm<NodeFormValues>({
    defaultValues: {
      label: '',
      apiKey: '',
      table: '',
      column: '',
      value: '',
      model: '',
      url: 'https://jsonplaceholder.typicode.com/posts/1',
      method: 'GET',
      prompt: 'You are a helpful AI assistant.',
      code: 'const items = Array.isArray($input) ? $input : [$input];\nreturn items.map(item => ({\n  ...item,\n  processedAt: new Date().toISOString(),\n  status: "success"\n}));',
      payload: '[\n  {\n    "id": 1,\n    "title": "sample input payload"\n  }\n]',
    },
  });

  const testMutation = useMutation({
    mutationFn: async (formValues: NodeFormValues) => {
      let parsedInput: any;
      try {
        parsedInput = JSON.parse(formValues.payload);
      } catch {
        parsedInput = resolvedInputContext || node?.data?.inputContext || { id: 1, value: 'input_data' };
      }

      const globalOutputs: Record<string, any> = {};
      for (const [key, val] of Object.entries(globalStateMap)) {
        globalOutputs[key] = (val as any)?.output !== undefined ? (val as any).output : val;
        if ((val as any)?.label) {
          globalOutputs[(val as any).label] = globalOutputs[key];
        }
      }

      return executeNodeStep({
        category,
        url: formValues.url,
        apiKey: formValues.apiKey,
        table: formValues.table,
        column: formValues.column,
        value: formValues.value,
        model: formValues.model,
        prompt: formValues.prompt,
        code: formValues.code,
        payload: formValues.payload,
        method: formValues.method,
        parsedInput,
        globalNodes: globalOutputs,
        nodeId: node?.id,
      });
    },
    onSuccess: (data) => {
      if (!node) return;
      const resOutput = data?.testResult?.output !== undefined ? data.testResult.output : data?.testResult;
      if (typeof setNodeExecutionResult === 'function') {
        setNodeExecutionResult({
          nodeId: node.id,
          label: getValues('label') || node.data?.label || node.id,
          category,
          status: data.status,
          output: resOutput,
          inputContext: resolvedInputContext,
          executedAt: new Date().toISOString(),
        });
      }
    },
  });

  useEffect(() => {
    if (node) {
      testMutation.reset();

      let computedContext: any = undefined;
      if (edges && nodes) {
        const incomingEdges = edges.filter((e) => e.target === node.id);
        const parentOutputs = incomingEdges
          .map((e) => nodes.find((n) => n.id === e.source)?.data?.lastResult)
          .filter((res) => res !== undefined && res !== null);

        if (parentOutputs.length === 1) {
          computedContext = parentOutputs[0];
        } else if (parentOutputs.length > 1) {
          computedContext = parentOutputs;
        }
      }

      if (computedContext === undefined) {
        computedContext = node.data?.inputContext;
      }

      setResolvedInputContext(computedContext);

      const rawCode = node.data?.code as string;
      const sanitizedCode =
        rawCode && rawCode.includes('Sample Item')
          ? rawCode.replace('[{ id: 1, name: "Sample Item" }]', '[$input]')
          : rawCode;

      const initialPayload =
        computedContext !== undefined
          ? JSON.stringify(computedContext, null, 2)
          : (node.data?.payload as string) ||
            '[\n  {\n    "id": 1,\n    "title": "sample input payload"\n  }\n]';

      reset({
        label:
          (node.data?.label as string) ||
          (category === 'agent'
            ? 'AI Agent'
            : category === 'code'
            ? 'Code Script'
            : category === 'router'
            ? 'Router'
            : category === 'transform'
            ? 'Transform'
            : category === 'crypto'
            ? 'Crypto'
            : category === 'slack'
            ? 'Slack'
            : category === 'email'
            ? 'Email'
            : category === 'delay'
            ? 'Delay'
            : category === 'merge'
            ? 'Merge'
            : category === 'trigger'
            ? 'Trigger'
            : 'Standard Node'),
        apiKey: (node.data?.apiKey as string) || '',
        url: (node.data?.url as string) || 'https://jsonplaceholder.typicode.com/posts/1',
        method: (node.data?.method as string) || (category === 'router' ? 'equals' : 'GET'),
        prompt: (node.data?.prompt as string) || 'You are a helpful AI assistant.',
        code:
          sanitizedCode ||
          'const items = Array.isArray($input) ? $input : [$input];\nreturn items.map(item => ({\n  ...item,\n  processedAt: new Date().toISOString(),\n  status: "success"\n}));',
        payload: initialPayload,
      });
    }
  }, [node, category, nodes, edges, reset]);

  const globalStateMap = useMemo(() => {
    const combined: Record<string, any> = { ...nodeExecutionState };
    if (nodes) {
      for (const n of nodes) {
        if (n.data?.lastResult !== undefined && !combined[n.id]) {
          combined[n.id] = {
            nodeId: n.id,
            label: (n.data?.label as string) || n.id,
            category: getNodeTypeCategory(n),
            status: n.data?.lastStatus ?? 200,
            output: n.data?.lastResult,
            inputContext: n.data?.inputContext,
            executedAt: new Date().toISOString(),
          };
        }
      }
    }
    return combined;
  }, [nodeExecutionState, nodes]);

  const handleInsertExpression = (expr: string) => {
    const currentVal = getValues(activeField) || '';
    const newVal = currentVal ? `${currentVal} ${expr}` : expr;
    setValue(activeField, newVal, { shouldDirty: true, shouldTouch: true });
  };

  const handleSave = () => {
    if (!node) return;
    const values = getValues();
    const currentResult = testMutation.data?.testResult ?? node.data?.lastResult;
    const currentStatus = testMutation.data?.status ?? node.data?.lastStatus;
    const finalResult = currentResult?.output !== undefined ? currentResult.output : currentResult;

    const updatedData = {
      ...(node.data || {}),
      ...values,
      nodeType: category,
      inputContext: resolvedInputContext,
      lastResult: finalResult,
      lastStatus: currentStatus,
    };

    if (typeof setNodeExecutionResult === 'function' && finalResult !== undefined) {
      setNodeExecutionResult({
        nodeId: node.id,
        label: values.label || (node.data?.label as string) || node.id,
        category,
        status: currentStatus || 200,
        output: finalResult,
        inputContext: resolvedInputContext,
        executedAt: new Date().toISOString(),
      });
    }

    onSaveNode(node.id, updatedData);
    onClose();
  };

  const handleSaveRef = useRef(handleSave);
  handleSaveRef.current = handleSave;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        handleSaveRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen || !node) return null;

  const handleTestCall = () => {
    const formValues = getValues();
    testMutation.mutate(formValues);
  };

  const displayInputContext = resolvedInputContext !== undefined ? resolvedInputContext : node.data?.inputContext;

  const currentStatus = testMutation.isPending
    ? 'Executing...'
    : testMutation.data?.status ?? (node.data?.lastStatus as string | number) ?? '';

  const currentResult = testMutation.isError
    ? { error: testMutation.error?.message || 'Execution failed' }
    : testMutation.data?.testResult ?? node.data?.lastResult ?? null;

  const formLabel = watch('label');

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleSave();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200"
    >
      <div className="w-[96vw] max-w-[1680px] h-[90vh] rounded-2xl bg-bg border border-border shadow-2xl overflow-hidden flex flex-col">
        <ModalHeader category={category} label={formLabel} nodeId={node.id} onSave={handleSave} />

        <div className="flex-1 grid grid-cols-12 min-h-0 overflow-hidden bg-bg">
          <ModalInputPanel
            displayInputContext={displayInputContext}
            register={register}
            globalExecutionState={globalStateMap}
            currentNodeId={node.id}
            onInsertExpression={handleInsertExpression}
          />
          <ModalNodeForm
            category={category}
            register={register}
            watch={watch}
            setValue={setValue}
            getValues={getValues}
            isExecuting={testMutation.isPending}
            onRunTest={handleTestCall}
            activeField={activeField}
            onFieldFocus={setActiveField}
          />
          <ModalOutputPanel status={currentStatus} testResult={currentResult} />
        </div>
      </div>
    </div>
  );
};