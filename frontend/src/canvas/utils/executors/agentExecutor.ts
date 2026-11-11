import { Node } from '@xyflow/react';
import { SingleNodeExecutionResult } from './types';

export async function runAgentNode(currentNode: Node, _inputContext: any): Promise<SingleNodeExecutionResult> {
  const prompt = (currentNode.data?.prompt as string) || 'Process incoming data';
  return {
    status: 200,
    result: {
      agent: currentNode.data?.label || 'AI Agent',
      prompt,
      output: `[AI Agent Response] Successfully analyzed data context for "${currentNode.data?.label}".`,
      timestamp: new Date().toISOString(),
    },
  };
}
