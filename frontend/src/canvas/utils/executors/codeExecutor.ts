import { Node } from '@xyflow/react';
import { SingleNodeExecutionResult } from './types';

export async function runCodeScriptNode(currentNode: Node, inputContext: any): Promise<SingleNodeExecutionResult> {
  const defaultCode = `const items = Array.isArray($input) ? $input : [$input];\nreturn items.map(item => ({\n  ...item,\n  processedAt: new Date().toISOString(),\n  status: "success"\n}));`;
  let userCode = (currentNode.data?.code as string) || defaultCode;
  if (userCode.includes('Sample Item')) {
    userCode = userCode.replace('[{ id: 1, name: "Sample Item" }]', '[$input]');
  }
  const runner = new Function('$input', '$json', `
    'use strict';
    ${userCode}
  `);
  const output = runner(inputContext, inputContext);
  return {
    status: 200,
    result: output !== undefined ? output : { status: 'executed', input: inputContext },
  };
}
