'use client'
import React, { useState, useEffect } from 'react';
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
  // Read from Zustand store as fallback / default
  const storeNode = useWorkflowStore((s) => s.selectedNode);
  const storeNodes = useWorkflowStore((s) => s.nodes);
  const storeEdges = useWorkflowStore((s) => s.edges);
  const storeUpdateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const storeSetSelectedNode = useWorkflowStore((s) => s.setSelectedNode);

  const node = propNode !== undefined ? propNode : storeNode;
  const nodes = propNodes !== undefined ? propNodes : storeNodes;
  const edges = propEdges !== undefined ? propEdges : storeEdges;
  const isOpen = propIsOpen !== undefined ? propIsOpen : Boolean(node);
  const onClose = propOnClose ?? (() => storeSetSelectedNode(null));
  const onSaveNode = propOnSaveNode ?? storeUpdateNodeData;

  const category = getNodeTypeCategory(node);
  const [resolvedInputContext, setResolvedInputContext] = useState<any>(node?.data?.inputContext);

  const { register, watch, reset, getValues } = useForm<NodeFormValues>({
    defaultValues: {
      label: '',
      apiKey: '',
      url: 'https://jsonplaceholder.typicode.com/posts/1',
      method: 'GET',
      prompt: 'You are a helpful AI assistant.',
      code: `// JavaScript Code Execution\n// Available variables: $input, $json\n\nconst items = Array.isArray($input) ? $input : [$input];\nreturn items.map(item => ({\n  ...item,\n  processedAt: new Date().toISOString(),\n  status: "success"\n}));`,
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

      return executeNodeStep({
        category,
        url: formValues.url,
        apiKey: formValues.apiKey,
        prompt: formValues.prompt,
        code: formValues.code,
        payload: formValues.payload,
        method: formValues.method,
        parsedInput,
      });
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
      const sanitizedCode = rawCode && rawCode.includes('Sample Item')
        ? rawCode.replace('[{ id: 1, name: "Sample Item" }]', '[$input]')
        : rawCode;

      const initialPayload = computedContext !== undefined
        ? JSON.stringify(computedContext, null, 2)
        : (node.data?.payload as string) || '[\n  {\n    "id": 1,\n    "title": "sample input payload"\n  }\n]';

      reset({
        label: (node.data?.label as string) || (category === 'agent' ? 'AI Agent' : category === 'code' ? 'Code Script' : 'Standard Node'),
        apiKey: (node.data?.apiKey as string) || '',
        url: (node.data?.url as string) || 'https://jsonplaceholder.typicode.com/posts/1',
        method: (node.data?.method as string) || 'GET',
        prompt: (node.data?.prompt as string) || 'You are a helpful AI assistant.',
        code: sanitizedCode || `// JavaScript Code Execution\n// Available variables: $input, $json\n\nconst items = Array.isArray($input) ? $input : [$input];\nreturn items.map(item => ({\n  ...item,\n  processedAt: new Date().toISOString(),\n  status: "success"\n}));`,
        payload: initialPayload,
      });
    }
  }, [node, category, nodes, edges, reset]);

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
    onSaveNode(node.id, updatedData);
    onClose();
  };

  const handleSaveRef = React.useRef(handleSave);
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
      <div className="w-[95vw] max-w-7xl h-[88vh] rounded-2xl bg-[#121814] border border-[#233229] shadow-2xl overflow-hidden flex flex-col">
        <ModalHeader category={category} label={formLabel} nodeId={node.id} onSave={handleSave} />

        <div className="flex-1 grid grid-cols-12 min-h-0 overflow-hidden bg-[#0d120e]">
          <ModalInputPanel
            displayInputContext={displayInputContext}
            register={register}
          />
          <ModalNodeForm
            category={category}
            register={register}
            watch={watch}
            isExecuting={testMutation.isPending}
            onRunTest={handleTestCall}
          />
          <ModalOutputPanel status={currentStatus} testResult={currentResult} />
        </div>
      </div>
    </div>
  );
};
