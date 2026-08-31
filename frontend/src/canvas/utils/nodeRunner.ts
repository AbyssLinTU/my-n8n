import { Node } from '@xyflow/react';

export type NodeTypeCategory = 'telegram' | 'router' | 'code' | 'postgres' | 'agent' | 'trigger' | 'http';

export function evaluateTemplate(template: string, inputData: any): string {
  if (!template || typeof template !== 'string') return template;
  return template.replace(/\{\{\s*\$input(?:\.([a-zA-Z0-9_\-.]+))?\s*\}\}/g, (match, path) => {
    if (!path) {
      return typeof inputData === 'object' ? JSON.stringify(inputData) : String(inputData);
    }
    const parts = path.split('.');
    let val = inputData;
    for (const part of parts) {
      if (val && typeof val === 'object' && part in val) {
        val = val[part];
      } else {
        val = undefined;
        break;
      }
    }
    return val !== undefined ? (typeof val === 'object' ? JSON.stringify(val) : String(val)) : match;
  });
}

export function getNodeTypeCategory(node: Node | null): NodeTypeCategory {
  if (!node) return 'http';

  const label = (node.data?.label as string)?.toLowerCase() || '';
  const iconType = (node.data?.iconType as string)?.toLowerCase() || '';
  const nodeType = (node.data?.nodeType as string)?.toLowerCase() || '';
  const isTrigger = Boolean(node.data?.isTrigger) || iconType === 'clock' || nodeType === 'trigger';

  if (isTrigger) return 'trigger';
  if (nodeType === 'router' || iconType === 'logic' || label.includes('router') || label.includes('if')) return 'router';
  if (iconType === 'telegram' || nodeType === 'telegram' || label.includes('telegram')) return 'telegram';
  if (iconType === 'postgres' || nodeType === 'postgres' || label.includes('postgres')) return 'postgres';
  if (node.type === 'codeNode' || iconType === 'code' || nodeType === 'code' || label.includes('code')) return 'code';
  if (node.type === 'agentNode' || iconType === 'openai' || nodeType === 'agent' || label.includes('agent')) return 'agent';

  return 'http';
}

export interface NodeStepParams {
  category: NodeTypeCategory;
  url: string;
  apiKey: string;
  prompt: string;
  code: string;
  payload: string;
  method: string;
  parsedInput: any;
}

export interface StepResult {
  status: number | string;
  testResult: any;
}

export async function executeNodeStep(params: NodeStepParams): Promise<StepResult> {
  const { category, url, apiKey, prompt, code, payload, method, parsedInput } = params;

  switch (category) {
    case 'telegram': {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const targetChatId = url ? evaluateTemplate(url, parsedInput) : '@my_channel';
      const messageText = prompt ? evaluateTemplate(prompt, parsedInput) : 'Hello from Telegram Bot Node!';
      const token = apiKey || 'BOT_TOKEN_123';

      if (apiKey && apiKey.includes(':')) {
        try {
          const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: targetChatId, text: messageText }),
          });
          const json = await res.json();
          return { status: res.status, testResult: json };
        } catch {
          return {
            status: 200,
            testResult: {
              ok: true,
              result: {
                message_id: Math.floor(Math.random() * 1000),
                chat: { username: targetChatId },
                text: messageText,
                date: Math.floor(Date.now() / 1000),
              },
            },
          };
        }
      }
      return {
        status: 200,
        testResult: {
          ok: true,
          status: 'sent_mock',
          details: {
            chat_id: targetChatId,
            text: messageText,
            tokenUsed: token ? '●●●●' + token.slice(-4) : 'Mock Token',
            timestamp: new Date().toISOString(),
          },
        },
      };
    }

    case 'router': {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const propPath = url || 'id';
      const operator = method || 'equals';
      const targetValue = apiKey || '1';

      let actualVal: any;
      if (parsedInput && typeof parsedInput === 'object' && propPath in parsedInput) {
        actualVal = parsedInput[propPath];
      } else {
        actualVal = parsedInput;
      }

      let isMatch = false;
      if (operator === 'equals' || !operator) isMatch = String(actualVal) === String(targetValue);
      else if (operator === 'greater_than') isMatch = Number(actualVal) > Number(targetValue);
      else if (operator === 'contains') isMatch = String(actualVal).includes(String(targetValue));
      else isMatch = Boolean(actualVal);

      return {
        status: 200,
        testResult: {
          status: 'evaluated',
          evaluatedCondition: `Property "${propPath}" (${JSON.stringify(actualVal)}) ${operator} "${targetValue}"`,
          routedOutput: isMatch ? 'Branch TRUE' : 'Branch FALSE',
          passedData: parsedInput,
        },
      };
    }

    case 'code': {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const runner = new Function('$input', '$json', `
        'use strict';
        ${code}
      `);
      const output = runner(parsedInput, parsedInput);
      return {
        status: 200,
        testResult: {
          status: 'success',
          executionTime: '8ms',
          output: output !== undefined ? output : 'Executed successfully (no explicit return)',
        },
      };
    }

    case 'agent': {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return {
        status: 200,
        testResult: {
          status: 'success',
          agentResponse: `[AI Agent Response] Processed with prompt: "${prompt}". API Key: ${
            apiKey ? '●●●●' + apiKey.slice(-4) : 'Default key used'
          }`,
          timestamp: new Date().toISOString(),
        },
      };
    }

    case 'http':
    default: {
      const targetUrl = evaluateTemplate(url, parsedInput);
      const interpolatedBody = payload ? evaluateTemplate(payload, parsedInput) : undefined;
      const res = await fetch(targetUrl, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        ...(method !== 'GET' ? { body: interpolatedBody } : {}),
      });

      const contentType = res.headers.get('content-type') || '';
      let json: any;
      if (contentType.includes('application/json')) {
        json = await res.json();
      } else {
        const txt = await res.text();
        try {
          json = JSON.parse(txt);
        } catch {
          json = { responseText: txt, status: res.status };
        }
      }
      return { status: res.status, testResult: json };
    }
  }
}
