import { Node } from '@xyflow/react';
import { SingleNodeExecutionResult } from './types';

export async function runRouterNode(currentNode: Node, inputContext: any): Promise<SingleNodeExecutionResult> {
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

  return {
    status: 200,
    result: {
      nodeType: 'Router / IF Logic',
      branch: isMatch ? 'TRUE (Branch A)' : 'FALSE (Branch B)',
      evaluatedCondition: `${propPath} (${JSON.stringify(actualVal)}) ${op} ${targetVal}`,
      isMatch,
      outputData: inputContext,
    },
  };
}
