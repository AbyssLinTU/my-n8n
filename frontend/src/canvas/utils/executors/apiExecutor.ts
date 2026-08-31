import { Node } from '@xyflow/react';
import { evaluateTemplate } from '../nodeRunner';
import { SingleNodeExecutionResult } from './types';

export async function runApiNode(currentNode: Node, inputContext: any): Promise<SingleNodeExecutionResult> {
  const rawUrl = (currentNode.data?.url as string) || 'https://jsonplaceholder.typicode.com/posts/1';
  const method = (currentNode.data?.method as string) || 'GET';
  const apiKey = (currentNode.data?.apiKey as string) || '';

  const finalUrl = inputContext ? evaluateTemplate(rawUrl, inputContext) : rawUrl;

  let reqBody: any = null;
  if (method !== 'GET') {
    if (currentNode.data?.payload) {
      reqBody = evaluateTemplate(currentNode.data.payload as string, inputContext);
    } else if (inputContext) {
      reqBody = JSON.stringify(inputContext);
    }
  }

  const fetchOptions: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    ...(reqBody ? { body: typeof reqBody === 'string' ? reqBody : JSON.stringify(reqBody) } : {}),
  };

  const res = await fetch(finalUrl, fetchOptions);
  const contentType = res.headers.get('content-type') || '';
  let resultData: any;
  if (contentType.includes('application/json')) {
    resultData = await res.json();
  } else {
    const txt = await res.text();
    try {
      resultData = JSON.parse(txt);
    } catch {
      resultData = { responseText: txt, status: res.status };
    }
  }
  return { status: res.status, result: resultData };
}
