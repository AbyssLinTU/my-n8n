import { Node } from '@xyflow/react';
import { SingleNodeExecutionResult } from './types';

export function runDefaultNode(currentNode: Node, inputContext: any): SingleNodeExecutionResult {
  return {
    status: 200,
    result: {
      processedBy: currentNode.data?.label || currentNode.id,
      inputReceived: inputContext,
      timestamp: new Date().toISOString(),
    },
  };
}
